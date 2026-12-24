# src/jusho-towns.js の再生成手順

丁目境界オーバーレイ（z16以下）で「住居表示データがある丁目」を判定する
町名集合。データ処理はVM102で実行すること（本人指示 2026-12-24。
Muse VMではコード編集と確認のみ）。

## 元データ

- 国土地理院「電子国土基本図（地名情報）住居表示住所」CSV
  https://saigai.gsi.go.jp/jusho/download/ （市区町村別ZIP、674市区町村）
- e-Stat「令和2年国勢調査 町丁・字等別境界データ」2020年
  （境界タイルはGeoshapeリポジトリ
  https://geoshape.ex.nii.ac.jp/vector-adm/ の town タイルを中継。
  町名照合の検証にDBF属性のみ使用）

## 手順（VM102上、作業ディレクトリ任意）

```sh
mkdir -p ~/jusho-towns && cd ~/jusho-towns
python3 gen-jusho-towns-aggregate.py   # jusho_towns.json（674市区町村分ZIP約1.25GB取得）
python3 gen-jusho-towns-validate.py    # census_towns.json＋照合率表示（e-Stat 47都道府県）
python3 gen-jusho-towns-gen.py         # jusho-towns.js（エイリアス追加込み）
```

生成した `jusho-towns.js` を `src/jusho-towns.js` へ配置する。

## 2026-12-24 生成時の実測

- 住居表示CSV: 674市区町村、基礎番号点22,836,032件、町名56,892件
- 国勢調査町名: 1,887市区町村、207,590件（DBFはShift_JIS）
- 住居表示町名のうち国勢調査名と一致しないもの1,195件（2.1%）。
  旧町名の前置（例: 三国町つつじが丘）や丁目の分割統合が主因で、
  同一市区町村内の接尾辞／丁目除去一致で国勢調査名エイリアス4,397件を追加
- 最終61,289名、jusho-towns.js 1,174,148バイト（gzip約214KB）
