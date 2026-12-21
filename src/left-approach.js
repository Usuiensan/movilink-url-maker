// Destination-on-the-left ("left approach") via-point generation.
//
// moviLink has no left-side arrival setting, and via points on the
// destination road itself snap to either carriageway, so direction has
// to be fixed by turning at an intersection. This module searches the
// OpenStreetMap road graph around the destination (the same data
// OpenRouteService routes on; ORS directions responses do not expose
// signals or intersection names) for an approach corridor that
//   - arrives travelling in the direction that puts the destination
//     on the left,
//   - turns at signalised intersections as a rule: an unsignalised
//     turn costs the equivalent of ~2 km (left) / ~4 km (right) of
//     detour, so it is chosen only when there is no reasonable
//     signalised alternative,
//   - prefers left turns, named intersections/roads and wide roads,
//   - bans unsignalised right turns out of minor roads onto major
//     roads (nearly impossible in practice).
// Via points are placed on link middles and just after each chosen
// turn, never on the destination road alone, because the consumer
// navi re-optimises between via points via trunk roads.

const WIDE = {
  motorway: 10, trunk: 9, primary: 8, secondary: 7, tertiary: 6,
  unclassified: 4, residential: 3, service: 1, living_street: 1,
};
const DRIVABLE = new Set([
  ...Object.keys(WIDE),
  "motorway_link", "trunk_link", "primary_link", "secondary_link",
  "tertiary_link",
]);
const MINOR = new Set(["residential", "service", "unclassified", "living_street"]);
const MAJOR = new Set(["motorway", "trunk", "primary", "secondary"]);

const dist = (a, b) =>
  Math.hypot((a.lat - b.lat) * 111000, (a.lon - b.lon) * 91000);
const bearing = (a, b) =>
  Math.atan2((b.lon - a.lon) * 91000, (b.lat - a.lat) * 111000) * 180 / Math.PI;

// Build a directed graph from Overpass JSON (ways with geometry, plus
// signal / named nodes). Node identity is the OSM node id when the
// geometry carries it, else a rounded coordinate key.
export function buildGraph(elements) {
  const nodes = new Map(); // id -> {lat, lon, tags}
  const edges = new Map(); // id -> [{to, tags, length}]
  const roadNamesAt = new Map(); // id -> Set
  const addEdge = (from, to, tags, length) => {
    if (!edges.has(from)) edges.set(from, []);
    edges.get(from).push({ to, tags, length });
  };
  for (const el of elements) {
    if (el.type === "node") {
      const id = String(el.id);
      const existing = nodes.get(id);
      if (!existing || Object.keys(el.tags || {}).length > 0) {
        nodes.set(id, { lat: el.lat, lon: el.lon, tags: el.tags || {} });
      }
    }
  }
  for (const el of elements) {
    if (el.type !== "way" || !el.geometry) continue;
    const tags = el.tags || {};
    if (!DRIVABLE.has(tags.highway)) continue;
    const ids = el.geometry.map((p, i) => {
      const id = el.nodes?.[i] != null
        ? String(el.nodes[i])
        : `${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;
      if (!nodes.has(id)) nodes.set(id, { lat: p.lat, lon: p.lon, tags: {} });
      return id;
    });
    const label = tags.name || tags.ref;
    if (label) {
      for (const id of ids) {
        if (!roadNamesAt.has(id)) roadNamesAt.set(id, new Set());
        roadNamesAt.get(id).add(label);
      }
    }
    const oneway = ["yes", "1", "true"].includes(tags.oneway);
    const reverseOnly = tags.oneway === "-1";
    for (let i = 0; i + 1 < ids.length; i++) {
      const a = ids[i], b = ids[i + 1];
      const d = dist(nodes.get(a), nodes.get(b));
      if (!reverseOnly) addEdge(a, b, tags, d);
      if (!oneway) addEdge(b, a, tags, d);
    }
  }
  return { nodes, edges, roadNamesAt };
}

function roadScore(tags) {
  let s = WIDE[(tags.highway || "").replace("_link", "")] ?? 2;
  if (tags.name || tags.ref) s += 3;
  const lanes = parseInt(tags.lanes, 10);
  if (Number.isFinite(lanes)) s += Math.min(lanes, 6) * 0.5;
  return s;
}

function turnCost(delta, node, roadNames, inTags, outTags) {
  if (Math.abs(delta) < 25) return 0; // straight on
  const signal = node.tags.highway === "traffic_signals";
  if (Math.abs(delta) > 160) return 100000; // U-turn
  let cost;
  if (signal) {
    cost = delta < 0 ? 20 : 80; // signalised: left preferred
  } else if (delta < 0) {
    cost = 2000; // unsignalised left: only if no reasonable alternative
  } else {
    cost = 4000; // unsignalised right: even less so
    if (MINOR.has(inTags.highway) && MAJOR.has(outTags.highway)) {
      return 1000000; // narrow alley right onto a major road: banned
    }
    if (MINOR.has(inTags.highway)) cost += 1000;
  }
  if (node.tags.name) cost -= 15;
  if ((roadNames?.size || 0) >= 2) cost -= 10;
  cost -= roadScore(outTags) * 3;
  return cost;
}

// Multi-source Dijkstra from the graph boundary (every node farther
// than `entryRadius` from the destination) so the corridor works from
// any origin direction. Arrival must traverse the destination road
// segment in the direction that puts the destination on the left.
export function findLeftApproach(graph, dest, entryRadius = 900, origin = null) {
  const { nodes, edges, roadNamesAt } = graph;
  // Destination road = nearest drivable segment (by midpoint).
  let goalEdge = null, bestD = Infinity;
  for (const [a, outs] of edges) {
    for (const e of outs) {
      const pa = nodes.get(a), pb = nodes.get(e.to);
      const mid = { lat: (pa.lat + pb.lat) / 2, lon: (pa.lon + pb.lon) / 2 };
      const d = dist(mid, dest);
      if (d < bestD) { bestD = d; goalEdge = [a, e.to]; }
    }
  }
  if (!goalEdge) return null;
  const cross = (p, q) => {
    const vx = (nodes.get(q).lon - nodes.get(p).lon) * 91000;
    const vy = (nodes.get(q).lat - nodes.get(p).lat) * 111000;
    const wx = (dest.lon - nodes.get(p).lon) * 91000;
    const wy = (dest.lat - nodes.get(p).lat) * 111000;
    return vx * wy - vy * wx;
  };
  if (cross(goalEdge[0], goalEdge[1]) <= 0) goalEdge.reverse();

  // State: node + incoming highway class (for turn costing).
  const key = (node, pnode, gate) => `${node}|${pnode || ""}|${gate ? 1 : 0}`;
  const best = new Map();
  const prev = new Map();
  const pq = []; // binary heap of [cost, node, prevNode, inHw, gate]
  const push = (item) => {
    pq.push(item);
    let i = pq.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (pq[parent][0] <= pq[i][0]) break;
      [pq[parent], pq[i]] = [pq[i], pq[parent]];
      i = parent;
    }
  };
  const pop = () => {
    const top = pq[0];
    const last = pq.pop();
    if (pq.length) {
      pq[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < pq.length && pq[l][0] < pq[m][0]) m = l;
        if (r < pq.length && pq[r][0] < pq[m][0]) m = r;
        if (m === i) break;
        [pq[m], pq[i]] = [pq[i], pq[m]];
        i = m;
      }
    }
    return top;
  };
  for (const [id, node] of nodes) {
    // With a known origin, enter the graph only from the origin's
    // side, so the corridor does not send the driver past the
    // destination to a gate on the far side.
    if (origin) {
      const ox = (origin.lon - dest.lon) * 91000, oy = (origin.lat - dest.lat) * 111000;
      const nx = (node.lon - dest.lon) * 91000, ny = (node.lat - dest.lat) * 111000;
      const dot = (ox * nx + oy * ny) / (Math.hypot(ox, oy) * Math.hypot(nx, ny) || 1);
      if (dot < 0.2) continue;
    }
    if (dist(node, dest) > entryRadius && edges.has(id)) {
      best.set(key(id, null, false), 0);
      push([0, id, null, null, false]);
    }
  }
  let goalState = null;
  while (pq.length) {
    const [cost, node, pnode, inHw, gate] = pop();
    if (cost > (best.get(key(node, pnode, gate)) ?? Infinity)) continue;
    if (gate && pnode === goalEdge[0] && node === goalEdge[1]) {
      goalState = [node, pnode, inHw, gate];
      break;
    }
    const inBearing = pnode ? bearing(nodes.get(pnode), nodes.get(node)) : null;
    for (const e of edges.get(node) || []) {
      if (e.to === pnode) continue;
      let tc = 0;
      let nextGate = gate;
      if (inBearing !== null) {
        const delta = ((bearing(nodes.get(node), nodes.get(e.to)) - inBearing + 540) % 360) - 180;
        tc = turnCost(delta, nodes.get(node), roadNamesAt.get(node),
          { highway: inHw }, e.tags);
        // The corridor must turn at a signalised intersection: that
        // turn is what fixes the approach direction for any origin.
        if (Math.abs(delta) >= 25 &&
            nodes.get(node).tags.highway === "traffic_signals") {
          nextGate = true;
        }
      }
      const nc = cost + e.length + tc;
      const k = key(e.to, node, nextGate);
      if (nc < (best.get(k) ?? Infinity)) {
        best.set(k, nc);
        prev.set(k, [node, pnode, inHw, gate]);
        push([nc, e.to, node, e.tags.highway, nextGate]);
      }
    }
  }
  if (!goalState) return null;
  const path = [];
  let state = goalState;
  while (state) {
    path.push(state[0]);
    state = prev.get(key(state[0], state[1], state[3]));
  }
  path.reverse();
  return { path, turns: extractTurns(graph, path) };
}

function pointAfter(a, b, metres) {
  const seg = Math.max(dist(a, b), 1);
  const f = Math.min(metres / seg, 0.9);
  return { lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f };
}

function extractTurns(graph, path) {
  const { nodes, roadNamesAt } = graph;
  const turns = [];
  for (let i = 1; i + 1 < path.length; i++) {
    const b1 = bearing(nodes.get(path[i - 1]), nodes.get(path[i]));
    const b2 = bearing(nodes.get(path[i]), nodes.get(path[i + 1]));
    const delta = ((b2 - b1 + 540) % 360) - 180;
    if (Math.abs(delta) < 25) continue;
    const node = nodes.get(path[i]);
    turns.push({
      index: i,
      at: { lat: node.lat, lon: node.lon },
      turn: delta < 0 ? "left" : "right",
      signal: node.tags.highway === "traffic_signals",
      name: node.tags.name || null,
      roads: [...(roadNamesAt.get(path[i]) || [])],
      viaAfter: pointAfter(node, nodes.get(path[i + 1]), 25),
    });
  }
  return turns;
}

// Via points for the consumer navi: for the last up-to-3 turns, a point
// on the incoming link (mid-link anchor, so the navi cannot re-optimise
// the corridor via a trunk road) and a point just after the turn.
export function viaPointsFor(graph, result, maxTurns = 2) {
  const { nodes } = graph;
  const { path, turns } = result;
  const chosen = turns.slice(-maxTurns);
  const vias = [];
  if (chosen.length === 0) {
    // Straight corridor: anchor the approach direction with points
    // ~250 m and ~60 m before the destination along the path.
    for (const target of [250, 60]) {
      let i = path.length - 1, acc = 0;
      while (i > 0 && acc < target) {
        acc += dist(nodes.get(path[i - 1]), nodes.get(path[i]));
        i--;
      }
      vias.push({ ...nodes.get(path[i]), name: "通過" });
    }
    return vias;
  }
  for (const turn of chosen) {
    // Walk back along the path ~200 m for the incoming anchor.
    let back = turn.index, acc = 0;
    while (back > 0 && acc < 200) {
      acc += dist(nodes.get(path[back - 1]), nodes.get(path[back]));
      back--;
    }
    const anchorNode = nodes.get(path[Math.max(back, turn.index - 1)]);
    vias.push({ ...anchorNode, name: "通過", anchor: true });
    vias.push({ ...turn.viaAfter, name: "通過" });
  }
  // Drop anchors that duplicate the previous point; turn exits are
  // always kept, they are what fixes the direction.
  const kept = [];
  for (const v of vias) {
    if (v.anchor && kept.length && dist(v, kept[kept.length - 1]) <= 60) continue;
    kept.push(v);
  }
  return kept;
}

// Road data comes from the OSM API map endpoint (Overpass was too
// slow / capacity-limited for a page load). The XML is parsed with
// regexes into the same element shape buildGraph consumes; only
// drivable ways and signal/named nodes are kept.
export function parseOsmXml(xml) {
  const elements = [];
  const nodeRe = /<node id="(\d+)"[^>]* lat="([\d.-]+)" lon="([\d.-]+)"(\/>|>([\s\S]*?)<\/node>)/g;
  let m;
  while ((m = nodeRe.exec(xml))) {
    const tags = {};
    if (m[5]) {
      for (const t of m[5].matchAll(/<tag k="([^"]+)" v="([^"]*)"\/>/g)) {
        tags[t[1]] = t[2];
      }
    }
    if (tags.highway === "traffic_signals" || tags.name) {
      elements.push({ type: "node", id: m[1], lat: Number(m[2]), lon: Number(m[3]), tags });
    }
    elements.push({ type: "coord", id: m[1], lat: Number(m[2]), lon: Number(m[3]) });
  }
  const coords = new Map(
    elements.filter((e) => e.type === "coord").map((e) => [e.id, e]));
  const wayRe = /<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g;
  while ((m = wayRe.exec(xml))) {
    const tags = {};
    for (const t of m[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"\/>/g)) {
      tags[t[1]] = t[2];
    }
    if (!DRIVABLE.has(tags.highway)) continue;
    const refs = [...m[2].matchAll(/<nd ref="(\d+)"\/>/g)].map((r) => r[1]);
    const geometry = refs.map((r) => coords.get(r)).filter(Boolean)
      .map((c) => ({ lat: c.lat, lon: c.lon }));
    if (geometry.length >= 2) {
      elements.push({ type: "way", id: m[1], nodes: refs, geometry, tags });
    }
  }
  return elements.filter((e) => e.type !== "coord")
    .concat([...coords.values()].map((c) => ({ type: "node", ...c, tags: {} })));
}

export async function fetchLeftApproachVias(dest, radius = 850, origin = null) {
  // Cache per ~100 m destination cell and origin octant: the graph
  // search is the expensive part and the corridor rarely changes.
  let cacheKey = null;
  try {
    if (typeof caches !== "undefined") {
      const oct = origin
        ? Math.round(Math.atan2(origin.lat - dest.lat, origin.lon - dest.lon) / (Math.PI / 4))
        : 9;
      cacheKey = new Request(
        `https://left-approach.invalid/${dest.lat.toFixed(3)},${dest.lon.toFixed(3)}/${oct}`
      );
      const hit = await caches.default.match(cacheKey);
      if (hit) return await hit.json();
    }
  } catch { cacheKey = null; }
  const dLat = radius / 111000;
  const dLon = radius / 91000;
  const bbox = [dest.lon - dLon, dest.lat - dLat, dest.lon + dLon, dest.lat + dLat]
    .map((v) => v.toFixed(6)).join(",");
  const response = await fetch(
    `https://api.openstreetmap.org/api/0.6/map?bbox=${bbox}`,
    {
      headers: { "User-Agent": "go.usuiensan.dev left-approach (personal)" },
      signal: AbortSignal.timeout(20000),
      cf: { cacheTtl: 86400, cacheEverything: true },
    });
  if (!response.ok) throw new Error(`OSM API ${response.status}`);
  const graph = buildGraph(parseOsmXml(await response.text()));
  const result = findLeftApproach(graph, dest, radius * 0.65, origin);
  if (!result) return null;
  const out = { vias: viaPointsFor(graph, result), turns: result.turns };
  if (cacheKey) {
    try {
      await caches.default.put(cacheKey, new Response(JSON.stringify(out), {
        headers: { "content-type": "application/json", "cache-control": "max-age=604800" },
      }));
    } catch { /* cache is best-effort */ }
  }
  return out;
}
