var Kt=Object.create;var rt=Object.defineProperty;var Xt=Object.getOwnPropertyDescriptor;var Yt=Object.getOwnPropertyNames;var Jt=Object.getPrototypeOf,Qt=Object.prototype.hasOwnProperty;var l=(t,e)=>rt(t,"name",{value:e,configurable:!0});var lt=(t,e)=>()=>{try{return e||t((e={exports:{}}).exports,e),e.exports}catch(i){throw e=0,i}};var te=(t,e,i,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of Yt(e))!Qt.call(t,o)&&o!==i&&rt(t,o,{get:()=>e[o],enumerable:!(n=Xt(e,o))||n.enumerable});return t};var Lt=(t,e,i)=>(i=t!=null?Kt(Jt(t)):{},te(e||!t||!t.__esModule?rt(i,"default",{value:t,enumerable:!0}):i,t));import ee from"fs";var Mt=lt((De,Pt)=>{Pt.exports=ee});var zt=lt((je,ct)=>{function Tt(t){this.mode=E.MODE_8BIT_BYTE,this.data=t,this.parsedData=[];for(var e=0,i=this.data.length;e<i;e++){var n=[],o=this.data.charCodeAt(e);o>65536?(n[0]=240|(o&1835008)>>>18,n[1]=128|(o&258048)>>>12,n[2]=128|(o&4032)>>>6,n[3]=128|o&63):o>2048?(n[0]=224|(o&61440)>>>12,n[1]=128|(o&4032)>>>6,n[2]=128|o&63):o>128?(n[0]=192|(o&1984)>>>6,n[1]=128|o&63):n[0]=o,this.parsedData.push(n)}this.parsedData=Array.prototype.concat.apply([],this.parsedData),this.parsedData.length!=this.data.length&&(this.parsedData.unshift(191),this.parsedData.unshift(187),this.parsedData.unshift(239))}l(Tt,"QR8bitByte");Tt.prototype={getLength:l(function(t){return this.parsedData.length},"getLength"),write:l(function(t){for(var e=0,i=this.parsedData.length;e<i;e++)t.put(this.parsedData[e],8)},"write")};function A(t,e){this.typeNumber=t,this.errorCorrectLevel=e,this.modules=null,this.moduleCount=0,this.dataCache=null,this.dataList=[]}l(A,"QRCodeModel");A.prototype={addData:l(function(t){var e=new Tt(t);this.dataList.push(e),this.dataCache=null},"addData"),isDark:l(function(t,e){if(t<0||this.moduleCount<=t||e<0||this.moduleCount<=e)throw new Error(t+","+e);return this.modules[t][e]},"isDark"),getModuleCount:l(function(){return this.moduleCount},"getModuleCount"),make:l(function(){this.makeImpl(!1,this.getBestMaskPattern())},"make"),makeImpl:l(function(t,e){this.moduleCount=this.typeNumber*4+17,this.modules=new Array(this.moduleCount);for(var i=0;i<this.moduleCount;i++){this.modules[i]=new Array(this.moduleCount);for(var n=0;n<this.moduleCount;n++)this.modules[i][n]=null}this.setupPositionProbePattern(0,0),this.setupPositionProbePattern(this.moduleCount-7,0),this.setupPositionProbePattern(0,this.moduleCount-7),this.setupPositionAdjustPattern(),this.setupTimingPattern(),this.setupTypeInfo(t,e),this.typeNumber>=7&&this.setupTypeNumber(t),this.dataCache==null&&(this.dataCache=A.createData(this.typeNumber,this.errorCorrectLevel,this.dataList)),this.mapData(this.dataCache,e)},"makeImpl"),setupPositionProbePattern:l(function(t,e){for(var i=-1;i<=7;i++)if(!(t+i<=-1||this.moduleCount<=t+i))for(var n=-1;n<=7;n++)e+n<=-1||this.moduleCount<=e+n||(0<=i&&i<=6&&(n==0||n==6)||0<=n&&n<=6&&(i==0||i==6)||2<=i&&i<=4&&2<=n&&n<=4?this.modules[t+i][e+n]=!0:this.modules[t+i][e+n]=!1)},"setupPositionProbePattern"),getBestMaskPattern:l(function(){for(var t=0,e=0,i=0;i<8;i++){this.makeImpl(!0,i);var n=b.getLostPoint(this);(i==0||t>n)&&(t=n,e=i)}return e},"getBestMaskPattern"),createMovieClip:l(function(t,e,i){var n=t.createEmptyMovieClip(e,i),o=1;this.make();for(var s=0;s<this.modules.length;s++)for(var a=s*o,r=0;r<this.modules[s].length;r++){var h=r*o,c=this.modules[s][r];c&&(n.beginFill(0,100),n.moveTo(h,a),n.lineTo(h+o,a),n.lineTo(h+o,a+o),n.lineTo(h,a+o),n.endFill())}return n},"createMovieClip"),setupTimingPattern:l(function(){for(var t=8;t<this.moduleCount-8;t++)this.modules[t][6]==null&&(this.modules[t][6]=t%2==0);for(var e=8;e<this.moduleCount-8;e++)this.modules[6][e]==null&&(this.modules[6][e]=e%2==0)},"setupTimingPattern"),setupPositionAdjustPattern:l(function(){for(var t=b.getPatternPosition(this.typeNumber),e=0;e<t.length;e++)for(var i=0;i<t.length;i++){var n=t[e],o=t[i];if(this.modules[n][o]==null)for(var s=-2;s<=2;s++)for(var a=-2;a<=2;a++)s==-2||s==2||a==-2||a==2||s==0&&a==0?this.modules[n+s][o+a]=!0:this.modules[n+s][o+a]=!1}},"setupPositionAdjustPattern"),setupTypeNumber:l(function(t){for(var e=b.getBCHTypeNumber(this.typeNumber),i=0;i<18;i++){var n=!t&&(e>>i&1)==1;this.modules[Math.floor(i/3)][i%3+this.moduleCount-8-3]=n}for(var i=0;i<18;i++){var n=!t&&(e>>i&1)==1;this.modules[i%3+this.moduleCount-8-3][Math.floor(i/3)]=n}},"setupTypeNumber"),setupTypeInfo:l(function(t,e){for(var i=this.errorCorrectLevel<<3|e,n=b.getBCHTypeInfo(i),o=0;o<15;o++){var s=!t&&(n>>o&1)==1;o<6?this.modules[o][8]=s:o<8?this.modules[o+1][8]=s:this.modules[this.moduleCount-15+o][8]=s}for(var o=0;o<15;o++){var s=!t&&(n>>o&1)==1;o<8?this.modules[8][this.moduleCount-o-1]=s:o<9?this.modules[8][15-o-1+1]=s:this.modules[8][15-o-1]=s}this.modules[this.moduleCount-8][8]=!t},"setupTypeInfo"),mapData:l(function(t,e){for(var i=-1,n=this.moduleCount-1,o=7,s=0,a=this.moduleCount-1;a>0;a-=2)for(a==6&&a--;;){for(var r=0;r<2;r++)if(this.modules[n][a-r]==null){var h=!1;s<t.length&&(h=(t[s]>>>o&1)==1);var c=b.getMask(e,n,a-r);c&&(h=!h),this.modules[n][a-r]=h,o--,o==-1&&(s++,o=7)}if(n+=i,n<0||this.moduleCount<=n){n-=i,i=-i;break}}},"mapData")};A.PAD0=236;A.PAD1=17;A.createData=function(t,e,i){for(var n=S.getRSBlocks(t,e),o=new kt,s=0;s<i.length;s++){var a=i[s];o.put(a.mode,4),o.put(a.getLength(),b.getLengthInBits(a.mode,t)),a.write(o)}for(var r=0,s=0;s<n.length;s++)r+=n[s].dataCount;if(o.getLengthInBits()>r*8)throw new Error("code length overflow. ("+o.getLengthInBits()+">"+r*8+")");for(o.getLengthInBits()+4<=r*8&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=r*8||(o.put(A.PAD0,8),o.getLengthInBits()>=r*8));)o.put(A.PAD1,8);return A.createBytes(o,n)};A.createBytes=function(t,e){for(var i=0,n=0,o=0,s=new Array(e.length),a=new Array(e.length),r=0;r<e.length;r++){var h=e[r].dataCount,c=e[r].totalCount-h;n=Math.max(n,h),o=Math.max(o,c),s[r]=new Array(h);for(var u=0;u<s[r].length;u++)s[r][u]=255&t.buffer[u+i];i+=h;var d=b.getErrorCorrectPolynomial(c),p=new U(s[r],d.getLength()-1),f=p.mod(d);a[r]=new Array(d.getLength()-1);for(var u=0;u<a[r].length;u++){var g=u+f.getLength()-a[r].length;a[r][u]=g>=0?f.get(g):0}}for(var y=0,u=0;u<e.length;u++)y+=e[u].totalCount;for(var _=new Array(y),m=0,u=0;u<n;u++)for(var r=0;r<e.length;r++)u<s[r].length&&(_[m++]=s[r][u]);for(var u=0;u<o;u++)for(var r=0;r<e.length;r++)u<a[r].length&&(_[m++]=a[r][u]);return _};var E={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},j={L:1,M:0,Q:3,H:2},D={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},b={PATTERN_POSITION_TABLE:[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],G15:1335,G18:7973,G15_MASK:21522,getBCHTypeInfo:l(function(t){for(var e=t<<10;b.getBCHDigit(e)-b.getBCHDigit(b.G15)>=0;)e^=b.G15<<b.getBCHDigit(e)-b.getBCHDigit(b.G15);return(t<<10|e)^b.G15_MASK},"getBCHTypeInfo"),getBCHTypeNumber:l(function(t){for(var e=t<<12;b.getBCHDigit(e)-b.getBCHDigit(b.G18)>=0;)e^=b.G18<<b.getBCHDigit(e)-b.getBCHDigit(b.G18);return t<<12|e},"getBCHTypeNumber"),getBCHDigit:l(function(t){for(var e=0;t!=0;)e++,t>>>=1;return e},"getBCHDigit"),getPatternPosition:l(function(t){return b.PATTERN_POSITION_TABLE[t-1]},"getPatternPosition"),getMask:l(function(t,e,i){switch(t){case D.PATTERN000:return(e+i)%2==0;case D.PATTERN001:return e%2==0;case D.PATTERN010:return i%3==0;case D.PATTERN011:return(e+i)%3==0;case D.PATTERN100:return(Math.floor(e/2)+Math.floor(i/3))%2==0;case D.PATTERN101:return e*i%2+e*i%3==0;case D.PATTERN110:return(e*i%2+e*i%3)%2==0;case D.PATTERN111:return(e*i%3+(e+i)%2)%2==0;default:throw new Error("bad maskPattern:"+t)}},"getMask"),getErrorCorrectPolynomial:l(function(t){for(var e=new U([1],0),i=0;i<t;i++)e=e.multiply(new U([1,M.gexp(i)],0));return e},"getErrorCorrectPolynomial"),getLengthInBits:l(function(t,e){if(1<=e&&e<10)switch(t){case E.MODE_NUMBER:return 10;case E.MODE_ALPHA_NUM:return 9;case E.MODE_8BIT_BYTE:return 8;case E.MODE_KANJI:return 8;default:throw new Error("mode:"+t)}else if(e<27)switch(t){case E.MODE_NUMBER:return 12;case E.MODE_ALPHA_NUM:return 11;case E.MODE_8BIT_BYTE:return 16;case E.MODE_KANJI:return 10;default:throw new Error("mode:"+t)}else if(e<41)switch(t){case E.MODE_NUMBER:return 14;case E.MODE_ALPHA_NUM:return 13;case E.MODE_8BIT_BYTE:return 16;case E.MODE_KANJI:return 12;default:throw new Error("mode:"+t)}else throw new Error("type:"+e)},"getLengthInBits"),getLostPoint:l(function(t){for(var e=t.getModuleCount(),i=0,n=0;n<e;n++)for(var o=0;o<e;o++){for(var s=0,a=t.isDark(n,o),r=-1;r<=1;r++)if(!(n+r<0||e<=n+r))for(var h=-1;h<=1;h++)o+h<0||e<=o+h||r==0&&h==0||a==t.isDark(n+r,o+h)&&s++;s>5&&(i+=3+s-5)}for(var n=0;n<e-1;n++)for(var o=0;o<e-1;o++){var c=0;t.isDark(n,o)&&c++,t.isDark(n+1,o)&&c++,t.isDark(n,o+1)&&c++,t.isDark(n+1,o+1)&&c++,(c==0||c==4)&&(i+=3)}for(var n=0;n<e;n++)for(var o=0;o<e-6;o++)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(i+=40);for(var o=0;o<e;o++)for(var n=0;n<e-6;n++)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(i+=40);for(var u=0,o=0;o<e;o++)for(var n=0;n<e;n++)t.isDark(n,o)&&u++;var d=Math.abs(100*u/e/e-50)/5;return i+=d*10,i},"getLostPoint")},M={glog:l(function(t){if(t<1)throw new Error("glog("+t+")");return M.LOG_TABLE[t]},"glog"),gexp:l(function(t){for(;t<0;)t+=255;for(;t>=256;)t-=255;return M.EXP_TABLE[t]},"gexp"),EXP_TABLE:new Array(256),LOG_TABLE:new Array(256)};for(L=0;L<8;L++)M.EXP_TABLE[L]=1<<L;var L;for(L=8;L<256;L++)M.EXP_TABLE[L]=M.EXP_TABLE[L-4]^M.EXP_TABLE[L-5]^M.EXP_TABLE[L-6]^M.EXP_TABLE[L-8];var L;for(L=0;L<255;L++)M.LOG_TABLE[M.EXP_TABLE[L]]=L;var L;function U(t,e){if(t.length==null)throw new Error(t.length+"/"+e);for(var i=0;i<t.length&&t[i]==0;)i++;this.num=new Array(t.length-i+e);for(var n=0;n<t.length-i;n++)this.num[n]=t[n+i]}l(U,"QRPolynomial");U.prototype={get:l(function(t){return this.num[t]},"get"),getLength:l(function(){return this.num.length},"getLength"),multiply:l(function(t){for(var e=new Array(this.getLength()+t.getLength()-1),i=0;i<this.getLength();i++)for(var n=0;n<t.getLength();n++)e[i+n]^=M.gexp(M.glog(this.get(i))+M.glog(t.get(n)));return new U(e,0)},"multiply"),mod:l(function(t){if(this.getLength()-t.getLength()<0)return this;for(var e=M.glog(this.get(0))-M.glog(t.get(0)),i=new Array(this.getLength()),n=0;n<this.getLength();n++)i[n]=this.get(n);for(var n=0;n<t.getLength();n++)i[n]^=M.gexp(M.glog(t.get(n))+e);return new U(i,0).mod(t)},"mod")};function S(t,e){this.totalCount=t,this.dataCount=e}l(S,"QRRSBlock");S.RS_BLOCK_TABLE=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]];S.getRSBlocks=function(t,e){var i=S.getRsBlockTable(t,e);if(i==null)throw new Error("bad rs block @ typeNumber:"+t+"/errorCorrectLevel:"+e);for(var n=i.length/3,o=[],s=0;s<n;s++)for(var a=i[s*3+0],r=i[s*3+1],h=i[s*3+2],c=0;c<a;c++)o.push(new S(r,h));return o};S.getRsBlockTable=function(t,e){switch(e){case j.L:return S.RS_BLOCK_TABLE[(t-1)*4+0];case j.M:return S.RS_BLOCK_TABLE[(t-1)*4+1];case j.Q:return S.RS_BLOCK_TABLE[(t-1)*4+2];case j.H:return S.RS_BLOCK_TABLE[(t-1)*4+3];default:return}};function kt(){this.buffer=[],this.length=0}l(kt,"QRBitBuffer");kt.prototype={get:l(function(t){var e=Math.floor(t/8);return(this.buffer[e]>>>7-t%8&1)==1},"get"),put:l(function(t,e){for(var i=0;i<e;i++)this.putBit((t>>>e-i-1&1)==1)},"put"),getLengthInBits:l(function(){return this.length},"getLengthInBits"),putBit:l(function(t){var e=Math.floor(this.length/8);this.buffer.length<=e&&this.buffer.push(0),t&&(this.buffer[e]|=128>>>this.length%8),this.length++},"putBit")};var ht=[[17,14,11,7],[32,26,20,14],[53,42,32,24],[78,62,46,34],[106,84,60,44],[134,106,74,58],[154,122,86,64],[192,152,108,84],[230,180,130,98],[271,213,151,119],[321,251,177,137],[367,287,203,155],[425,331,241,177],[458,362,258,194],[520,412,292,220],[586,450,322,250],[644,504,364,280],[718,560,394,310],[792,624,442,338],[858,666,482,382],[929,711,509,403],[1003,779,565,439],[1091,857,611,461],[1171,911,661,511],[1273,997,715,535],[1367,1059,751,593],[1465,1125,805,625],[1528,1190,868,658],[1628,1264,908,698],[1732,1370,982,742],[1840,1452,1030,790],[1952,1538,1112,842],[2068,1628,1168,898],[2188,1722,1228,958],[2303,1809,1283,983],[2431,1911,1351,1051],[2563,1989,1423,1093],[2699,2099,1499,1139],[2809,2213,1579,1219],[2953,2331,1663,1273]];function ut(t){var e=this;if(this.options={padding:4,width:256,height:256,typeNumber:4,color:"#000000",background:"#ffffff",ecl:"M"},typeof t=="string"&&(t={content:t}),t)for(var i in t)this.options[i]=t[i];if(typeof this.options.content!="string")throw new Error("Expected 'content' as string!");if(this.options.content.length===0)throw new Error("Expected 'content' to be non-empty!");if(!(this.options.padding>=0))throw new Error("Expected 'padding' value to be non-negative!");if(!(this.options.width>0)||!(this.options.height>0))throw new Error("Expected 'width' or 'height' value to be higher than zero!");function n(c){switch(c){case"L":return j.L;case"M":return j.M;case"Q":return j.Q;case"H":return j.H;default:throw new Error("Unknwon error correction level: "+c)}}l(n,"_getErrorCorrectLevel");function o(c,u){for(var d=s(c),p=1,f=0,g=0,y=ht.length;g<=y;g++){var _=ht[g];if(!_)throw new Error("Content too long: expected "+f+" but got "+d);switch(u){case"L":f=_[0];break;case"M":f=_[1];break;case"Q":f=_[2];break;case"H":f=_[3];break;default:throw new Error("Unknwon error correction level: "+u)}if(d<=f)break;p++}if(p>ht.length)throw new Error("Content too long");return p}l(o,"_getTypeNumber");function s(c){var u=encodeURI(c).toString().replace(/\%[0-9a-fA-F]{2}/g,"a");return u.length+(u.length!=c?3:0)}l(s,"_getUTF8Length");var a=this.options.content,r=o(a,this.options.ecl),h=n(this.options.ecl);this.qrcode=new A(r,h),this.qrcode.addData(a),this.qrcode.make()}l(ut,"QRCode");ut.prototype.svg=function(t){var e=this.options||{},i=this.qrcode.modules;typeof t>"u"&&(t={container:e.container||"svg"});for(var n=typeof e.pretty<"u"?!!e.pretty:!0,o=n?"  ":"",s=n?`\r
`:"",a=e.width,r=e.height,h=i.length,c=a/(h+2*e.padding),u=r/(h+2*e.padding),d=typeof e.join<"u"?!!e.join:!1,p=typeof e.swap<"u"?!!e.swap:!1,f=typeof e.xmlDeclaration<"u"?!!e.xmlDeclaration:!0,g=typeof e.predefined<"u"?!!e.predefined:!1,y=g?o+'<defs><path id="qrmodule" d="M0 0 h'+u+" v"+c+' H0 z" style="fill:'+e.color+';shape-rendering:crispEdges;" /></defs>'+s:"",_=o+'<rect x="0" y="0" width="'+a+'" height="'+r+'" style="fill:'+e.background+';shape-rendering:crispEdges;"/>'+s,m="",v="",x=0;x<h;x++)for(var z=0;z<h;z++){var C=i[z][x];if(C){var P=z*c+e.padding*c,w=x*u+e.padding*u;if(p){var J=P;P=w,w=J}if(d){var I=c+P,O=u+w;P=Number.isInteger(P)?Number(P):P.toFixed(2),w=Number.isInteger(w)?Number(w):w.toFixed(2),I=Number.isInteger(I)?Number(I):I.toFixed(2),O=Number.isInteger(O)?Number(O):O.toFixed(2),v+="M"+P+","+w+" V"+O+" H"+I+" V"+w+" H"+P+" Z "}else g?m+=o+'<use x="'+P.toString()+'" y="'+w.toString()+'" href="#qrmodule" />'+s:m+=o+'<rect x="'+P.toString()+'" y="'+w.toString()+'" width="'+c+'" height="'+u+'" style="fill:'+e.color+';shape-rendering:crispEdges;"/>'+s}}d&&(m=o+'<path x="0" y="0" style="fill:'+e.color+';shape-rendering:crispEdges;" d="'+v+'" />');var T="";switch(t.container){case"svg":f&&(T+='<?xml version="1.0" standalone="yes"?>'+s),T+='<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="'+a+'" height="'+r+'">'+s,T+=y+_+m,T+="</svg>";break;case"svg-viewbox":f&&(T+='<?xml version="1.0" standalone="yes"?>'+s),T+='<svg xmlns="http://www.w3.org/2000/svg" version="1.1" viewBox="0 0 '+a+" "+r+'">'+s,T+=y+_+m,T+="</svg>";break;case"g":T+='<g width="'+a+'" height="'+r+'">'+s,T+=y+_+m,T+="</g>";break;default:T+=(y+_+m).replace(/^\s+/,"");break}return T};ut.prototype.save=function(t,e){var i=this.svg();typeof e!="function"&&(e=l(function(o,s){},"callback"));try{var n=Mt();n.writeFile(t,i,e)}catch(o){e(o)}};typeof ct<"u"&&(ct.exports=ut)});var It=lt(At=>{var R=l(function(){},"OpenLocationCode"),k="+",B=8,H="0",Z="23456789CFGHJMPQRVWX",Et=Z.length,$=90,V=180,q=10,X=[20,1,.05,.0025,125e-6],G=4,Q=5,tt=125e-6,Ct=6;R.prototype.isValid=function(t){if(!t||t.indexOf(k)==-1||t.indexOf(k)!=t.lastIndexOf(k)||t.length==1||t.indexOf(k)>B||t.indexOf(k)%2==1)return!1;if(t.indexOf(H)>-1){if(t.indexOf(H)==0)return!1;var e=t.match(new RegExp("("+H+"+)","g"));if(e.length>1||e[0].length%2==1||e[0].length>B-2||t.charAt(t.length-1)!=k)return!1}if(t.length-t.indexOf(k)-1==1)return!1;t=t.replace(new RegExp("\\"+k+"+"),"").replace(new RegExp(H+"+"),"");for(var i=0,n=t.length;i<n;i++){var o=t.charAt(i).toUpperCase();if(o!=k&&Z.indexOf(o)==-1)return!1}return!0};R.prototype.isShort=function(t){return this.isValid(t)?t.indexOf(k)>=0&&t.indexOf(k)<B:!1};R.prototype.isFull=function(t){if(!this.isValid(t)||this.isShort(t))return!1;var e=Z.indexOf(t.charAt(0).toUpperCase())*Et;if(e>=$*2)return!1;if(t.length>1){var i=Z.indexOf(t.charAt(1).toUpperCase())*Et;if(i>=V*2)return!1}return!0};R.prototype.encode=function(t,e,i){if(typeof i>"u"&&(i=q),i<2||i<B&&i%2==1)throw"IllegalArgumentException: Invalid Open Location Code length";t=dt(t),e=pt(e),t==90&&(t=t-ne(i));var n=ie(t,e,Math.min(i,q));return i>q&&(n+=oe(t,e,i-q)),n};R.prototype.decode=function(t){if(!this.isFull(t))throw"IllegalArgumentException: Passed Open Location Code is not a valid full code: "+t;t=t.replace(k,""),t=t.replace(new RegExp(H+"+"),""),t=t.toUpperCase();var e=se(t.substring(0,q));if(t.length<=q)return e;var i=ae(t.substring(q));return ft(e.latitudeLo+i.latitudeLo,e.longitudeLo+i.longitudeLo,e.latitudeLo+i.latitudeHi,e.longitudeLo+i.longitudeHi,e.codeLength+i.codeLength)};R.prototype.recoverNearest=function(t,e,i){if(!this.isShort(t)){if(this.isFull(t))return t;throw"ValueError: Passed short code is not valid: "+t}e=dt(e),i=pt(i),t=t.toUpperCase();var n=B-t.indexOf(k),o=Math.pow(20,2-n/2),s=o/2,a=Math.floor(e/o)*o,r=Math.floor(i/o)*o,h=this.decode(this.encode(a,r).substr(0,n)+t),c=h.latitudeCenter-e;return c>s?h.latitudeCenter-=o:c<-s&&(h.latitudeCenter+=o),c=h.longitudeCenter-i,c>s?h.longitudeCenter-=o:c<-s&&(h.longitudeCenter+=o),this.encode(h.latitudeCenter,h.longitudeCenter,h.codeLength)};R.prototype.shorten=function(n,e,i){if(!this.isFull(n))throw"ValueError: Passed code is not valid and full: "+n;if(n.indexOf(H)!=-1)throw"ValueError: Cannot shorten padded codes: "+n;var n=n.toUpperCase(),o=this.decode(n);if(o.codeLength<Ct)throw"ValueError: Code length must be at least "+Ct;e=dt(e),i=pt(i);for(var s=Math.max(Math.abs(o.latitudeCenter-e),Math.abs(o.longitudeCenter-i)),a=X.length-2;a>=1;a--)if(s<X[a]*.3)return n.substring((a+1)*2);return n};var dt=l(function(t){return Math.min(90,Math.max(-90,t))},"clipLatitude"),ne=l(function(t){return t<=10?Math.pow(20,Math.floor(t/-2+2)):Math.pow(20,-3)/Math.pow(Q,t-10)},"computeLatitudePrecision"),pt=l(function(t){for(;t<-180;)t=t+360;for(;t>=180;)t=t-360;return t},"normalizeLongitude"),ie=l(function(t,e,i){for(var n="",o=t+$,s=e+V,a=0;a<i;){var r=X[Math.floor(a/2)],h=Math.floor(o/r);o-=h*r,n+=Z.charAt(h),a+=1,h=Math.floor(s/r),s-=h*r,n+=Z.charAt(h),a+=1,a==B&&a<i&&(n+=k)}return n.length<B&&(n=n+Array(B-n.length+1).join(H)),n.length==B&&(n=n+k),n},"encodePairs"),oe=l(function(t,e,i){for(var n="",o=tt,s=tt,a=(t+$)%o,r=(e+V)%s,h=0;h<i;h++){var c=Math.floor(a/(o/Q)),u=Math.floor(r/(s/G));o/=Q,s/=G,a-=c*o,r-=u*s,n+=Z.charAt(c*G+u)}return n},"encodeGrid"),se=l(function(t){var e=St(t,0),i=St(t,1);return new ft(e[0]-$,i[0]-V,e[1]-$,i[1]-V,t.length)},"decodePairs"),St=l(function(t,e){for(var i=0,n=0;i*2+e<t.length;)n+=Z.indexOf(t.charAt(i*2+e))*X[i],i+=1;return[n,n+X[i-1]]},"decodePairsSequence"),ae=l(function(t){for(var e=0,i=0,n=tt,o=tt,s=0;s<t.length;){var a=Z.indexOf(t.charAt(s)),r=Math.floor(a/G),h=a%G;n/=Q,o/=G,e+=r*n,i+=h*o,s+=1}return ft(e,i,e+n,i+o,t.length)},"decodeGrid"),ft=R.prototype.CodeArea=function(t,e,i,n,o){return new re.init(t,e,i,n,o)},re={init:l(function(t,e,i,n,o){this.latitudeLo=t,this.longitudeLo=e,this.latitudeHi=i,this.longitudeHi=n,this.codeLength=o,this.latitudeCenter=Math.min(t+(i-t)/2,$),this.longitudeCenter=Math.min(e+(n-e)/2,V)},"init")};At.OpenLocationCode=R});var qt=Lt(zt(),1),Wt=Lt(It(),1);var Y=[[426,1117],[415,1083],[425,1115],[429,1117],[421,1094],[428,1115],[427,1119],[418,1085],[423,1116],[515,1130],[412,1083],[415,1085],[415,1081],[402,1042],[431,1115],[423,1114],[405,1046],[418,1095],[430,1119],[413,1070],[434,1112],[457,1126],[412,1059],[427,1113],[417,1077],[418,1106],[416,1101],[426,1121],[423,1093],[392,1045],[420,1096],[415,1079],[452,1112],[314,1021],[434,1114],[410,1081],[412,1085],[398,1043],[418,1092],[437,1119],[439,1096],[437,1092],[379,1044],[416,1099],[392,1039],[432,1117],[398,1051],[436,1123],[412,1065],[423,1119],[421,1110],[417,1097],[418,1083],[405,1061],[439,1105],[401,1044],[408,1075],[422,1112],[449,1110],[426,1108],[410,1072],[446,1122],[459,1122],[431,1089],[434,1116],[430,1121],[382,1050],[419,1088],[404,1044],[395,1043],[424,1095],[487,1123],[421,1108],[402,1068],[435,1118],[432,1103],[453,1123],[409,1069],[422,1092],[524,1138],[414,1091],[474,1128],[443,1126],[415,1104],[486,1130],[434,1106],[501,1125],[398,1041],[476,1119],[398,1036],[464,1118],[430,1113],[428,1124],[408,1051],[435,1111],[407,1049],[402,1046],[449,1118],[423,1097],[488,1125],[439,1125],[422,1089],[410,1060],[410,1057],[397,1039],[461,1129],[411,1082],[407,1054],[470,1128],[424,1065],[459,1127],[414,1068],[433,1121],[511,1132],[417,1075],[407,1056],[419,1111],[379,1048],[412,1093],[406,1064],[435,1090],[441,1119],[438,1094],[433,1119],[513,1144],[424,1073],[444,1105],[455,1120],[389,1044],[449,1123],[423,1121],[415,1088],[438,1117],[418,1079],[423,1062],[442,1094],[388,1052],[427,1122],[471,1123],[516,1132],[445,1110],[462,1127],[467,1128],[426,1102],[439,1098],[401,1049],[407,1081],[379,1042],[418,1087],[515,1154],[431,1112],[415,1072],[419,1093],[419,1071],[410,1063],[418,1081],[455,1125],[454,1114],[435,1102],[507,1127],[408,1073],[425,1110],[431,1123],[424,1063],[516,1126],[421,1080],[398,1045],[427,1106],[413,1061],[416,1103],[374,1046],[429,1103],[405,1066],[391,1041],[423,1082],[395,1045],[398,1060],[436,1104],[425,1099],[522,1135],[518,1134],[400,1066],[400,1039],[438,1111],[404,1082],[524,1151],[395,1054],[447,1108],[436,1121],[423,1069],[452,1110],[433,1097],[425,1088],[466,1132],[424,1078],[384,1045],[415,1095],[426,1080],[375,1042],[464,1129],[429,1088],[414,1066],[397,1047],[444,1120],[401,1059],[409,1084],[317,1022],[406,1068],[451,1126],[482,1130],[411,1078],[419,1118],[468,1123],[417,1090],[428,1126],[487,1128],[379,1046],[405,1076],[430,1105],[385,1051],[441,1099],[464,1121],[439,1121],[480,1120],[401,1041],[443,1122],[384,1042],[382,1047],[408,1071],[481,1123],[514,1132],[470,1119],[312,1021],[418,1073],[402,1061],[418,1069],[417,1067],[395,1051],[376,1048],[434,1123],[430,1091],[418,1056],[424,1091],[410,1050],[416,1061],[395,1060],[404,1087],[433,1110],[416,1110],[477,1128],[457,1115],[425,1113],[423,1067],[443,1109],[388,1041],[411,1091],[393,1048],[413,1063],[422,1060],[471,1134],[448,1127],[437,1113],[393,1037],[422,1087],[434,1089],[401,1052],[413,1087],[416,1063],[409,1047],[398,1049],[382,1043],[425,1123],[530,1138],[457,1121],[378,1050],[416,1070],[393,1062],[415,1054],[454,1106],[417,1105],[474,1124],[420,1098],[423,1084],[446,1094],[494,1129],[374,1044],[475,1134],[421,1122],[436,1096],[426,1094],[421,1091],[390,1046],[434,1108],[442,1106],[403,1063],[437,1109],[482,1133],[481,1125],[445,1107],[384,1040],[446,1124],[419,1100],[405,1080],[474,1121],[420,1075],[526,1153],[421,1117],[396,1037],[467,1130],[420,1120],[296,1002],[415,1097],[424,1107],[423,1101],[443,1102],[440,1118],[489,1122],[462,1125],[449,1112],[465,1127],[514,1134],[509,1126],[415,1059],[484,1124],[401,1086],[394,1041],[417,1065],[410,1048],[396,1053],[447,1097],[390,1049],[408,1089],[454,1126],[386,1047],[391,1029],[401,1070],[440,1093],[339,1035],[411,1094],[414,1078],[431,1125],[438,1107],[413,1089],[515,1143],[421,1083],[424,1071],[484,1131],[421,1078],[427,1111],[520,1139],[463,1123],[478,1118],[467,1118],[542,1133],[410,1055],[418,1058],[408,1062],[406,1070],[410,1053],[431,1107],[521,1134],[428,1096],[398,1064],[413,1057],[411,1073],[425,1075],[292,993],[440,1116],[422,1099],[513,1146],[405,1074],[416,1094],[388,1043],[469,1132],[409,1059],[405,1042],[382,1045],[449,1121],[471,1129],[439,1123],[425,1086],[409,1064],[438,1103],[401,1047],[426,1097],[512,1126],[419,1102],[420,1068],[420,1063],[523,1139],[421,1073],[410,1070],[398,1062],[377,1044],[421,1116],[480,1122],[510,1145],[449,1116],[513,1124],[464,1131],[366,1047],[531,1145],[523,1148],[429,1094],[528,1148],[432,1101],[410,1077],[458,1120],[470,1121],[404,1037],[413,1052],[393,1031],[483,1129],[450,1119],[446,1109],[392,1043],[526,1133],[444,1111],[420,1066],[401,1043],[429,1101],[399,1072],[433,1114],[518,1164],[516,1145],[443,1124],[399,1058],[402,1074],[425,1077],[520,1158],[419,1060],[385,1043],[478,1134],[446,1118],[424,1110],[476,1126],[460,1131],[490,1129],[419,1104],[410,1086],[395,1049],[332,1031],[509,1136],[390,1038],[524,1155],[401,1064],[452,1124],[480,1128],[521,1160],[461,1116],[520,1137],[448,1125],[392,1053],[418,1089],[507,1145],[510,1134],[477,1120],[402,1083],[399,1037],[401,1051],[425,1090],[395,1039],[519,1155],[451,1114],[457,1124],[411,1067],[395,1063],[507,1119],[433,1104],[442,1104],[527,1138],[445,1093],[377,1046],[424,1080],[387,1039],[452,1122],[337,1033],[426,1092],[405,1085],[421,1085],[392,1047],[517,1147],[501,1121],[421,1106],[479,1131],[318,1024],[433,1065],[436,1120],[417,1112],[437,1115],[503,1124],[420,1077],[487,1121],[516,1128],[473,1120],[525,1135],[518,1160],[405,1072],[391,1051],[314,1023],[423,1096],[387,1049],[416,1087],[405,1057],[447,1120],[376,1041],[446,1126],[434,1092],[530,1133],[431,1098],[445,1116],[512,1148],[446,1111],[413,1054],[518,1130],[454,1119],[437,1106],[492,1122],[473,1122],[489,1127],[415,1056],[510,1122],[461,1121],[461,1118],[455,1112],[527,1151],[410,1033],[407,1083],[381,1041],[440,1120],[538,1134],[415,1092],[423,1076],[429,1121],[430,1110],[440,1102],[387,1045],[428,1107],[401,1061],[413,1034],[440,1112],[415,1074],[407,1087],[420,1062],[422,1071],[510,1130],[405,1068],[471,1125],[443,1118],[435,1094],[517,1139],[508,1138],[447,1095],[320,1022],[440,1110],[455,1117],[517,1153],[406,1047],[403,1066],[486,1119],[431,1087],[523,1150],[468,1134],[327,1028],[505,1141],[411,1062],[419,1090],[512,1137],[421,1065],[456,1123],[528,1144],[537,1139],[529,1140],[465,1125],[364,1046],[519,1132],[515,1156],[426,1078],[426,1068],[441,1107],[496,1126],[459,1129],[500,1127],[460,1125],[498,1122],[398,1034],[526,1149],[532,1143],[412,1051],[526,1140],[444,1095],[381,1049],[511,1143],[418,1072],[491,1125],[411,1089],[520,1149],[432,1095],[483,1120],[421,1058],[384,1049],[442,1125],[392,1060],[509,1128],[447,1114],[371,1045],[489,1130],[393,1055],[515,1141],[430,1123],[479,1133],[400,1047],[484,1127],[520,1156],[515,1160],[403,1084],[421,1087],[527,1146],[395,1047],[404,1070],[432,1099],[388,1051],[442,1122],[524,1142],[398,1055],[423,1103],[473,1127],[484,1122],[419,1063],[494,1127],[515,1152],[415,1065],[428,1100],[415,1110],[474,1130],[428,1089],[416,1058],[516,1158],[523,1153],[473,1132],[536,1135],[421,1082],[525,1157],[363,1043],[539,1137],[470,1130],[407,1052],[402,1072],[372,1043],[441,1095],[419,1110],[533,1138],[426,1082],[395,1117],[516,1124],[523,1137],[468,1125],[479,1126],[523,1159],[421,1070],[454,1121],[422,1101],[510,1124],[456,1105],[428,1109],[431,1109],[401,1063],[338,1039],[467,1121],[314,1013],[373,1047],[514,1150],[397,1032],[431,1063],[452,1117],[340,1037],[496,1121],[391,1043],[436,1098],[519,1145],[542,1136],[419,1099],[400,1057],[477,1130],[536,1137],[393,1050],[477,1123],[505,1122],[397,1041],[424,1109],[426,1104],[437,1101],[533,1134],[476,1132],[514,1139],[450,1109],[413,1056],[507,1140],[379,1037],[510,1147],[515,1135],[527,1136],[518,1143],[396,1058],[486,1126],[436,1110],[426,1120],[445,1104],[513,1129],[423,1075],[378,1043],[431,1096],[504,1143],[390,1040],[541,1129],[469,1127],[443,1116],[420,1113],[504,1119],[404,1052],[460,1123],[297,1001],[437,1117],[362,1044],[376,1050],[515,1148],[418,1060],[394,1035],[320,1025],[429,1092],[513,1122],[521,1154],[425,1112],[394,1052],[518,1162],[441,1114],[539,1133],[437,1108],[513,1134],[520,1152],[530,1136],[529,1142],[458,1131],[522,1144],[503,1126],[522,1146],[534,1141],[410,1088],[401,1046],[404,1055],[483,1132],[389,1047],[457,1107],[410,1113],[403,1076],[427,1096],[418,1118],[527,1160],[414,1073],[512,1128],[389,1053],[374,1041],[507,1121],[523,1133],[396,1062],[503,1145],[539,1135],[483,1122],[436,1125],[422,1118],[417,1069],[415,1076],[428,1098],[408,1115],[501,1123],[517,1123],[402,1085],[422,1105],[406,1063],[443,1121],[324,1027],[504,1115],[453,1105],[518,1151],[323,1023],[445,1113],[416,1114],[525,1144],[428,1087],[465,1120],[442,1108],[431,1092],[408,1085],[426,1067],[521,1131],[518,1156],[521,1141],[511,1120],[492,1130],[517,1149],[419,1108],[530,1146],[524,1131],[517,1134],[485,1125],[543,1135],[291,990],[499,1120],[406,1089],[508,1118],[472,1132],[511,1138],[451,1128],[466,1123],[431,1100],[520,1147],[433,1106],[473,1135],[528,1134],[464,1116],[404,1048],[477,1125],[404,1065],[416,1090],[486,1129],[435,1096],[423,1064],[453,1119],[492,1124],[454,1116],[536,1133],[406,1059],[532,1140],[535,1140],[512,1142],[480,1130],[442,1101],[459,1119],[385,1047],[482,1126],[525,1147],[410,1083],[415,1101],[381,1051],[409,1093],[515,1137],[424,1123],[493,1126],[533,1136],[451,1125],[408,1033],[411,1046],[424,1085],[426,1101],[543,1127],[444,1114],[448,1116],[420,1065],[401,1068],[394,1032],[518,1136],[442,1124],[497,1119],[445,1128],[455,1108],[477,1122],[521,1151],[513,1131],[495,1131],[540,1138],[411,1052],[413,1072],[369,1048],[478,1117],[380,1038],[501,1129],[410,1068],[309,1049],[399,1053],[428,1091],[293,983],[460,1115],[324,1137],[419,1062],[409,1079],[490,1124],[401,1035],[450,1115],[505,1139],[438,1100],[482,1132],[406,1084],[504,1121],[425,1105],[526,1159],[516,1147],[295,997],[463,1131],[435,1099],[433,1091],[518,1154],[518,1141],[462,1120],[486,1121],[512,1136],[314,1017],[387,1041],[392,1063],[541,1132],[533,1142],[523,1156],[527,1142],[422,1103],[450,1097],[524,1141],[483,1128],[472,1126],[390,1028],[448,1113],[518,1138],[515,1126],[511,1149],[484,1118],[393,1059],[511,1118],[447,1106],[497,1128],[523,1130],[519,1158],[532,1130],[457,1118],[525,1146],[518,1122],[338,1034],[526,1137],[406,1116],[397,1065],[452,1121],[518,1124],[425,1118],[521,1136],[521,1162],[517,1151],[506,1118],[425,1061],[508,1143],[412,1080],[440,1114],[440,1109],[531,1135],[432,1094],[500,1124],[520,1166],[402,1082],[468,1120],[529,1149],[291,992],[538,1140],[527,1154],[529,1133],[427,1074],[506,1145],[401,1084],[522,1133],[545,1133],[407,1045],[409,1091],[402,1038],[508,1147],[458,1117],[521,1143],[443,1111],[416,1035],[515,1158],[529,1161],[318,1136],[523,1158],[413,1114],[429,1081],[430,1112],[542,1135],[510,1120],[414,1095],[508,1129],[444,1093],[509,1141],[408,1080],[461,1113],[473,1131],[515,1128],[318,1017],[529,1153],[389,1118],[504,1123],[480,1124],[369,1039],[362,1043],[415,1049],[546,1135],[476,1123],[426,1084],[507,1143],[481,1119],[415,1099],[441,1104],[315,1020],[384,1052],[415,1103],[443,1113],[532,1142],[511,1140],[489,1120],[380,1041],[434,1066],[407,1051],[357,1038],[390,1030],[413,1048],[288,990],[468,1127],[474,1134],[416,1106],[416,1053],[401,1074],[409,1066],[427,1064],[396,1056],[398,1073],[470,1116],[516,1123],[403,1040],[365,1041],[492,1127],[506,1137],[510,1140],[290,992],[295,994],[429,1105],[416,1112],[457,1114],[531,1148],[296,1130],[409,1068],[517,1162],[411,1075],[495,1122],[408,1077],[290,988],[487,1118],[508,1142],[392,1062],[349,1033],[353,1036],[404,1059],[524,1161],[319,1026],[335,1034],[416,1109],[395,1034],[397,1036],[413,1069],[514,1141],[411,1035],[475,1126],[369,1042],[531,1144],[413,1050],[448,1093],[434,1088],[435,1101],[533,1133],[356,1036],[296,1001],[453,1116],[536,1139],[291,1231],[313,1023],[331,1031],[527,1156],[385,1039],[521,1130],[336,1033],[375,1049],[454,1095],[390,1055],[497,1114],[390,1037],[313,1018],[383,1026],[392,1057],[424,1059],[408,1061],[507,1125],[330,1136],[404,1057],[308,987],[310,989],[316,1015],[345,1031],[397,1031],[369,1035],[373,1035],[376,1040],[368,1046],[388,1054],[408,1058],[405,1078],[451,1094],[502,1120],[508,1123],[304,1130],[476,1136],[311,996],[319,1014],[313,1017],[314,1020],[317,1024],[334,1025],[394,1030],[392,1032],[402,1037],[360,1039],[406,1040],[410,1040],[415,1040],[293,1049],[416,1051],[418,1055],[401,1056],[392,1059],[427,1063],[432,1065],[408,1066],[426,1070],[428,1076],[414,1082],[400,1086],[429,1086],[438,1091],[441,1101],[460,1107],[410,1112],[507,1116],[496,1118],[496,1120],[365,1122],[495,1124],[326,1127],[427,1127],[458,1128],[493,1129],[290,1131],[465,1133],[486,1133],[481,1135],[472,1136],[329,1137],[543,1138],[537,1142],[514,1152],[532,1162],[517,1164]],Bt=[[5,6,7],[8,0,1],[2,3,4]];function _t(t,e){let[i,n]=he(t,e),o=-1;for(let g=0;g<Y.length;g++){let[y,_]=Y[g],m=y/12,v=_/8;if(i>=m&&i<m+.25&&n>=v&&n<v+.25){o=g;break}}if(o<0)return null;let[s,a]=Y[o],r=(i-s/12)*3600,h=(n-a/8)*3600,c=Math.floor(r/30)*30+Math.floor(h/30),u=Math.floor(r%30)*30+Math.floor(h%30),d=Ot(r%1,h%1),p=Ot(r*3%1,h*3%1),f=`*${d}${p}`;return o===0?c===0?u===0?f:`${u}${f}`:`${c} ${N(u)}${f}`:`${o} ${N(c)} ${N(u)}${f}`}l(_t,"densoMapcode");var gt={};Bt.forEach((t,e)=>t.forEach((i,n)=>gt[i]=[e,n]));function vt(t){let e=le(String(t).trim());if(!e)return null;let{zone:i,block:n,unit:o,core:s,score:a}=e,[r,h]=Y[i],c=Math.floor(n/30)*30+Math.floor(o/30)+.5,u=n%30*30+o%30+.5;if(s!==null){let[_,m]=gt[s];if(c=Math.floor(c)+(_+.5)/3,u=Math.floor(u)+(m+.5)/3,a!==null){let[v,x]=gt[a];c=Math.floor(c)+(_*3+v+.5)/9,u=Math.floor(u)+(m*3+x+.5)/9}}let[d,p]=ce(r/12+c/3600,h/8+u/3600),f=s===null?"":`*${s}${a===null?"":a}`,g=i===0?`${N(n)} ${N(o)}${f}`:`${i} ${N(n)} ${N(o)}${f}`,y=`${i===0?"":i}${N(n)}${N(o)}`+(s===null?"":`_${s}${a===null?"":a}`);return{lat:d,lon:p,zone:i,block:n,unit:o,core:s,score:a,code:g,compact:y}}l(vt,"decodeDensoMapcode");function Zt(t,e){let i=_t(t,e);if(!i)return null;let n=vt(i);return n?n.compact:null}l(Zt,"densoMapcodeCompact");function mt(t,e,i){return Number.isInteger(t)&&t>=0&&t<Y.length&&Number.isInteger(e)&&e>=0&&e<=899&&Number.isInteger(i)&&i>=0&&i<=899}l(mt,"validParts");function le(t){let e=t.match(/^(?:(\d+)\s+)?(\d{1,3})(?:\s+(\d{1,3}))?(?:[*_](\d)(\d)?)?$/);if(e&&(t.includes(" ")||t.includes("*")||t.includes("_"))){let i,n,o;return e[3]!==void 0?(i=+e[1],n=+e[2],o=+e[3]):e[1]!==void 0?(i=0,n=+e[1],o=+e[2]):(i=0,n=0,o=+e[2]),mt(i,n,o)?{zone:i,block:n,unit:o,core:e[4]===void 0?null:+e[4],score:e[5]===void 0?null:+e[5]}:null}if(e=t.match(/^(\d+)[*_](\d)(\d)?$/),e){let i=e[1],n,o,s;if(i.length<=3)n=0,o=0,s=+i;else if(i.length<=6)n=0,o=+i.slice(0,-3),s=+i.slice(-3);else if(i.length<=10&&i[0]!=="0")n=+i.slice(0,-6),o=+i.slice(-6,-3),s=+i.slice(-3);else return null;return mt(n,o,s)?{zone:n,block:o,unit:s,core:+e[2],score:e[3]===void 0?null:+e[3]}:null}if(/^\d+$/.test(t)){let i=[],n=l((o,s,a,r,h)=>{if(!mt(o,s,a))return;let c=[o,s,a,r,h].join("/");i.some(u=>u.key===c)||i.push({key:c,zone:o,block:s,unit:a,core:r,score:h})},"add");t.length===6&&n(0,+t.slice(0,3),+t.slice(3),null,null),t.length===7&&n(0,+t.slice(0,3),+t.slice(3,6),+t[6],null),t.length===8&&n(0,+t.slice(0,3),+t.slice(3,6),+t[6],+t[7]);for(let o of[0,1,2]){let s=t.length-6-o;if(s<1||s>4||t[0]==="0")continue;let a=t.slice(s);n(+t.slice(0,s),+a.slice(0,3),+a.slice(3,6),o>=1?+a[6]:null,o>=2?+a[7]:null)}if(i.length===1){let{zone:o,block:s,unit:a,core:r,score:h}=i[0];return{zone:o,block:s,unit:a,core:r,score:h}}}return null}l(le,"parseMapcodeParts");function Ot(t,e){let i=Math.min(2,Math.floor(t*3)),n=Math.min(2,Math.floor(e*3));return Bt[i][n]}l(Ot,"coreDigit");function N(t){return String(t).padStart(3,"0")}l(N,"pad3");function he(t,e){let n=.0033528106647474805,o=n*(2-n),s=t*Math.PI/180,a=e*Math.PI/180,r=6378137/Math.sqrt(1-o*Math.sin(s)**2),h=r*Math.cos(s)*Math.cos(a)+146.414,c=r*Math.cos(s)*Math.sin(a)-507.337,u=r*(1-o)*Math.sin(s)-680.507,d=6377397155e-3,p=1/299.1528128,f=p*(2-p),g=Math.hypot(h,c),y=Math.atan2(u,g*(1-f));for(let _=0;_<10;_++){let m=d/Math.sqrt(1-f*Math.sin(y)**2);y=Math.atan2(u+f*m*Math.sin(y),g)}return[y*180/Math.PI-.016/3600,Math.atan2(c,h)*180/Math.PI+.0124/3600]}l(he,"wgs84ToTokyoDatum");function ce(t,e){t+=.016/3600,e-=.0124/3600;let i=6377397155e-3,n=1/299.1528128,o=n*(2-n),s=t*Math.PI/180,a=e*Math.PI/180,r=i/Math.sqrt(1-o*Math.sin(s)**2),h=r*Math.cos(s)*Math.cos(a)-146.414,c=r*Math.cos(s)*Math.sin(a)+507.337,u=r*(1-o)*Math.sin(s)+680.507,d=6378137,p=1/298.257223563,f=p*(2-p),g=Math.hypot(h,c),y=Math.atan2(u,g*(1-f));for(let _=0;_<10;_++){let m=d/Math.sqrt(1-f*Math.sin(y)**2);y=Math.atan2(u+f*m*Math.sin(y),g)}return[y*180/Math.PI,Math.atan2(c,h)*180/Math.PI]}l(ce,"tokyoDatumToWgs84");var Rt=`<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\uFF0FPlus Code \u30B0\u30EA\u30C3\u30C9</title><link rel="icon" href="data:,">
<style>/* Leaflet 1.9.4 (BSD-2-Clause) */
/* required styles */

.leaflet-pane,
.leaflet-tile,
.leaflet-marker-icon,
.leaflet-marker-shadow,
.leaflet-tile-container,
.leaflet-pane > svg,
.leaflet-pane > canvas,
.leaflet-zoom-box,
.leaflet-image-layer,
.leaflet-layer {
	position: absolute;
	left: 0;
	top: 0;
	}
.leaflet-container {
	overflow: hidden;
	}
.leaflet-tile,
.leaflet-marker-icon,
.leaflet-marker-shadow {
	-webkit-user-select: none;
	   -moz-user-select: none;
	        user-select: none;
	  -webkit-user-drag: none;
	}
/* Prevents IE11 from highlighting tiles in blue */
.leaflet-tile::selection {
	background: transparent;
}
/* Safari renders non-retina tile on retina better with this, but Chrome is worse */
.leaflet-safari .leaflet-tile {
	image-rendering: -webkit-optimize-contrast;
	}
/* hack that prevents hw layers "stretching" when loading new tiles */
.leaflet-safari .leaflet-tile-container {
	width: 1600px;
	height: 1600px;
	-webkit-transform-origin: 0 0;
	}
.leaflet-marker-icon,
.leaflet-marker-shadow {
	display: block;
	}
/* .leaflet-container svg: reset svg max-width decleration shipped in Joomla! (joomla.org) 3.x */
/* .leaflet-container img: map is broken in FF if you have max-width: 100% on tiles */
.leaflet-container .leaflet-overlay-pane svg {
	max-width: none !important;
	max-height: none !important;
	}
.leaflet-container .leaflet-marker-pane img,
.leaflet-container .leaflet-shadow-pane img,
.leaflet-container .leaflet-tile-pane img,
.leaflet-container img.leaflet-image-layer,
.leaflet-container .leaflet-tile {
	max-width: none !important;
	max-height: none !important;
	width: auto;
	padding: 0;
	}

.leaflet-container img.leaflet-tile {
	/* See: https://bugs.chromium.org/p/chromium/issues/detail?id=600120 */
	mix-blend-mode: plus-lighter;
}

.leaflet-container.leaflet-touch-zoom {
	-ms-touch-action: pan-x pan-y;
	touch-action: pan-x pan-y;
	}
.leaflet-container.leaflet-touch-drag {
	-ms-touch-action: pinch-zoom;
	/* Fallback for FF which doesn't support pinch-zoom */
	touch-action: none;
	touch-action: pinch-zoom;
}
.leaflet-container.leaflet-touch-drag.leaflet-touch-zoom {
	-ms-touch-action: none;
	touch-action: none;
}
.leaflet-container {
	-webkit-tap-highlight-color: transparent;
}
.leaflet-container a {
	-webkit-tap-highlight-color: rgba(51, 181, 229, 0.4);
}
.leaflet-tile {
	filter: inherit;
	visibility: hidden;
	}
.leaflet-tile-loaded {
	visibility: inherit;
	}
.leaflet-zoom-box {
	width: 0;
	height: 0;
	-moz-box-sizing: border-box;
	     box-sizing: border-box;
	z-index: 800;
	}
/* workaround for https://bugzilla.mozilla.org/show_bug.cgi?id=888319 */
.leaflet-overlay-pane svg {
	-moz-user-select: none;
	}

.leaflet-pane         { z-index: 400; }

.leaflet-tile-pane    { z-index: 200; }
.leaflet-overlay-pane { z-index: 400; }
.leaflet-shadow-pane  { z-index: 500; }
.leaflet-marker-pane  { z-index: 600; }
.leaflet-tooltip-pane   { z-index: 650; }
.leaflet-popup-pane   { z-index: 700; }

.leaflet-map-pane canvas { z-index: 100; }
.leaflet-map-pane svg    { z-index: 200; }

.leaflet-vml-shape {
	width: 1px;
	height: 1px;
	}
.lvml {
	behavior: url(#default#VML);
	display: inline-block;
	position: absolute;
	}


/* control positioning */

.leaflet-control {
	position: relative;
	z-index: 800;
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */
	pointer-events: auto;
	}
.leaflet-top,
.leaflet-bottom {
	position: absolute;
	z-index: 1000;
	pointer-events: none;
	}
.leaflet-top {
	top: 0;
	}
.leaflet-right {
	right: 0;
	}
.leaflet-bottom {
	bottom: 0;
	}
.leaflet-left {
	left: 0;
	}
.leaflet-control {
	float: left;
	clear: both;
	}
.leaflet-right .leaflet-control {
	float: right;
	}
.leaflet-top .leaflet-control {
	margin-top: 10px;
	}
.leaflet-bottom .leaflet-control {
	margin-bottom: 10px;
	}
.leaflet-left .leaflet-control {
	margin-left: 10px;
	}
.leaflet-right .leaflet-control {
	margin-right: 10px;
	}


/* zoom and fade animations */

.leaflet-fade-anim .leaflet-popup {
	opacity: 0;
	-webkit-transition: opacity 0.2s linear;
	   -moz-transition: opacity 0.2s linear;
	        transition: opacity 0.2s linear;
	}
.leaflet-fade-anim .leaflet-map-pane .leaflet-popup {
	opacity: 1;
	}
.leaflet-zoom-animated {
	-webkit-transform-origin: 0 0;
	    -ms-transform-origin: 0 0;
	        transform-origin: 0 0;
	}
svg.leaflet-zoom-animated {
	will-change: transform;
}

.leaflet-zoom-anim .leaflet-zoom-animated {
	-webkit-transition: -webkit-transform 0.25s cubic-bezier(0,0,0.25,1);
	   -moz-transition:    -moz-transform 0.25s cubic-bezier(0,0,0.25,1);
	        transition:         transform 0.25s cubic-bezier(0,0,0.25,1);
	}
.leaflet-zoom-anim .leaflet-tile,
.leaflet-pan-anim .leaflet-tile {
	-webkit-transition: none;
	   -moz-transition: none;
	        transition: none;
	}

.leaflet-zoom-anim .leaflet-zoom-hide {
	visibility: hidden;
	}


/* cursors */

.leaflet-interactive {
	cursor: pointer;
	}
.leaflet-grab {
	cursor: -webkit-grab;
	cursor:    -moz-grab;
	cursor:         grab;
	}
.leaflet-crosshair,
.leaflet-crosshair .leaflet-interactive {
	cursor: crosshair;
	}
.leaflet-popup-pane,
.leaflet-control {
	cursor: auto;
	}
.leaflet-dragging .leaflet-grab,
.leaflet-dragging .leaflet-grab .leaflet-interactive,
.leaflet-dragging .leaflet-marker-draggable {
	cursor: move;
	cursor: -webkit-grabbing;
	cursor:    -moz-grabbing;
	cursor:         grabbing;
	}

/* marker & overlays interactivity */
.leaflet-marker-icon,
.leaflet-marker-shadow,
.leaflet-image-layer,
.leaflet-pane > svg path,
.leaflet-tile-container {
	pointer-events: none;
	}

.leaflet-marker-icon.leaflet-interactive,
.leaflet-image-layer.leaflet-interactive,
.leaflet-pane > svg path.leaflet-interactive,
svg.leaflet-image-layer.leaflet-interactive path {
	pointer-events: visiblePainted; /* IE 9-10 doesn't have auto */
	pointer-events: auto;
	}

/* visual tweaks */

.leaflet-container {
	background: #ddd;
	outline-offset: 1px;
	}
.leaflet-container a {
	color: #0078A8;
	}
.leaflet-zoom-box {
	border: 2px dotted #38f;
	background: rgba(255,255,255,0.5);
	}


/* general typography */
.leaflet-container {
	font-family: "Helvetica Neue", Arial, Helvetica, sans-serif;
	font-size: 12px;
	font-size: 0.75rem;
	line-height: 1.5;
	}


/* general toolbar styles */

.leaflet-bar {
	box-shadow: 0 1px 5px rgba(0,0,0,0.65);
	border-radius: 4px;
	}
.leaflet-bar a {
	background-color: #fff;
	border-bottom: 1px solid #ccc;
	width: 26px;
	height: 26px;
	line-height: 26px;
	display: block;
	text-align: center;
	text-decoration: none;
	color: black;
	}
.leaflet-bar a,
.leaflet-control-layers-toggle {
	background-position: 50% 50%;
	background-repeat: no-repeat;
	display: block;
	}
.leaflet-bar a:hover,
.leaflet-bar a:focus {
	background-color: #f4f4f4;
	}
.leaflet-bar a:first-child {
	border-top-left-radius: 4px;
	border-top-right-radius: 4px;
	}
.leaflet-bar a:last-child {
	border-bottom-left-radius: 4px;
	border-bottom-right-radius: 4px;
	border-bottom: none;
	}
.leaflet-bar a.leaflet-disabled {
	cursor: default;
	background-color: #f4f4f4;
	color: #bbb;
	}

.leaflet-touch .leaflet-bar a {
	width: 30px;
	height: 30px;
	line-height: 30px;
	}
.leaflet-touch .leaflet-bar a:first-child {
	border-top-left-radius: 2px;
	border-top-right-radius: 2px;
	}
.leaflet-touch .leaflet-bar a:last-child {
	border-bottom-left-radius: 2px;
	border-bottom-right-radius: 2px;
	}

/* zoom control */

.leaflet-control-zoom-in,
.leaflet-control-zoom-out {
	font: bold 18px 'Lucida Console', Monaco, monospace;
	text-indent: 1px;
	}

.leaflet-touch .leaflet-control-zoom-in, .leaflet-touch .leaflet-control-zoom-out  {
	font-size: 22px;
	}


/* layers control */

.leaflet-control-layers {
	box-shadow: 0 1px 5px rgba(0,0,0,0.4);
	background: #fff;
	border-radius: 5px;
	}
.leaflet-control-layers-toggle {
	background-image: url(images/layers.png);
	width: 36px;
	height: 36px;
	}
.leaflet-retina .leaflet-control-layers-toggle {
	background-image: url(images/layers-2x.png);
	background-size: 26px 26px;
	}
.leaflet-touch .leaflet-control-layers-toggle {
	width: 44px;
	height: 44px;
	}
.leaflet-control-layers .leaflet-control-layers-list,
.leaflet-control-layers-expanded .leaflet-control-layers-toggle {
	display: none;
	}
.leaflet-control-layers-expanded .leaflet-control-layers-list {
	display: block;
	position: relative;
	}
.leaflet-control-layers-expanded {
	padding: 6px 10px 6px 6px;
	color: #333;
	background: #fff;
	}
.leaflet-control-layers-scrollbar {
	overflow-y: scroll;
	overflow-x: hidden;
	padding-right: 5px;
	}
.leaflet-control-layers-selector {
	margin-top: 2px;
	position: relative;
	top: 1px;
	}
.leaflet-control-layers label {
	display: block;
	font-size: 13px;
	font-size: 1.08333em;
	}
.leaflet-control-layers-separator {
	height: 0;
	border-top: 1px solid #ddd;
	margin: 5px -10px 5px -6px;
	}

/* Default icon URLs */
.leaflet-default-icon-path { /* used only in path-guessing heuristic, see L.Icon.Default */
	background-image: url(images/marker-icon.png);
	}


/* attribution and scale controls */

.leaflet-container .leaflet-control-attribution {
	background: #fff;
	background: rgba(255, 255, 255, 0.8);
	margin: 0;
	}
.leaflet-control-attribution,
.leaflet-control-scale-line {
	padding: 0 5px;
	color: #333;
	line-height: 1.4;
	}
.leaflet-control-attribution a {
	text-decoration: none;
	}
.leaflet-control-attribution a:hover,
.leaflet-control-attribution a:focus {
	text-decoration: underline;
	}
.leaflet-attribution-flag {
	display: inline !important;
	vertical-align: baseline !important;
	width: 1em;
	height: 0.6669em;
	}
.leaflet-left .leaflet-control-scale {
	margin-left: 5px;
	}
.leaflet-bottom .leaflet-control-scale {
	margin-bottom: 5px;
	}
.leaflet-control-scale-line {
	border: 2px solid #777;
	border-top: none;
	line-height: 1.1;
	padding: 2px 5px 1px;
	white-space: nowrap;
	-moz-box-sizing: border-box;
	     box-sizing: border-box;
	background: rgba(255, 255, 255, 0.8);
	text-shadow: 1px 1px #fff;
	}
.leaflet-control-scale-line:not(:first-child) {
	border-top: 2px solid #777;
	border-bottom: none;
	margin-top: -2px;
	}
.leaflet-control-scale-line:not(:first-child):not(:last-child) {
	border-bottom: 2px solid #777;
	}

.leaflet-touch .leaflet-control-attribution,
.leaflet-touch .leaflet-control-layers,
.leaflet-touch .leaflet-bar {
	box-shadow: none;
	}
.leaflet-touch .leaflet-control-layers,
.leaflet-touch .leaflet-bar {
	border: 2px solid rgba(0,0,0,0.2);
	background-clip: padding-box;
	}


/* popup */

.leaflet-popup {
	position: absolute;
	text-align: center;
	margin-bottom: 20px;
	}
.leaflet-popup-content-wrapper {
	padding: 1px;
	text-align: left;
	border-radius: 12px;
	}
.leaflet-popup-content {
	margin: 13px 24px 13px 20px;
	line-height: 1.3;
	font-size: 13px;
	font-size: 1.08333em;
	min-height: 1px;
	}
.leaflet-popup-content p {
	margin: 17px 0;
	margin: 1.3em 0;
	}
.leaflet-popup-tip-container {
	width: 40px;
	height: 20px;
	position: absolute;
	left: 50%;
	margin-top: -1px;
	margin-left: -20px;
	overflow: hidden;
	pointer-events: none;
	}
.leaflet-popup-tip {
	width: 17px;
	height: 17px;
	padding: 1px;

	margin: -10px auto 0;
	pointer-events: auto;

	-webkit-transform: rotate(45deg);
	   -moz-transform: rotate(45deg);
	    -ms-transform: rotate(45deg);
	        transform: rotate(45deg);
	}
.leaflet-popup-content-wrapper,
.leaflet-popup-tip {
	background: white;
	color: #333;
	box-shadow: 0 3px 14px rgba(0,0,0,0.4);
	}
.leaflet-container a.leaflet-popup-close-button {
	position: absolute;
	top: 0;
	right: 0;
	border: none;
	text-align: center;
	width: 24px;
	height: 24px;
	font: 16px/24px Tahoma, Verdana, sans-serif;
	color: #757575;
	text-decoration: none;
	background: transparent;
	}
.leaflet-container a.leaflet-popup-close-button:hover,
.leaflet-container a.leaflet-popup-close-button:focus {
	color: #585858;
	}
.leaflet-popup-scrolled {
	overflow: auto;
	}

.leaflet-oldie .leaflet-popup-content-wrapper {
	-ms-zoom: 1;
	}
.leaflet-oldie .leaflet-popup-tip {
	width: 24px;
	margin: 0 auto;

	-ms-filter: "progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678)";
	filter: progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678);
	}

.leaflet-oldie .leaflet-control-zoom,
.leaflet-oldie .leaflet-control-layers,
.leaflet-oldie .leaflet-popup-content-wrapper,
.leaflet-oldie .leaflet-popup-tip {
	border: 1px solid #999;
	}


/* div icon */

.leaflet-div-icon {
	background: #fff;
	border: 1px solid #666;
	}


/* Tooltip */
/* Base styles for the element that has a tooltip */
.leaflet-tooltip {
	position: absolute;
	padding: 6px;
	background-color: #fff;
	border: 1px solid #fff;
	border-radius: 3px;
	color: #222;
	white-space: nowrap;
	-webkit-user-select: none;
	-moz-user-select: none;
	-ms-user-select: none;
	user-select: none;
	pointer-events: none;
	box-shadow: 0 1px 3px rgba(0,0,0,0.4);
	}
.leaflet-tooltip.leaflet-interactive {
	cursor: pointer;
	pointer-events: auto;
	}
.leaflet-tooltip-top:before,
.leaflet-tooltip-bottom:before,
.leaflet-tooltip-left:before,
.leaflet-tooltip-right:before {
	position: absolute;
	pointer-events: none;
	border: 6px solid transparent;
	background: transparent;
	content: "";
	}

/* Directions */

.leaflet-tooltip-bottom {
	margin-top: 6px;
}
.leaflet-tooltip-top {
	margin-top: -6px;
}
.leaflet-tooltip-bottom:before,
.leaflet-tooltip-top:before {
	left: 50%;
	margin-left: -6px;
	}
.leaflet-tooltip-top:before {
	bottom: 0;
	margin-bottom: -12px;
	border-top-color: #fff;
	}
.leaflet-tooltip-bottom:before {
	top: 0;
	margin-top: -12px;
	margin-left: -6px;
	border-bottom-color: #fff;
	}
.leaflet-tooltip-left {
	margin-left: -6px;
}
.leaflet-tooltip-right {
	margin-left: 6px;
}
.leaflet-tooltip-left:before,
.leaflet-tooltip-right:before {
	top: 50%;
	margin-top: -6px;
	}
.leaflet-tooltip-left:before {
	right: 0;
	margin-right: -12px;
	border-left-color: #fff;
	}
.leaflet-tooltip-right:before {
	left: 0;
	margin-left: -12px;
	border-right-color: #fff;
	}

/* Printing */

@media print {
	/* Prevent printers from removing background-images of controls. */
	.leaflet-control {
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
		}
	}
</style>
<style>
:root{color-scheme:light}
html,body{margin:0;height:100%;font-family:system-ui,"Hiragino Kaku Gothic ProN",sans-serif;color:#111;background:#fff}
#map{position:absolute;inset:0;color:#111;background:#e5e7eb}
#panel{position:absolute;z-index:1000;top:10px;left:10px;max-height:calc(100dvh - 20px);overflow-y:auto;box-sizing:border-box;background:rgba(255,255,255,.96);color:#111;padding:10px 12px;border-radius:8px;box-shadow:0 1px 6px rgba(0,0,0,.35);max-width:340px;font-size:13px;line-height:1.55}
#panel h1{font-size:15px;margin:0 0 6px;color:#111}
#readout{font-family:ui-monospace,monospace;background:#f3f4f6;color:#111;border-radius:6px;padding:6px 8px;margin:6px 0;white-space:pre-wrap;word-break:break-all}
.legend{color:#111}
.legend span{display:inline-block;width:22px;border-top:3px solid;margin-right:5px;vertical-align:middle}
label{margin-right:8px;white-space:nowrap;color:#111}
select{padding:3px;color:#111;background:#fff;border:1px solid #9ca3af;border-radius:4px}
input[type=text]{width:165px;padding:3px;color:#111;background:#fff;border:1px solid #9ca3af;border-radius:4px}
input[type=text]::placeholder{color:#6b7280}
button{padding:3px 8px;color:#111;background:#f9fafb;border:1px solid #9ca3af;border-radius:4px;cursor:pointer}
.note{color:#374151;font-size:11.5px}
#copybar button{margin:0 4px 4px 0;font-size:11.5px}
#candidates button{display:block;margin:2px 0;text-align:left;max-width:100%}
.leaflet-control-attribution{background:rgba(255,255,255,.85)!important;color:#333!important}
.leaflet-control-attribution a{color:#1d4ed8!important}
.leaflet-bar a{background:#fff;color:#111}
.cell-label{background:none;border:none;text-align:center;font-weight:800;line-height:1.08;white-space:nowrap;pointer-events:none;font-family:system-ui,sans-serif;text-shadow:0 0 3px rgba(255,255,255,.95),0 0 6px rgba(255,255,255,.9),0 0 10px rgba(255,255,255,.75),1px 1px 2px rgba(255,255,255,.95),-1px 1px 2px rgba(255,255,255,.95),1px -1px 2px rgba(255,255,255,.95),-1px -1px 2px rgba(255,255,255,.95)}
.cell-label.plus{color:rgba(29,78,216,.92)}
.cell-label.mapcode{color:rgba(185,28,28,.90)}
#panelToggle{display:none}
#panelClose{display:none}
#panelReopen{display:none}
.panel-header{display:flex;align-items:center;justify-content:space-between;gap:8px}
.panel-header h1{flex:1;min-width:0}
.controls label{display:inline-flex;align-items:center;gap:4px}
.searchbar{display:flex;align-items:center;gap:4px;margin-top:4px}
.searchbar input[type=text]{flex:1;min-width:0}
.note-details summary{cursor:pointer;color:#374151;font-size:11.5px}
@media(max-width:640px),(max-height:500px) and (pointer:coarse){
  html,body{height:100dvh;overflow:hidden}
  #panel{top:auto;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));width:auto;max-width:none;max-height:min(62dvh,calc(100dvh - 16px));display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:14px;font-size:14px;line-height:1.45;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
  .panel-header{order:1;min-height:44px;position:sticky;top:-10px;z-index:3;background:rgba(255,255,255,.98);padding-top:2px}
  #panel h1{font-size:14px;margin:0;line-height:1.3;letter-spacing:-.02em}
  #panel:not(.panel-collapsed){max-height:min(78dvh,calc(100dvh - 16px))}
  #panelToggle{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:64px;min-height:44px;padding:8px 12px;border-radius:8px;font-size:14px;font-weight:600;touch-action:manipulation}
  .searchbar{order:2;display:grid;grid-template-columns:104px minmax(0,1fr) 60px;gap:6px;margin:0;position:sticky;top:44px;z-index:3;background:rgba(255,255,255,.98);padding:2px 0}
  #candidates{order:3}
  #readout{order:4;margin:0;padding:8px 10px;font-size:13px;line-height:1.5}
  #copybar{order:5;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
  #unpin{grid-column:1/-1}
  .copy-suffix{display:none}
  #settings{order:6}
  #panelDetails{order:7}
  #panel.panel-collapsed .panel-extra{display:none}
  .controls{display:flex;flex-wrap:wrap;gap:6px}
  .controls+.controls{margin-top:6px}
  .controls label{min-height:44px;margin:0;padding:6px 9px;border:1px solid #d1d5db;border-radius:8px;background:#fff;box-sizing:border-box;touch-action:manipulation}
  .controls input[type=radio],.controls input[type=checkbox]{width:20px;height:20px;margin:0;flex:0 0 auto;accent-color:#1d4ed8}
  select,input[type=text]{height:48px;box-sizing:border-box;padding:8px;border-radius:8px;font-size:16px}
  select{width:104px}
  input[type=text]{width:auto}
  button{min-height:44px;padding:8px 10px;border-radius:8px;font-size:14px;touch-action:manipulation}
  #go{height:48px;font-weight:700}
  #copybar button{margin:0;padding:6px 4px;font-size:12px;line-height:1.25}
  #candidates button{width:100%;min-height:44px;margin:4px 0;padding:10px;text-align:left;white-space:normal;overflow-wrap:anywhere}
  .legend,.note{font-size:12.5px}
  .note-details summary{min-height:44px;display:flex;align-items:center;font-size:13px}
  .leaflet-touch .leaflet-bar a{width:40px;height:40px;line-height:40px}
  .leaflet-top.leaflet-right .leaflet-control-attribution{max-width:min(70vw,330px);margin:0;padding:3px 6px;font-size:10px;line-height:1.35;text-align:right;white-space:normal}
  button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #93c5fd;outline-offset:2px}
  #panelClose{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;min-width:44px;min-height:44px;padding:8px;border-radius:8px;font-size:18px;line-height:1;touch-action:manipulation}
  #panel.panel-hidden{display:none}
  #panelReopen{position:absolute;z-index:1000;right:10px;bottom:max(10px,env(safe-area-inset-bottom));align-items:center;justify-content:center;min-height:48px;padding:10px 16px;border-radius:999px;background:rgba(255,255,255,.97);color:#111;font-size:14px;font-weight:700;box-shadow:0 1px 6px rgba(0,0,0,.35);touch-action:manipulation}
  #panelReopen.panel-reopen-visible{display:inline-flex}
}
@media(max-height:500px) and (pointer:coarse){
  #panel{left:8px;right:auto;width:min(430px,calc(100vw - 16px));max-height:calc(100dvh - 16px)}
  #readout{font-size:12.5px}
}
</style></head><body>
<div id="map"></div>
<button id="panelReopen" type="button" aria-label="\u691C\u7D22\u30FB\u5EA7\u6A19\u8868\u793A\u3092\u958B\u304F">\u691C\u7D22\u30FB\u8868\u793A</button>
<div id="panel">
<div class="panel-header"><h1>\u30C7\u30F3\u30BD\u30FC\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\uFF0FPlus Code \u30B0\u30EA\u30C3\u30C9</h1><button id="panelToggle" type="button" aria-expanded="true" aria-controls="settings panelDetails">\u8A2D\u5B9A</button><button id="panelClose" type="button" aria-label="\u30D1\u30CD\u30EB\u3092\u9589\u3058\u308B">\u2715</button></div>
<div id="settings" class="panel-extra">
<div class="controls">
<label><input type="radio" name="base" value="std" checked>\u5730\u7406\u9662\u30FB\u6A19\u6E96</label>
<label><input type="radio" name="base" value="pale">\u5730\u7406\u9662\u30FB\u6DE1\u8272</label>
<label><input type="radio" name="base" value="aerial">\u5730\u7406\u9662\u30FB\u822A\u7A7A\u5199\u771F</label>
<label><input type="radio" name="base" value="osm">OSM</label>
</div>
<div class="controls">
<label><input type="radio" name="mode" value="mapcode" checked>\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9</label>
<label><input type="radio" name="mode" value="plus">Plus Code</label>
<label><input type="checkbox" id="showLabels" checked>\u30E9\u30D9\u30EB</label>
</div>
</div>
<div id="readout" aria-live="polite">\u5730\u56F3\u3092\u30AF\u30EA\u30C3\u30AF\uFF0F\u30DB\u30D0\u30FC</div>
<div id="copybar"><button id="copyMapcode">\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9<span class="copy-suffix">\u3092\u30B3\u30D4\u30FC</span></button><button id="copyPlus">Plus Code<span class="copy-suffix">\u3092\u30B3\u30D4\u30FC</span></button><button id="copyLatLon">\u7DEF\u5EA6\u7D4C\u5EA6<span class="copy-suffix">\u3092\u30B3\u30D4\u30FC</span></button><button id="copyGoogle">Google\u30DE\u30C3\u30D7URL<span class="copy-suffix">\u3092\u30B3\u30D4\u30FC</span></button><button id="copyRoute">moviLink URL<span class="copy-suffix">\u3092\u30B3\u30D4\u30FC</span></button><button id="unpin" hidden>\u30DB\u30D0\u30FC\u8868\u793A\u306B\u623B\u3059</button></div>
<div class="searchbar"><select id="qtype" title="\u5165\u529B\u30BF\u30A4\u30D7" aria-label="\u5165\u529B\u30BF\u30A4\u30D7">
<option value="auto" selected>\u81EA\u52D5\u5224\u5B9A</option>
<option value="mapcode">\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9</option>
<option value="plus">Plus Code</option>
<option value="phone">\u96FB\u8A71\u756A\u53F7</option>
<option value="postal">\u90F5\u4FBF\u756A\u53F7</option>
<option value="coords">\u5EA7\u6A19</option>
<option value="place">\u5730\u540D\u30FB\u4F4F\u6240</option>
</select>
<input type="text" id="q" placeholder="8765334 / 1440041 / 0333202210 / \u7FBD\u7530\u7A7A\u6E2F" aria-label="\u691C\u7D22" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
<button id="go">\u79FB\u52D5</button></div>
<div id="candidates" aria-live="polite"></div>
<div id="panelDetails" class="panel-extra">
<div class="legend" id="legend"></div>
<div class="note" id="level"></div>
<details class="note-details" id="noteDetails" open><summary>\u8868\u793A\u306B\u3064\u3044\u3066</summary><div class="note">\u30BE\u30FC\u30F3\u304C\u91CD\u306A\u308B\u5834\u6240\u3067\u306F\u6700\u5C0F\u756A\u53F7\u30BE\u30FC\u30F3\u304C\u63A1\u7528\u3055\u308C\u308B\u305F\u3081\u3001\u30B0\u30EA\u30C3\u30C9\u3068\u30E9\u30D9\u30EB\u306F\u300C\u305D\u306E\u30BE\u30FC\u30F3\u304C\u6700\u5C0F\u756A\u53F7\u306B\u306A\u308B\u7BC4\u56F2\u300D\u3060\u3051\u306B\u63CF\u753B\u3057\u3066\u3044\u307E\u3059\u3002\u91CD\u306A\u3063\u3066\u63A1\u7528\u3055\u308C\u306A\u3044\u90E8\u5206\u306B\u306F\u7DDA\u3082\u30E9\u30D9\u30EB\u3082\u51FA\u3057\u307E\u305B\u3093\u3002\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u306E\u30B0\u30EA\u30C3\u30C9\u306F\u65E5\u672C\u6E2C\u5730\u7CFB\u3067\u5B9A\u7FA9\u3055\u308C\u3001ECEF 3\u30D1\u30E9\u30E1\u30FC\u30BF\u5909\u63DB\uFF0BMapion\u7167\u5408\u88DC\u6B63\uFF08\u7DEF\u5EA6-0.016\u2033\u30FB\u7D4C\u5EA6+0.0124\u2033\uFF09\u3067WGS84\u5730\u56F3\u4E0A\u306B\u5909\u63DB\u3057\u3066\u3044\u307E\u3059\u3002\u30B0\u30EA\u30C3\u30C9\u306F\u30E6\u30CB\u30C3\u30C8\uFF08*\u306E\u524D\uFF09\u307E\u3067\u3067\u3001*\u4EE5\u964D\uFF08\u30B3\u30A2\uFF0FS\u30B3\u30A2\uFF09\u306F\u63CF\u753B\u3057\u307E\u305B\u3093\uFF08\u30AF\u30EA\u30C3\u30AF\u8868\u793A\u306E\u30B3\u30FC\u30C9\u306B\u306F*\u4EE5\u964D\u3082\u542B\u307E\u308C\u307E\u3059\uFF09\u3002Plus Code\u30B0\u30EA\u30C3\u30C9\u308210\u6841\u307E\u3067\u3067\u3059\u3002\u30BB\u30EB\u304C\u5C0F\u3055\u304F\u30E9\u30D9\u30EB\u304C\u53CE\u307E\u3089\u306A\u3044\u7E2E\u5C3A\u3067\u306F\u30E9\u30D9\u30EB\u3092\u7701\u7565\u3057\u307E\u3059\u3002\u5317\u65B9\u9818\u571F\uFF08\u30BE\u30FC\u30F31162\u4EE5\u964D\uFF09\u306F\u672A\u53CE\u9332\u3002</div></details>
</div>
</div>
<script>/* Leaflet 1.9.4 (BSD-2-Clause) */
/* @preserve
 * Leaflet 1.9.4, a JS library for interactive maps. https://leafletjs.com
 * (c) 2010-2023 Vladimir Agafonkin, (c) 2010-2011 CloudMade
 */
!function(t,e){"object"==typeof exports&&"undefined"!=typeof module?e(exports):"function"==typeof define&&define.amd?define(["exports"],e):e((t="undefined"!=typeof globalThis?globalThis:t||self).leaflet={})}(this,function(t){"use strict";function l(t){for(var e,i,n=1,o=arguments.length;n<o;n++)for(e in i=arguments[n])t[e]=i[e];return t}var R=Object.create||function(t){return N.prototype=t,new N};function N(){}function a(t,e){var i,n=Array.prototype.slice;return t.bind?t.bind.apply(t,n.call(arguments,1)):(i=n.call(arguments,2),function(){return t.apply(e,i.length?i.concat(n.call(arguments)):arguments)})}var D=0;function h(t){return"_leaflet_id"in t||(t._leaflet_id=++D),t._leaflet_id}function j(t,e,i){var n,o,s=function(){n=!1,o&&(r.apply(i,o),o=!1)},r=function(){n?o=arguments:(t.apply(i,arguments),setTimeout(s,e),n=!0)};return r}function H(t,e,i){var n=e[1],e=e[0],o=n-e;return t===n&&i?t:((t-e)%o+o)%o+e}function u(){return!1}function i(t,e){return!1===e?t:(e=Math.pow(10,void 0===e?6:e),Math.round(t*e)/e)}function W(t){return t.trim?t.trim():t.replace(/^\\s+|\\s+$/g,"")}function F(t){return W(t).split(/\\s+/)}function c(t,e){for(var i in Object.prototype.hasOwnProperty.call(t,"options")||(t.options=t.options?R(t.options):{}),e)t.options[i]=e[i];return t.options}function U(t,e,i){var n,o=[];for(n in t)o.push(encodeURIComponent(i?n.toUpperCase():n)+"="+encodeURIComponent(t[n]));return(e&&-1!==e.indexOf("?")?"&":"?")+o.join("&")}var V=/\\{ *([\\w_ -]+) *\\}/g;function q(t,i){return t.replace(V,function(t,e){e=i[e];if(void 0===e)throw new Error("No value provided for variable "+t);return e="function"==typeof e?e(i):e})}var d=Array.isArray||function(t){return"[object Array]"===Object.prototype.toString.call(t)};function G(t,e){for(var i=0;i<t.length;i++)if(t[i]===e)return i;return-1}var K="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";function Y(t){return window["webkit"+t]||window["moz"+t]||window["ms"+t]}var X=0;function J(t){var e=+new Date,i=Math.max(0,16-(e-X));return X=e+i,window.setTimeout(t,i)}var $=window.requestAnimationFrame||Y("RequestAnimationFrame")||J,Q=window.cancelAnimationFrame||Y("CancelAnimationFrame")||Y("CancelRequestAnimationFrame")||function(t){window.clearTimeout(t)};function x(t,e,i){if(!i||$!==J)return $.call(window,a(t,e));t.call(e)}function r(t){t&&Q.call(window,t)}var tt={__proto__:null,extend:l,create:R,bind:a,get lastId(){return D},stamp:h,throttle:j,wrapNum:H,falseFn:u,formatNum:i,trim:W,splitWords:F,setOptions:c,getParamString:U,template:q,isArray:d,indexOf:G,emptyImageUrl:K,requestFn:$,cancelFn:Q,requestAnimFrame:x,cancelAnimFrame:r};function et(){}et.extend=function(t){function e(){c(this),this.initialize&&this.initialize.apply(this,arguments),this.callInitHooks()}var i,n=e.__super__=this.prototype,o=R(n);for(i in(o.constructor=e).prototype=o,this)Object.prototype.hasOwnProperty.call(this,i)&&"prototype"!==i&&"__super__"!==i&&(e[i]=this[i]);if(t.statics&&l(e,t.statics),t.includes){var s=t.includes;if("undefined"!=typeof L&&L&&L.Mixin){s=d(s)?s:[s];for(var r=0;r<s.length;r++)s[r]===L.Mixin.Events&&console.warn("Deprecated include of L.Mixin.Events: this property will be removed in future releases, please inherit from L.Evented instead.",(new Error).stack)}l.apply(null,[o].concat(t.includes))}return l(o,t),delete o.statics,delete o.includes,o.options&&(o.options=n.options?R(n.options):{},l(o.options,t.options)),o._initHooks=[],o.callInitHooks=function(){if(!this._initHooksCalled){n.callInitHooks&&n.callInitHooks.call(this),this._initHooksCalled=!0;for(var t=0,e=o._initHooks.length;t<e;t++)o._initHooks[t].call(this)}},e},et.include=function(t){var e=this.prototype.options;return l(this.prototype,t),t.options&&(this.prototype.options=e,this.mergeOptions(t.options)),this},et.mergeOptions=function(t){return l(this.prototype.options,t),this},et.addInitHook=function(t){var e=Array.prototype.slice.call(arguments,1),i="function"==typeof t?t:function(){this[t].apply(this,e)};return this.prototype._initHooks=this.prototype._initHooks||[],this.prototype._initHooks.push(i),this};var e={on:function(t,e,i){if("object"==typeof t)for(var n in t)this._on(n,t[n],e);else for(var o=0,s=(t=F(t)).length;o<s;o++)this._on(t[o],e,i);return this},off:function(t,e,i){if(arguments.length)if("object"==typeof t)for(var n in t)this._off(n,t[n],e);else{t=F(t);for(var o=1===arguments.length,s=0,r=t.length;s<r;s++)o?this._off(t[s]):this._off(t[s],e,i)}else delete this._events;return this},_on:function(t,e,i,n){"function"!=typeof e?console.warn("wrong listener type: "+typeof e):!1===this._listens(t,e,i)&&(e={fn:e,ctx:i=i===this?void 0:i},n&&(e.once=!0),this._events=this._events||{},this._events[t]=this._events[t]||[],this._events[t].push(e))},_off:function(t,e,i){var n,o,s;if(this._events&&(n=this._events[t]))if(1===arguments.length){if(this._firingCount)for(o=0,s=n.length;o<s;o++)n[o].fn=u;delete this._events[t]}else"function"!=typeof e?console.warn("wrong listener type: "+typeof e):!1!==(e=this._listens(t,e,i))&&(i=n[e],this._firingCount&&(i.fn=u,this._events[t]=n=n.slice()),n.splice(e,1))},fire:function(t,e,i){if(this.listens(t,i)){var n=l({},e,{type:t,target:this,sourceTarget:e&&e.sourceTarget||this});if(this._events){var o=this._events[t];if(o){this._firingCount=this._firingCount+1||1;for(var s=0,r=o.length;s<r;s++){var a=o[s],h=a.fn;a.once&&this.off(t,h,a.ctx),h.call(a.ctx||this,n)}this._firingCount--}}i&&this._propagateEvent(n)}return this},listens:function(t,e,i,n){"string"!=typeof t&&console.warn('"string" type argument expected');var o=e,s=("function"!=typeof e&&(n=!!e,i=o=void 0),this._events&&this._events[t]);if(s&&s.length&&!1!==this._listens(t,o,i))return!0;if(n)for(var r in this._eventParents)if(this._eventParents[r].listens(t,e,i,n))return!0;return!1},_listens:function(t,e,i){if(this._events){var n=this._events[t]||[];if(!e)return!!n.length;i===this&&(i=void 0);for(var o=0,s=n.length;o<s;o++)if(n[o].fn===e&&n[o].ctx===i)return o}return!1},once:function(t,e,i){if("object"==typeof t)for(var n in t)this._on(n,t[n],e,!0);else for(var o=0,s=(t=F(t)).length;o<s;o++)this._on(t[o],e,i,!0);return this},addEventParent:function(t){return this._eventParents=this._eventParents||{},this._eventParents[h(t)]=t,this},removeEventParent:function(t){return this._eventParents&&delete this._eventParents[h(t)],this},_propagateEvent:function(t){for(var e in this._eventParents)this._eventParents[e].fire(t.type,l({layer:t.target,propagatedFrom:t.target},t),!0)}},it=(e.addEventListener=e.on,e.removeEventListener=e.clearAllEventListeners=e.off,e.addOneTimeEventListener=e.once,e.fireEvent=e.fire,e.hasEventListeners=e.listens,et.extend(e));function p(t,e,i){this.x=i?Math.round(t):t,this.y=i?Math.round(e):e}var nt=Math.trunc||function(t){return 0<t?Math.floor(t):Math.ceil(t)};function m(t,e,i){return t instanceof p?t:d(t)?new p(t[0],t[1]):null==t?t:"object"==typeof t&&"x"in t&&"y"in t?new p(t.x,t.y):new p(t,e,i)}function f(t,e){if(t)for(var i=e?[t,e]:t,n=0,o=i.length;n<o;n++)this.extend(i[n])}function _(t,e){return!t||t instanceof f?t:new f(t,e)}function s(t,e){if(t)for(var i=e?[t,e]:t,n=0,o=i.length;n<o;n++)this.extend(i[n])}function g(t,e){return t instanceof s?t:new s(t,e)}function v(t,e,i){if(isNaN(t)||isNaN(e))throw new Error("Invalid LatLng object: ("+t+", "+e+")");this.lat=+t,this.lng=+e,void 0!==i&&(this.alt=+i)}function w(t,e,i){return t instanceof v?t:d(t)&&"object"!=typeof t[0]?3===t.length?new v(t[0],t[1],t[2]):2===t.length?new v(t[0],t[1]):null:null==t?t:"object"==typeof t&&"lat"in t?new v(t.lat,"lng"in t?t.lng:t.lon,t.alt):void 0===e?null:new v(t,e,i)}p.prototype={clone:function(){return new p(this.x,this.y)},add:function(t){return this.clone()._add(m(t))},_add:function(t){return this.x+=t.x,this.y+=t.y,this},subtract:function(t){return this.clone()._subtract(m(t))},_subtract:function(t){return this.x-=t.x,this.y-=t.y,this},divideBy:function(t){return this.clone()._divideBy(t)},_divideBy:function(t){return this.x/=t,this.y/=t,this},multiplyBy:function(t){return this.clone()._multiplyBy(t)},_multiplyBy:function(t){return this.x*=t,this.y*=t,this},scaleBy:function(t){return new p(this.x*t.x,this.y*t.y)},unscaleBy:function(t){return new p(this.x/t.x,this.y/t.y)},round:function(){return this.clone()._round()},_round:function(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},floor:function(){return this.clone()._floor()},_floor:function(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this},ceil:function(){return this.clone()._ceil()},_ceil:function(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this},trunc:function(){return this.clone()._trunc()},_trunc:function(){return this.x=nt(this.x),this.y=nt(this.y),this},distanceTo:function(t){var e=(t=m(t)).x-this.x,t=t.y-this.y;return Math.sqrt(e*e+t*t)},equals:function(t){return(t=m(t)).x===this.x&&t.y===this.y},contains:function(t){return t=m(t),Math.abs(t.x)<=Math.abs(this.x)&&Math.abs(t.y)<=Math.abs(this.y)},toString:function(){return"Point("+i(this.x)+", "+i(this.y)+")"}},f.prototype={extend:function(t){var e,i;if(t){if(t instanceof p||"number"==typeof t[0]||"x"in t)e=i=m(t);else if(e=(t=_(t)).min,i=t.max,!e||!i)return this;this.min||this.max?(this.min.x=Math.min(e.x,this.min.x),this.max.x=Math.max(i.x,this.max.x),this.min.y=Math.min(e.y,this.min.y),this.max.y=Math.max(i.y,this.max.y)):(this.min=e.clone(),this.max=i.clone())}return this},getCenter:function(t){return m((this.min.x+this.max.x)/2,(this.min.y+this.max.y)/2,t)},getBottomLeft:function(){return m(this.min.x,this.max.y)},getTopRight:function(){return m(this.max.x,this.min.y)},getTopLeft:function(){return this.min},getBottomRight:function(){return this.max},getSize:function(){return this.max.subtract(this.min)},contains:function(t){var e,i;return(t=("number"==typeof t[0]||t instanceof p?m:_)(t))instanceof f?(e=t.min,i=t.max):e=i=t,e.x>=this.min.x&&i.x<=this.max.x&&e.y>=this.min.y&&i.y<=this.max.y},intersects:function(t){t=_(t);var e=this.min,i=this.max,n=t.min,t=t.max,o=t.x>=e.x&&n.x<=i.x,t=t.y>=e.y&&n.y<=i.y;return o&&t},overlaps:function(t){t=_(t);var e=this.min,i=this.max,n=t.min,t=t.max,o=t.x>e.x&&n.x<i.x,t=t.y>e.y&&n.y<i.y;return o&&t},isValid:function(){return!(!this.min||!this.max)},pad:function(t){var e=this.min,i=this.max,n=Math.abs(e.x-i.x)*t,t=Math.abs(e.y-i.y)*t;return _(m(e.x-n,e.y-t),m(i.x+n,i.y+t))},equals:function(t){return!!t&&(t=_(t),this.min.equals(t.getTopLeft())&&this.max.equals(t.getBottomRight()))}},s.prototype={extend:function(t){var e,i,n=this._southWest,o=this._northEast;if(t instanceof v)i=e=t;else{if(!(t instanceof s))return t?this.extend(w(t)||g(t)):this;if(e=t._southWest,i=t._northEast,!e||!i)return this}return n||o?(n.lat=Math.min(e.lat,n.lat),n.lng=Math.min(e.lng,n.lng),o.lat=Math.max(i.lat,o.lat),o.lng=Math.max(i.lng,o.lng)):(this._southWest=new v(e.lat,e.lng),this._northEast=new v(i.lat,i.lng)),this},pad:function(t){var e=this._southWest,i=this._northEast,n=Math.abs(e.lat-i.lat)*t,t=Math.abs(e.lng-i.lng)*t;return new s(new v(e.lat-n,e.lng-t),new v(i.lat+n,i.lng+t))},getCenter:function(){return new v((this._southWest.lat+this._northEast.lat)/2,(this._southWest.lng+this._northEast.lng)/2)},getSouthWest:function(){return this._southWest},getNorthEast:function(){return this._northEast},getNorthWest:function(){return new v(this.getNorth(),this.getWest())},getSouthEast:function(){return new v(this.getSouth(),this.getEast())},getWest:function(){return this._southWest.lng},getSouth:function(){return this._southWest.lat},getEast:function(){return this._northEast.lng},getNorth:function(){return this._northEast.lat},contains:function(t){t=("number"==typeof t[0]||t instanceof v||"lat"in t?w:g)(t);var e,i,n=this._southWest,o=this._northEast;return t instanceof s?(e=t.getSouthWest(),i=t.getNorthEast()):e=i=t,e.lat>=n.lat&&i.lat<=o.lat&&e.lng>=n.lng&&i.lng<=o.lng},intersects:function(t){t=g(t);var e=this._southWest,i=this._northEast,n=t.getSouthWest(),t=t.getNorthEast(),o=t.lat>=e.lat&&n.lat<=i.lat,t=t.lng>=e.lng&&n.lng<=i.lng;return o&&t},overlaps:function(t){t=g(t);var e=this._southWest,i=this._northEast,n=t.getSouthWest(),t=t.getNorthEast(),o=t.lat>e.lat&&n.lat<i.lat,t=t.lng>e.lng&&n.lng<i.lng;return o&&t},toBBoxString:function(){return[this.getWest(),this.getSouth(),this.getEast(),this.getNorth()].join(",")},equals:function(t,e){return!!t&&(t=g(t),this._southWest.equals(t.getSouthWest(),e)&&this._northEast.equals(t.getNorthEast(),e))},isValid:function(){return!(!this._southWest||!this._northEast)}};var ot={latLngToPoint:function(t,e){t=this.projection.project(t),e=this.scale(e);return this.transformation._transform(t,e)},pointToLatLng:function(t,e){e=this.scale(e),t=this.transformation.untransform(t,e);return this.projection.unproject(t)},project:function(t){return this.projection.project(t)},unproject:function(t){return this.projection.unproject(t)},scale:function(t){return 256*Math.pow(2,t)},zoom:function(t){return Math.log(t/256)/Math.LN2},getProjectedBounds:function(t){var e;return this.infinite?null:(e=this.projection.bounds,t=this.scale(t),new f(this.transformation.transform(e.min,t),this.transformation.transform(e.max,t)))},infinite:!(v.prototype={equals:function(t,e){return!!t&&(t=w(t),Math.max(Math.abs(this.lat-t.lat),Math.abs(this.lng-t.lng))<=(void 0===e?1e-9:e))},toString:function(t){return"LatLng("+i(this.lat,t)+", "+i(this.lng,t)+")"},distanceTo:function(t){return st.distance(this,w(t))},wrap:function(){return st.wrapLatLng(this)},toBounds:function(t){var t=180*t/40075017,e=t/Math.cos(Math.PI/180*this.lat);return g([this.lat-t,this.lng-e],[this.lat+t,this.lng+e])},clone:function(){return new v(this.lat,this.lng,this.alt)}}),wrapLatLng:function(t){var e=this.wrapLng?H(t.lng,this.wrapLng,!0):t.lng;return new v(this.wrapLat?H(t.lat,this.wrapLat,!0):t.lat,e,t.alt)},wrapLatLngBounds:function(t){var e=t.getCenter(),i=this.wrapLatLng(e),n=e.lat-i.lat,e=e.lng-i.lng;return 0==n&&0==e?t:(i=t.getSouthWest(),t=t.getNorthEast(),new s(new v(i.lat-n,i.lng-e),new v(t.lat-n,t.lng-e)))}},st=l({},ot,{wrapLng:[-180,180],R:6371e3,distance:function(t,e){var i=Math.PI/180,n=t.lat*i,o=e.lat*i,s=Math.sin((e.lat-t.lat)*i/2),e=Math.sin((e.lng-t.lng)*i/2),t=s*s+Math.cos(n)*Math.cos(o)*e*e,i=2*Math.atan2(Math.sqrt(t),Math.sqrt(1-t));return this.R*i}}),rt=6378137,rt={R:rt,MAX_LATITUDE:85.0511287798,project:function(t){var e=Math.PI/180,i=this.MAX_LATITUDE,i=Math.max(Math.min(i,t.lat),-i),i=Math.sin(i*e);return new p(this.R*t.lng*e,this.R*Math.log((1+i)/(1-i))/2)},unproject:function(t){var e=180/Math.PI;return new v((2*Math.atan(Math.exp(t.y/this.R))-Math.PI/2)*e,t.x*e/this.R)},bounds:new f([-(rt=rt*Math.PI),-rt],[rt,rt])};function at(t,e,i,n){d(t)?(this._a=t[0],this._b=t[1],this._c=t[2],this._d=t[3]):(this._a=t,this._b=e,this._c=i,this._d=n)}function ht(t,e,i,n){return new at(t,e,i,n)}at.prototype={transform:function(t,e){return this._transform(t.clone(),e)},_transform:function(t,e){return t.x=(e=e||1)*(this._a*t.x+this._b),t.y=e*(this._c*t.y+this._d),t},untransform:function(t,e){return new p((t.x/(e=e||1)-this._b)/this._a,(t.y/e-this._d)/this._c)}};var lt=l({},st,{code:"EPSG:3857",projection:rt,transformation:ht(lt=.5/(Math.PI*rt.R),.5,-lt,.5)}),ut=l({},lt,{code:"EPSG:900913"});function ct(t){return document.createElementNS("http://www.w3.org/2000/svg",t)}function dt(t,e){for(var i,n,o,s,r="",a=0,h=t.length;a<h;a++){for(i=0,n=(o=t[a]).length;i<n;i++)r+=(i?"L":"M")+(s=o[i]).x+" "+s.y;r+=e?b.svg?"z":"x":""}return r||"M0 0"}var _t=document.documentElement.style,pt="ActiveXObject"in window,mt=pt&&!document.addEventListener,n="msLaunchUri"in navigator&&!("documentMode"in document),ft=y("webkit"),gt=y("android"),vt=y("android 2")||y("android 3"),yt=parseInt(/WebKit\\/([0-9]+)|$/.exec(navigator.userAgent)[1],10),yt=gt&&y("Google")&&yt<537&&!("AudioNode"in window),xt=!!window.opera,wt=!n&&y("chrome"),bt=y("gecko")&&!ft&&!xt&&!pt,Pt=!wt&&y("safari"),Lt=y("phantom"),o="OTransition"in _t,Tt=0===navigator.platform.indexOf("Win"),Mt=pt&&"transition"in _t,zt="WebKitCSSMatrix"in window&&"m11"in new window.WebKitCSSMatrix&&!vt,_t="MozPerspective"in _t,Ct=!window.L_DISABLE_3D&&(Mt||zt||_t)&&!o&&!Lt,Zt="undefined"!=typeof orientation||y("mobile"),St=Zt&&ft,Et=Zt&&zt,kt=!window.PointerEvent&&window.MSPointerEvent,Ot=!(!window.PointerEvent&&!kt),At="ontouchstart"in window||!!window.TouchEvent,Bt=!window.L_NO_TOUCH&&(At||Ot),It=Zt&&xt,Rt=Zt&&bt,Nt=1<(window.devicePixelRatio||window.screen.deviceXDPI/window.screen.logicalXDPI),Dt=function(){var t=!1;try{var e=Object.defineProperty({},"passive",{get:function(){t=!0}});window.addEventListener("testPassiveEventSupport",u,e),window.removeEventListener("testPassiveEventSupport",u,e)}catch(t){}return t}(),jt=!!document.createElement("canvas").getContext,Ht=!(!document.createElementNS||!ct("svg").createSVGRect),Wt=!!Ht&&((Wt=document.createElement("div")).innerHTML="<svg/>","http://www.w3.org/2000/svg"===(Wt.firstChild&&Wt.firstChild.namespaceURI));function y(t){return 0<=navigator.userAgent.toLowerCase().indexOf(t)}var b={ie:pt,ielt9:mt,edge:n,webkit:ft,android:gt,android23:vt,androidStock:yt,opera:xt,chrome:wt,gecko:bt,safari:Pt,phantom:Lt,opera12:o,win:Tt,ie3d:Mt,webkit3d:zt,gecko3d:_t,any3d:Ct,mobile:Zt,mobileWebkit:St,mobileWebkit3d:Et,msPointer:kt,pointer:Ot,touch:Bt,touchNative:At,mobileOpera:It,mobileGecko:Rt,retina:Nt,passiveEvents:Dt,canvas:jt,svg:Ht,vml:!Ht&&function(){try{var t=document.createElement("div"),e=(t.innerHTML='<v:shape adj="1"/>',t.firstChild);return e.style.behavior="url(#default#VML)",e&&"object"==typeof e.adj}catch(t){return!1}}(),inlineSvg:Wt,mac:0===navigator.platform.indexOf("Mac"),linux:0===navigator.platform.indexOf("Linux")},Ft=b.msPointer?"MSPointerDown":"pointerdown",Ut=b.msPointer?"MSPointerMove":"pointermove",Vt=b.msPointer?"MSPointerUp":"pointerup",qt=b.msPointer?"MSPointerCancel":"pointercancel",Gt={touchstart:Ft,touchmove:Ut,touchend:Vt,touchcancel:qt},Kt={touchstart:function(t,e){e.MSPOINTER_TYPE_TOUCH&&e.pointerType===e.MSPOINTER_TYPE_TOUCH&&O(e);ee(t,e)},touchmove:ee,touchend:ee,touchcancel:ee},Yt={},Xt=!1;function Jt(t,e,i){return"touchstart"!==e||Xt||(document.addEventListener(Ft,$t,!0),document.addEventListener(Ut,Qt,!0),document.addEventListener(Vt,te,!0),document.addEventListener(qt,te,!0),Xt=!0),Kt[e]?(i=Kt[e].bind(this,i),t.addEventListener(Gt[e],i,!1),i):(console.warn("wrong event specified:",e),u)}function $t(t){Yt[t.pointerId]=t}function Qt(t){Yt[t.pointerId]&&(Yt[t.pointerId]=t)}function te(t){delete Yt[t.pointerId]}function ee(t,e){if(e.pointerType!==(e.MSPOINTER_TYPE_MOUSE||"mouse")){for(var i in e.touches=[],Yt)e.touches.push(Yt[i]);e.changedTouches=[e],t(e)}}var ie=200;function ne(t,i){t.addEventListener("dblclick",i);var n,o=0;function e(t){var e;1!==t.detail?n=t.detail:"mouse"===t.pointerType||t.sourceCapabilities&&!t.sourceCapabilities.firesTouchEvents||((e=Ne(t)).some(function(t){return t instanceof HTMLLabelElement&&t.attributes.for})&&!e.some(function(t){return t instanceof HTMLInputElement||t instanceof HTMLSelectElement})||((e=Date.now())-o<=ie?2===++n&&i(function(t){var e,i,n={};for(i in t)e=t[i],n[i]=e&&e.bind?e.bind(t):e;return(t=n).type="dblclick",n.detail=2,n.isTrusted=!1,n._simulated=!0,n}(t)):n=1,o=e))}return t.addEventListener("click",e),{dblclick:i,simDblclick:e}}var oe,se,re,ae,he,le,ue=we(["transform","webkitTransform","OTransform","MozTransform","msTransform"]),ce=we(["webkitTransition","transition","OTransition","MozTransition","msTransition"]),de="webkitTransition"===ce||"OTransition"===ce?ce+"End":"transitionend";function _e(t){return"string"==typeof t?document.getElementById(t):t}function pe(t,e){var i=t.style[e]||t.currentStyle&&t.currentStyle[e];return"auto"===(i=i&&"auto"!==i||!document.defaultView?i:(t=document.defaultView.getComputedStyle(t,null))?t[e]:null)?null:i}function P(t,e,i){t=document.createElement(t);return t.className=e||"",i&&i.appendChild(t),t}function T(t){var e=t.parentNode;e&&e.removeChild(t)}function me(t){for(;t.firstChild;)t.removeChild(t.firstChild)}function fe(t){var e=t.parentNode;e&&e.lastChild!==t&&e.appendChild(t)}function ge(t){var e=t.parentNode;e&&e.firstChild!==t&&e.insertBefore(t,e.firstChild)}function ve(t,e){return void 0!==t.classList?t.classList.contains(e):0<(t=xe(t)).length&&new RegExp("(^|\\\\s)"+e+"(\\\\s|$)").test(t)}function M(t,e){var i;if(void 0!==t.classList)for(var n=F(e),o=0,s=n.length;o<s;o++)t.classList.add(n[o]);else ve(t,e)||ye(t,((i=xe(t))?i+" ":"")+e)}function z(t,e){void 0!==t.classList?t.classList.remove(e):ye(t,W((" "+xe(t)+" ").replace(" "+e+" "," ")))}function ye(t,e){void 0===t.className.baseVal?t.className=e:t.className.baseVal=e}function xe(t){return void 0===(t=t.correspondingElement?t.correspondingElement:t).className.baseVal?t.className:t.className.baseVal}function C(t,e){if("opacity"in t.style)t.style.opacity=e;else if("filter"in t.style){var i=!1,n="DXImageTransform.Microsoft.Alpha";try{i=t.filters.item(n)}catch(t){if(1===e)return}e=Math.round(100*e),i?(i.Enabled=100!==e,i.Opacity=e):t.style.filter+=" progid:"+n+"(opacity="+e+")"}}function we(t){for(var e=document.documentElement.style,i=0;i<t.length;i++)if(t[i]in e)return t[i];return!1}function be(t,e,i){e=e||new p(0,0);t.style[ue]=(b.ie3d?"translate("+e.x+"px,"+e.y+"px)":"translate3d("+e.x+"px,"+e.y+"px,0)")+(i?" scale("+i+")":"")}function Z(t,e){t._leaflet_pos=e,b.any3d?be(t,e):(t.style.left=e.x+"px",t.style.top=e.y+"px")}function Pe(t){return t._leaflet_pos||new p(0,0)}function Le(){S(window,"dragstart",O)}function Te(){k(window,"dragstart",O)}function Me(t){for(;-1===t.tabIndex;)t=t.parentNode;t.style&&(ze(),le=(he=t).style.outlineStyle,t.style.outlineStyle="none",S(window,"keydown",ze))}function ze(){he&&(he.style.outlineStyle=le,le=he=void 0,k(window,"keydown",ze))}function Ce(t){for(;!((t=t.parentNode).offsetWidth&&t.offsetHeight||t===document.body););return t}function Ze(t){var e=t.getBoundingClientRect();return{x:e.width/t.offsetWidth||1,y:e.height/t.offsetHeight||1,boundingClientRect:e}}ae="onselectstart"in document?(re=function(){S(window,"selectstart",O)},function(){k(window,"selectstart",O)}):(se=we(["userSelect","WebkitUserSelect","OUserSelect","MozUserSelect","msUserSelect"]),re=function(){var t;se&&(t=document.documentElement.style,oe=t[se],t[se]="none")},function(){se&&(document.documentElement.style[se]=oe,oe=void 0)});pt={__proto__:null,TRANSFORM:ue,TRANSITION:ce,TRANSITION_END:de,get:_e,getStyle:pe,create:P,remove:T,empty:me,toFront:fe,toBack:ge,hasClass:ve,addClass:M,removeClass:z,setClass:ye,getClass:xe,setOpacity:C,testProp:we,setTransform:be,setPosition:Z,getPosition:Pe,get disableTextSelection(){return re},get enableTextSelection(){return ae},disableImageDrag:Le,enableImageDrag:Te,preventOutline:Me,restoreOutline:ze,getSizedParentNode:Ce,getScale:Ze};function S(t,e,i,n){if(e&&"object"==typeof e)for(var o in e)ke(t,o,e[o],i);else for(var s=0,r=(e=F(e)).length;s<r;s++)ke(t,e[s],i,n);return this}var E="_leaflet_events";function k(t,e,i,n){if(1===arguments.length)Se(t),delete t[E];else if(e&&"object"==typeof e)for(var o in e)Oe(t,o,e[o],i);else if(e=F(e),2===arguments.length)Se(t,function(t){return-1!==G(e,t)});else for(var s=0,r=e.length;s<r;s++)Oe(t,e[s],i,n);return this}function Se(t,e){for(var i in t[E]){var n=i.split(/\\d/)[0];e&&!e(n)||Oe(t,n,null,null,i)}}var Ee={mouseenter:"mouseover",mouseleave:"mouseout",wheel:!("onwheel"in window)&&"mousewheel"};function ke(e,t,i,n){var o,s,r=t+h(i)+(n?"_"+h(n):"");e[E]&&e[E][r]||(s=o=function(t){return i.call(n||e,t||window.event)},!b.touchNative&&b.pointer&&0===t.indexOf("touch")?o=Jt(e,t,o):b.touch&&"dblclick"===t?o=ne(e,o):"addEventListener"in e?"touchstart"===t||"touchmove"===t||"wheel"===t||"mousewheel"===t?e.addEventListener(Ee[t]||t,o,!!b.passiveEvents&&{passive:!1}):"mouseenter"===t||"mouseleave"===t?e.addEventListener(Ee[t],o=function(t){t=t||window.event,We(e,t)&&s(t)},!1):e.addEventListener(t,s,!1):e.attachEvent("on"+t,o),e[E]=e[E]||{},e[E][r]=o)}function Oe(t,e,i,n,o){o=o||e+h(i)+(n?"_"+h(n):"");var s,r,i=t[E]&&t[E][o];i&&(!b.touchNative&&b.pointer&&0===e.indexOf("touch")?(n=t,r=i,Gt[s=e]?n.removeEventListener(Gt[s],r,!1):console.warn("wrong event specified:",s)):b.touch&&"dblclick"===e?(n=i,(r=t).removeEventListener("dblclick",n.dblclick),r.removeEventListener("click",n.simDblclick)):"removeEventListener"in t?t.removeEventListener(Ee[e]||e,i,!1):t.detachEvent("on"+e,i),t[E][o]=null)}function Ae(t){return t.stopPropagation?t.stopPropagation():t.originalEvent?t.originalEvent._stopped=!0:t.cancelBubble=!0,this}function Be(t){return ke(t,"wheel",Ae),this}function Ie(t){return S(t,"mousedown touchstart dblclick contextmenu",Ae),t._leaflet_disable_click=!0,this}function O(t){return t.preventDefault?t.preventDefault():t.returnValue=!1,this}function Re(t){return O(t),Ae(t),this}function Ne(t){if(t.composedPath)return t.composedPath();for(var e=[],i=t.target;i;)e.push(i),i=i.parentNode;return e}function De(t,e){var i,n;return e?(n=(i=Ze(e)).boundingClientRect,new p((t.clientX-n.left)/i.x-e.clientLeft,(t.clientY-n.top)/i.y-e.clientTop)):new p(t.clientX,t.clientY)}var je=b.linux&&b.chrome?window.devicePixelRatio:b.mac?3*window.devicePixelRatio:0<window.devicePixelRatio?2*window.devicePixelRatio:1;function He(t){return b.edge?t.wheelDeltaY/2:t.deltaY&&0===t.deltaMode?-t.deltaY/je:t.deltaY&&1===t.deltaMode?20*-t.deltaY:t.deltaY&&2===t.deltaMode?60*-t.deltaY:t.deltaX||t.deltaZ?0:t.wheelDelta?(t.wheelDeltaY||t.wheelDelta)/2:t.detail&&Math.abs(t.detail)<32765?20*-t.detail:t.detail?t.detail/-32765*60:0}function We(t,e){var i=e.relatedTarget;if(!i)return!0;try{for(;i&&i!==t;)i=i.parentNode}catch(t){return!1}return i!==t}var mt={__proto__:null,on:S,off:k,stopPropagation:Ae,disableScrollPropagation:Be,disableClickPropagation:Ie,preventDefault:O,stop:Re,getPropagationPath:Ne,getMousePosition:De,getWheelDelta:He,isExternalTarget:We,addListener:S,removeListener:k},Fe=it.extend({run:function(t,e,i,n){this.stop(),this._el=t,this._inProgress=!0,this._duration=i||.25,this._easeOutPower=1/Math.max(n||.5,.2),this._startPos=Pe(t),this._offset=e.subtract(this._startPos),this._startTime=+new Date,this.fire("start"),this._animate()},stop:function(){this._inProgress&&(this._step(!0),this._complete())},_animate:function(){this._animId=x(this._animate,this),this._step()},_step:function(t){var e=+new Date-this._startTime,i=1e3*this._duration;e<i?this._runFrame(this._easeOut(e/i),t):(this._runFrame(1),this._complete())},_runFrame:function(t,e){t=this._startPos.add(this._offset.multiplyBy(t));e&&t._round(),Z(this._el,t),this.fire("step")},_complete:function(){r(this._animId),this._inProgress=!1,this.fire("end")},_easeOut:function(t){return 1-Math.pow(1-t,this._easeOutPower)}}),A=it.extend({options:{crs:lt,center:void 0,zoom:void 0,minZoom:void 0,maxZoom:void 0,layers:[],maxBounds:void 0,renderer:void 0,zoomAnimation:!0,zoomAnimationThreshold:4,fadeAnimation:!0,markerZoomAnimation:!0,transform3DLimit:8388608,zoomSnap:1,zoomDelta:1,trackResize:!0},initialize:function(t,e){e=c(this,e),this._handlers=[],this._layers={},this._zoomBoundLayers={},this._sizeChanged=!0,this._initContainer(t),this._initLayout(),this._onResize=a(this._onResize,this),this._initEvents(),e.maxBounds&&this.setMaxBounds(e.maxBounds),void 0!==e.zoom&&(this._zoom=this._limitZoom(e.zoom)),e.center&&void 0!==e.zoom&&this.setView(w(e.center),e.zoom,{reset:!0}),this.callInitHooks(),this._zoomAnimated=ce&&b.any3d&&!b.mobileOpera&&this.options.zoomAnimation,this._zoomAnimated&&(this._createAnimProxy(),S(this._proxy,de,this._catchTransitionEnd,this)),this._addLayers(this.options.layers)},setView:function(t,e,i){if((e=void 0===e?this._zoom:this._limitZoom(e),t=this._limitCenter(w(t),e,this.options.maxBounds),i=i||{},this._stop(),this._loaded&&!i.reset&&!0!==i)&&(void 0!==i.animate&&(i.zoom=l({animate:i.animate},i.zoom),i.pan=l({animate:i.animate,duration:i.duration},i.pan)),this._zoom!==e?this._tryAnimatedZoom&&this._tryAnimatedZoom(t,e,i.zoom):this._tryAnimatedPan(t,i.pan)))return clearTimeout(this._sizeTimer),this;return this._resetView(t,e,i.pan&&i.pan.noMoveStart),this},setZoom:function(t,e){return this._loaded?this.setView(this.getCenter(),t,{zoom:e}):(this._zoom=t,this)},zoomIn:function(t,e){return t=t||(b.any3d?this.options.zoomDelta:1),this.setZoom(this._zoom+t,e)},zoomOut:function(t,e){return t=t||(b.any3d?this.options.zoomDelta:1),this.setZoom(this._zoom-t,e)},setZoomAround:function(t,e,i){var n=this.getZoomScale(e),o=this.getSize().divideBy(2),t=(t instanceof p?t:this.latLngToContainerPoint(t)).subtract(o).multiplyBy(1-1/n),n=this.containerPointToLatLng(o.add(t));return this.setView(n,e,{zoom:i})},_getBoundsCenterZoom:function(t,e){e=e||{},t=t.getBounds?t.getBounds():g(t);var i=m(e.paddingTopLeft||e.padding||[0,0]),n=m(e.paddingBottomRight||e.padding||[0,0]),o=this.getBoundsZoom(t,!1,i.add(n));return(o="number"==typeof e.maxZoom?Math.min(e.maxZoom,o):o)===1/0?{center:t.getCenter(),zoom:o}:(e=n.subtract(i).divideBy(2),n=this.project(t.getSouthWest(),o),i=this.project(t.getNorthEast(),o),{center:this.unproject(n.add(i).divideBy(2).add(e),o),zoom:o})},fitBounds:function(t,e){if((t=g(t)).isValid())return t=this._getBoundsCenterZoom(t,e),this.setView(t.center,t.zoom,e);throw new Error("Bounds are not valid.")},fitWorld:function(t){return this.fitBounds([[-90,-180],[90,180]],t)},panTo:function(t,e){return this.setView(t,this._zoom,{pan:e})},panBy:function(t,e){var i;return e=e||{},(t=m(t).round()).x||t.y?(!0===e.animate||this.getSize().contains(t)?(this._panAnim||(this._panAnim=new Fe,this._panAnim.on({step:this._onPanTransitionStep,end:this._onPanTransitionEnd},this)),e.noMoveStart||this.fire("movestart"),!1!==e.animate?(M(this._mapPane,"leaflet-pan-anim"),i=this._getMapPanePos().subtract(t).round(),this._panAnim.run(this._mapPane,i,e.duration||.25,e.easeLinearity)):(this._rawPanBy(t),this.fire("move").fire("moveend"))):this._resetView(this.unproject(this.project(this.getCenter()).add(t)),this.getZoom()),this):this.fire("moveend")},flyTo:function(n,o,t){if(!1===(t=t||{}).animate||!b.any3d)return this.setView(n,o,t);this._stop();var s=this.project(this.getCenter()),r=this.project(n),e=this.getSize(),a=this._zoom,h=(n=w(n),o=void 0===o?a:o,Math.max(e.x,e.y)),i=h*this.getZoomScale(a,o),l=r.distanceTo(s)||1,u=1.42,c=u*u;function d(t){t=(i*i-h*h+(t?-1:1)*c*c*l*l)/(2*(t?i:h)*c*l),t=Math.sqrt(t*t+1)-t;return t<1e-9?-18:Math.log(t)}function _(t){return(Math.exp(t)-Math.exp(-t))/2}function p(t){return(Math.exp(t)+Math.exp(-t))/2}var m=d(0);function f(t){return h*(p(m)*(_(t=m+u*t)/p(t))-_(m))/c}var g=Date.now(),v=(d(1)-m)/u,y=t.duration?1e3*t.duration:1e3*v*.8;return this._moveStart(!0,t.noMoveStart),function t(){var e=(Date.now()-g)/y,i=(1-Math.pow(1-e,1.5))*v;e<=1?(this._flyToFrame=x(t,this),this._move(this.unproject(s.add(r.subtract(s).multiplyBy(f(i)/l)),a),this.getScaleZoom(h/(e=i,h*(p(m)/p(m+u*e))),a),{flyTo:!0})):this._move(n,o)._moveEnd(!0)}.call(this),this},flyToBounds:function(t,e){t=this._getBoundsCenterZoom(t,e);return this.flyTo(t.center,t.zoom,e)},setMaxBounds:function(t){return t=g(t),this.listens("moveend",this._panInsideMaxBounds)&&this.off("moveend",this._panInsideMaxBounds),t.isValid()?(this.options.maxBounds=t,this._loaded&&this._panInsideMaxBounds(),this.on("moveend",this._panInsideMaxBounds)):(this.options.maxBounds=null,this)},setMinZoom:function(t){var e=this.options.minZoom;return this.options.minZoom=t,this._loaded&&e!==t&&(this.fire("zoomlevelschange"),this.getZoom()<this.options.minZoom)?this.setZoom(t):this},setMaxZoom:function(t){var e=this.options.maxZoom;return this.options.maxZoom=t,this._loaded&&e!==t&&(this.fire("zoomlevelschange"),this.getZoom()>this.options.maxZoom)?this.setZoom(t):this},panInsideBounds:function(t,e){this._enforcingBounds=!0;var i=this.getCenter(),t=this._limitCenter(i,this._zoom,g(t));return i.equals(t)||this.panTo(t,e),this._enforcingBounds=!1,this},panInside:function(t,e){var i=m((e=e||{}).paddingTopLeft||e.padding||[0,0]),n=m(e.paddingBottomRight||e.padding||[0,0]),o=this.project(this.getCenter()),t=this.project(t),s=this.getPixelBounds(),i=_([s.min.add(i),s.max.subtract(n)]),s=i.getSize();return i.contains(t)||(this._enforcingBounds=!0,n=t.subtract(i.getCenter()),i=i.extend(t).getSize().subtract(s),o.x+=n.x<0?-i.x:i.x,o.y+=n.y<0?-i.y:i.y,this.panTo(this.unproject(o),e),this._enforcingBounds=!1),this},invalidateSize:function(t){if(!this._loaded)return this;t=l({animate:!1,pan:!0},!0===t?{animate:!0}:t);var e=this.getSize(),i=(this._sizeChanged=!0,this._lastCenter=null,this.getSize()),n=e.divideBy(2).round(),o=i.divideBy(2).round(),n=n.subtract(o);return n.x||n.y?(t.animate&&t.pan?this.panBy(n):(t.pan&&this._rawPanBy(n),this.fire("move"),t.debounceMoveend?(clearTimeout(this._sizeTimer),this._sizeTimer=setTimeout(a(this.fire,this,"moveend"),200)):this.fire("moveend")),this.fire("resize",{oldSize:e,newSize:i})):this},stop:function(){return this.setZoom(this._limitZoom(this._zoom)),this.options.zoomSnap||this.fire("viewreset"),this._stop()},locate:function(t){var e,i;return t=this._locateOptions=l({timeout:1e4,watch:!1},t),"geolocation"in navigator?(e=a(this._handleGeolocationResponse,this),i=a(this._handleGeolocationError,this),t.watch?this._locationWatchId=navigator.geolocation.watchPosition(e,i,t):navigator.geolocation.getCurrentPosition(e,i,t)):this._handleGeolocationError({code:0,message:"Geolocation not supported."}),this},stopLocate:function(){return navigator.geolocation&&navigator.geolocation.clearWatch&&navigator.geolocation.clearWatch(this._locationWatchId),this._locateOptions&&(this._locateOptions.setView=!1),this},_handleGeolocationError:function(t){var e;this._container._leaflet_id&&(e=t.code,t=t.message||(1===e?"permission denied":2===e?"position unavailable":"timeout"),this._locateOptions.setView&&!this._loaded&&this.fitWorld(),this.fire("locationerror",{code:e,message:"Geolocation error: "+t+"."}))},_handleGeolocationResponse:function(t){if(this._container._leaflet_id){var e,i,n=new v(t.coords.latitude,t.coords.longitude),o=n.toBounds(2*t.coords.accuracy),s=this._locateOptions,r=(s.setView&&(e=this.getBoundsZoom(o),this.setView(n,s.maxZoom?Math.min(e,s.maxZoom):e)),{latlng:n,bounds:o,timestamp:t.timestamp});for(i in t.coords)"number"==typeof t.coords[i]&&(r[i]=t.coords[i]);this.fire("locationfound",r)}},addHandler:function(t,e){return e&&(e=this[t]=new e(this),this._handlers.push(e),this.options[t]&&e.enable()),this},remove:function(){if(this._initEvents(!0),this.options.maxBounds&&this.off("moveend",this._panInsideMaxBounds),this._containerId!==this._container._leaflet_id)throw new Error("Map container is being reused by another instance");try{delete this._container._leaflet_id,delete this._containerId}catch(t){this._container._leaflet_id=void 0,this._containerId=void 0}for(var t in void 0!==this._locationWatchId&&this.stopLocate(),this._stop(),T(this._mapPane),this._clearControlPos&&this._clearControlPos(),this._resizeRequest&&(r(this._resizeRequest),this._resizeRequest=null),this._clearHandlers(),this._loaded&&this.fire("unload"),this._layers)this._layers[t].remove();for(t in this._panes)T(this._panes[t]);return this._layers=[],this._panes=[],delete this._mapPane,delete this._renderer,this},createPane:function(t,e){e=P("div","leaflet-pane"+(t?" leaflet-"+t.replace("Pane","")+"-pane":""),e||this._mapPane);return t&&(this._panes[t]=e),e},getCenter:function(){return this._checkIfLoaded(),this._lastCenter&&!this._moved()?this._lastCenter.clone():this.layerPointToLatLng(this._getCenterLayerPoint())},getZoom:function(){return this._zoom},getBounds:function(){var t=this.getPixelBounds();return new s(this.unproject(t.getBottomLeft()),this.unproject(t.getTopRight()))},getMinZoom:function(){return void 0===this.options.minZoom?this._layersMinZoom||0:this.options.minZoom},getMaxZoom:function(){return void 0===this.options.maxZoom?void 0===this._layersMaxZoom?1/0:this._layersMaxZoom:this.options.maxZoom},getBoundsZoom:function(t,e,i){t=g(t),i=m(i||[0,0]);var n=this.getZoom()||0,o=this.getMinZoom(),s=this.getMaxZoom(),r=t.getNorthWest(),t=t.getSouthEast(),i=this.getSize().subtract(i),t=_(this.project(t,n),this.project(r,n)).getSize(),r=b.any3d?this.options.zoomSnap:1,a=i.x/t.x,i=i.y/t.y,t=e?Math.max(a,i):Math.min(a,i),n=this.getScaleZoom(t,n);return r&&(n=Math.round(n/(r/100))*(r/100),n=e?Math.ceil(n/r)*r:Math.floor(n/r)*r),Math.max(o,Math.min(s,n))},getSize:function(){return this._size&&!this._sizeChanged||(this._size=new p(this._container.clientWidth||0,this._container.clientHeight||0),this._sizeChanged=!1),this._size.clone()},getPixelBounds:function(t,e){t=this._getTopLeftPoint(t,e);return new f(t,t.add(this.getSize()))},getPixelOrigin:function(){return this._checkIfLoaded(),this._pixelOrigin},getPixelWorldBounds:function(t){return this.options.crs.getProjectedBounds(void 0===t?this.getZoom():t)},getPane:function(t){return"string"==typeof t?this._panes[t]:t},getPanes:function(){return this._panes},getContainer:function(){return this._container},getZoomScale:function(t,e){var i=this.options.crs;return e=void 0===e?this._zoom:e,i.scale(t)/i.scale(e)},getScaleZoom:function(t,e){var i=this.options.crs,t=(e=void 0===e?this._zoom:e,i.zoom(t*i.scale(e)));return isNaN(t)?1/0:t},project:function(t,e){return e=void 0===e?this._zoom:e,this.options.crs.latLngToPoint(w(t),e)},unproject:function(t,e){return e=void 0===e?this._zoom:e,this.options.crs.pointToLatLng(m(t),e)},layerPointToLatLng:function(t){t=m(t).add(this.getPixelOrigin());return this.unproject(t)},latLngToLayerPoint:function(t){return this.project(w(t))._round()._subtract(this.getPixelOrigin())},wrapLatLng:function(t){return this.options.crs.wrapLatLng(w(t))},wrapLatLngBounds:function(t){return this.options.crs.wrapLatLngBounds(g(t))},distance:function(t,e){return this.options.crs.distance(w(t),w(e))},containerPointToLayerPoint:function(t){return m(t).subtract(this._getMapPanePos())},layerPointToContainerPoint:function(t){return m(t).add(this._getMapPanePos())},containerPointToLatLng:function(t){t=this.containerPointToLayerPoint(m(t));return this.layerPointToLatLng(t)},latLngToContainerPoint:function(t){return this.layerPointToContainerPoint(this.latLngToLayerPoint(w(t)))},mouseEventToContainerPoint:function(t){return De(t,this._container)},mouseEventToLayerPoint:function(t){return this.containerPointToLayerPoint(this.mouseEventToContainerPoint(t))},mouseEventToLatLng:function(t){return this.layerPointToLatLng(this.mouseEventToLayerPoint(t))},_initContainer:function(t){t=this._container=_e(t);if(!t)throw new Error("Map container not found.");if(t._leaflet_id)throw new Error("Map container is already initialized.");S(t,"scroll",this._onScroll,this),this._containerId=h(t)},_initLayout:function(){var t=this._container,e=(this._fadeAnimated=this.options.fadeAnimation&&b.any3d,M(t,"leaflet-container"+(b.touch?" leaflet-touch":"")+(b.retina?" leaflet-retina":"")+(b.ielt9?" leaflet-oldie":"")+(b.safari?" leaflet-safari":"")+(this._fadeAnimated?" leaflet-fade-anim":"")),pe(t,"position"));"absolute"!==e&&"relative"!==e&&"fixed"!==e&&"sticky"!==e&&(t.style.position="relative"),this._initPanes(),this._initControlPos&&this._initControlPos()},_initPanes:function(){var t=this._panes={};this._paneRenderers={},this._mapPane=this.createPane("mapPane",this._container),Z(this._mapPane,new p(0,0)),this.createPane("tilePane"),this.createPane("overlayPane"),this.createPane("shadowPane"),this.createPane("markerPane"),this.createPane("tooltipPane"),this.createPane("popupPane"),this.options.markerZoomAnimation||(M(t.markerPane,"leaflet-zoom-hide"),M(t.shadowPane,"leaflet-zoom-hide"))},_resetView:function(t,e,i){Z(this._mapPane,new p(0,0));var n=!this._loaded,o=(this._loaded=!0,e=this._limitZoom(e),this.fire("viewprereset"),this._zoom!==e);this._moveStart(o,i)._move(t,e)._moveEnd(o),this.fire("viewreset"),n&&this.fire("load")},_moveStart:function(t,e){return t&&this.fire("zoomstart"),e||this.fire("movestart"),this},_move:function(t,e,i,n){void 0===e&&(e=this._zoom);var o=this._zoom!==e;return this._zoom=e,this._lastCenter=t,this._pixelOrigin=this._getNewPixelOrigin(t),n?i&&i.pinch&&this.fire("zoom",i):((o||i&&i.pinch)&&this.fire("zoom",i),this.fire("move",i)),this},_moveEnd:function(t){return t&&this.fire("zoomend"),this.fire("moveend")},_stop:function(){return r(this._flyToFrame),this._panAnim&&this._panAnim.stop(),this},_rawPanBy:function(t){Z(this._mapPane,this._getMapPanePos().subtract(t))},_getZoomSpan:function(){return this.getMaxZoom()-this.getMinZoom()},_panInsideMaxBounds:function(){this._enforcingBounds||this.panInsideBounds(this.options.maxBounds)},_checkIfLoaded:function(){if(!this._loaded)throw new Error("Set map center and zoom first.")},_initEvents:function(t){this._targets={};var e=t?k:S;e((this._targets[h(this._container)]=this)._container,"click dblclick mousedown mouseup mouseover mouseout mousemove contextmenu keypress keydown keyup",this._handleDOMEvent,this),this.options.trackResize&&e(window,"resize",this._onResize,this),b.any3d&&this.options.transform3DLimit&&(t?this.off:this.on).call(this,"moveend",this._onMoveEnd)},_onResize:function(){r(this._resizeRequest),this._resizeRequest=x(function(){this.invalidateSize({debounceMoveend:!0})},this)},_onScroll:function(){this._container.scrollTop=0,this._container.scrollLeft=0},_onMoveEnd:function(){var t=this._getMapPanePos();Math.max(Math.abs(t.x),Math.abs(t.y))>=this.options.transform3DLimit&&this._resetView(this.getCenter(),this.getZoom())},_findEventTargets:function(t,e){for(var i,n=[],o="mouseout"===e||"mouseover"===e,s=t.target||t.srcElement,r=!1;s;){if((i=this._targets[h(s)])&&("click"===e||"preclick"===e)&&this._draggableMoved(i)){r=!0;break}if(i&&i.listens(e,!0)){if(o&&!We(s,t))break;if(n.push(i),o)break}if(s===this._container)break;s=s.parentNode}return n=n.length||r||o||!this.listens(e,!0)?n:[this]},_isClickDisabled:function(t){for(;t&&t!==this._container;){if(t._leaflet_disable_click)return!0;t=t.parentNode}},_handleDOMEvent:function(t){var e,i=t.target||t.srcElement;!this._loaded||i._leaflet_disable_events||"click"===t.type&&this._isClickDisabled(i)||("mousedown"===(e=t.type)&&Me(i),this._fireDOMEvent(t,e))},_mouseEvents:["click","dblclick","mouseover","mouseout","contextmenu"],_fireDOMEvent:function(t,e,i){"click"===t.type&&((a=l({},t)).type="preclick",this._fireDOMEvent(a,a.type,i));var n=this._findEventTargets(t,e);if(i){for(var o=[],s=0;s<i.length;s++)i[s].listens(e,!0)&&o.push(i[s]);n=o.concat(n)}if(n.length){"contextmenu"===e&&O(t);var r,a=n[0],h={originalEvent:t};for("keypress"!==t.type&&"keydown"!==t.type&&"keyup"!==t.type&&(r=a.getLatLng&&(!a._radius||a._radius<=10),h.containerPoint=r?this.latLngToContainerPoint(a.getLatLng()):this.mouseEventToContainerPoint(t),h.layerPoint=this.containerPointToLayerPoint(h.containerPoint),h.latlng=r?a.getLatLng():this.layerPointToLatLng(h.layerPoint)),s=0;s<n.length;s++)if(n[s].fire(e,h,!0),h.originalEvent._stopped||!1===n[s].options.bubblingMouseEvents&&-1!==G(this._mouseEvents,e))return}},_draggableMoved:function(t){return(t=t.dragging&&t.dragging.enabled()?t:this).dragging&&t.dragging.moved()||this.boxZoom&&this.boxZoom.moved()},_clearHandlers:function(){for(var t=0,e=this._handlers.length;t<e;t++)this._handlers[t].disable()},whenReady:function(t,e){return this._loaded?t.call(e||this,{target:this}):this.on("load",t,e),this},_getMapPanePos:function(){return Pe(this._mapPane)||new p(0,0)},_moved:function(){var t=this._getMapPanePos();return t&&!t.equals([0,0])},_getTopLeftPoint:function(t,e){return(t&&void 0!==e?this._getNewPixelOrigin(t,e):this.getPixelOrigin()).subtract(this._getMapPanePos())},_getNewPixelOrigin:function(t,e){var i=this.getSize()._divideBy(2);return this.project(t,e)._subtract(i)._add(this._getMapPanePos())._round()},_latLngToNewLayerPoint:function(t,e,i){i=this._getNewPixelOrigin(i,e);return this.project(t,e)._subtract(i)},_latLngBoundsToNewLayerBounds:function(t,e,i){i=this._getNewPixelOrigin(i,e);return _([this.project(t.getSouthWest(),e)._subtract(i),this.project(t.getNorthWest(),e)._subtract(i),this.project(t.getSouthEast(),e)._subtract(i),this.project(t.getNorthEast(),e)._subtract(i)])},_getCenterLayerPoint:function(){return this.containerPointToLayerPoint(this.getSize()._divideBy(2))},_getCenterOffset:function(t){return this.latLngToLayerPoint(t).subtract(this._getCenterLayerPoint())},_limitCenter:function(t,e,i){var n,o;return!i||(n=this.project(t,e),o=this.getSize().divideBy(2),o=new f(n.subtract(o),n.add(o)),o=this._getBoundsOffset(o,i,e),Math.abs(o.x)<=1&&Math.abs(o.y)<=1)?t:this.unproject(n.add(o),e)},_limitOffset:function(t,e){var i;return e?(i=new f((i=this.getPixelBounds()).min.add(t),i.max.add(t)),t.add(this._getBoundsOffset(i,e))):t},_getBoundsOffset:function(t,e,i){e=_(this.project(e.getNorthEast(),i),this.project(e.getSouthWest(),i)),i=e.min.subtract(t.min),e=e.max.subtract(t.max);return new p(this._rebound(i.x,-e.x),this._rebound(i.y,-e.y))},_rebound:function(t,e){return 0<t+e?Math.round(t-e)/2:Math.max(0,Math.ceil(t))-Math.max(0,Math.floor(e))},_limitZoom:function(t){var e=this.getMinZoom(),i=this.getMaxZoom(),n=b.any3d?this.options.zoomSnap:1;return n&&(t=Math.round(t/n)*n),Math.max(e,Math.min(i,t))},_onPanTransitionStep:function(){this.fire("move")},_onPanTransitionEnd:function(){z(this._mapPane,"leaflet-pan-anim"),this.fire("moveend")},_tryAnimatedPan:function(t,e){t=this._getCenterOffset(t)._trunc();return!(!0!==(e&&e.animate)&&!this.getSize().contains(t))&&(this.panBy(t,e),!0)},_createAnimProxy:function(){var t=this._proxy=P("div","leaflet-proxy leaflet-zoom-animated");this._panes.mapPane.appendChild(t),this.on("zoomanim",function(t){var e=ue,i=this._proxy.style[e];be(this._proxy,this.project(t.center,t.zoom),this.getZoomScale(t.zoom,1)),i===this._proxy.style[e]&&this._animatingZoom&&this._onZoomTransitionEnd()},this),this.on("load moveend",this._animMoveEnd,this),this._on("unload",this._destroyAnimProxy,this)},_destroyAnimProxy:function(){T(this._proxy),this.off("load moveend",this._animMoveEnd,this),delete this._proxy},_animMoveEnd:function(){var t=this.getCenter(),e=this.getZoom();be(this._proxy,this.project(t,e),this.getZoomScale(e,1))},_catchTransitionEnd:function(t){this._animatingZoom&&0<=t.propertyName.indexOf("transform")&&this._onZoomTransitionEnd()},_nothingToAnimate:function(){return!this._container.getElementsByClassName("leaflet-zoom-animated").length},_tryAnimatedZoom:function(t,e,i){if(!this._animatingZoom){if(i=i||{},!this._zoomAnimated||!1===i.animate||this._nothingToAnimate()||Math.abs(e-this._zoom)>this.options.zoomAnimationThreshold)return!1;var n=this.getZoomScale(e),n=this._getCenterOffset(t)._divideBy(1-1/n);if(!0!==i.animate&&!this.getSize().contains(n))return!1;x(function(){this._moveStart(!0,i.noMoveStart||!1)._animateZoom(t,e,!0)},this)}return!0},_animateZoom:function(t,e,i,n){this._mapPane&&(i&&(this._animatingZoom=!0,this._animateToCenter=t,this._animateToZoom=e,M(this._mapPane,"leaflet-zoom-anim")),this.fire("zoomanim",{center:t,zoom:e,noUpdate:n}),this._tempFireZoomEvent||(this._tempFireZoomEvent=this._zoom!==this._animateToZoom),this._move(this._animateToCenter,this._animateToZoom,void 0,!0),setTimeout(a(this._onZoomTransitionEnd,this),250))},_onZoomTransitionEnd:function(){this._animatingZoom&&(this._mapPane&&z(this._mapPane,"leaflet-zoom-anim"),this._animatingZoom=!1,this._move(this._animateToCenter,this._animateToZoom,void 0,!0),this._tempFireZoomEvent&&this.fire("zoom"),delete this._tempFireZoomEvent,this.fire("move"),this._moveEnd(!0))}});function Ue(t){return new B(t)}var B=et.extend({options:{position:"topright"},initialize:function(t){c(this,t)},getPosition:function(){return this.options.position},setPosition:function(t){var e=this._map;return e&&e.removeControl(this),this.options.position=t,e&&e.addControl(this),this},getContainer:function(){return this._container},addTo:function(t){this.remove(),this._map=t;var e=this._container=this.onAdd(t),i=this.getPosition(),t=t._controlCorners[i];return M(e,"leaflet-control"),-1!==i.indexOf("bottom")?t.insertBefore(e,t.firstChild):t.appendChild(e),this._map.on("unload",this.remove,this),this},remove:function(){return this._map&&(T(this._container),this.onRemove&&this.onRemove(this._map),this._map.off("unload",this.remove,this),this._map=null),this},_refocusOnMap:function(t){this._map&&t&&0<t.screenX&&0<t.screenY&&this._map.getContainer().focus()}}),Ve=(A.include({addControl:function(t){return t.addTo(this),this},removeControl:function(t){return t.remove(),this},_initControlPos:function(){var i=this._controlCorners={},n="leaflet-",o=this._controlContainer=P("div",n+"control-container",this._container);function t(t,e){i[t+e]=P("div",n+t+" "+n+e,o)}t("top","left"),t("top","right"),t("bottom","left"),t("bottom","right")},_clearControlPos:function(){for(var t in this._controlCorners)T(this._controlCorners[t]);T(this._controlContainer),delete this._controlCorners,delete this._controlContainer}}),B.extend({options:{collapsed:!0,position:"topright",autoZIndex:!0,hideSingleBase:!1,sortLayers:!1,sortFunction:function(t,e,i,n){return i<n?-1:n<i?1:0}},initialize:function(t,e,i){for(var n in c(this,i),this._layerControlInputs=[],this._layers=[],this._lastZIndex=0,this._handlingClick=!1,this._preventClick=!1,t)this._addLayer(t[n],n);for(n in e)this._addLayer(e[n],n,!0)},onAdd:function(t){this._initLayout(),this._update(),(this._map=t).on("zoomend",this._checkDisabledLayers,this);for(var e=0;e<this._layers.length;e++)this._layers[e].layer.on("add remove",this._onLayerChange,this);return this._container},addTo:function(t){return B.prototype.addTo.call(this,t),this._expandIfNotCollapsed()},onRemove:function(){this._map.off("zoomend",this._checkDisabledLayers,this);for(var t=0;t<this._layers.length;t++)this._layers[t].layer.off("add remove",this._onLayerChange,this)},addBaseLayer:function(t,e){return this._addLayer(t,e),this._map?this._update():this},addOverlay:function(t,e){return this._addLayer(t,e,!0),this._map?this._update():this},removeLayer:function(t){t.off("add remove",this._onLayerChange,this);t=this._getLayer(h(t));return t&&this._layers.splice(this._layers.indexOf(t),1),this._map?this._update():this},expand:function(){M(this._container,"leaflet-control-layers-expanded"),this._section.style.height=null;var t=this._map.getSize().y-(this._container.offsetTop+50);return t<this._section.clientHeight?(M(this._section,"leaflet-control-layers-scrollbar"),this._section.style.height=t+"px"):z(this._section,"leaflet-control-layers-scrollbar"),this._checkDisabledLayers(),this},collapse:function(){return z(this._container,"leaflet-control-layers-expanded"),this},_initLayout:function(){var t="leaflet-control-layers",e=this._container=P("div",t),i=this.options.collapsed,n=(e.setAttribute("aria-haspopup",!0),Ie(e),Be(e),this._section=P("section",t+"-list")),o=(i&&(this._map.on("click",this.collapse,this),S(e,{mouseenter:this._expandSafely,mouseleave:this.collapse},this)),this._layersLink=P("a",t+"-toggle",e));o.href="#",o.title="Layers",o.setAttribute("role","button"),S(o,{keydown:function(t){13===t.keyCode&&this._expandSafely()},click:function(t){O(t),this._expandSafely()}},this),i||this.expand(),this._baseLayersList=P("div",t+"-base",n),this._separator=P("div",t+"-separator",n),this._overlaysList=P("div",t+"-overlays",n),e.appendChild(n)},_getLayer:function(t){for(var e=0;e<this._layers.length;e++)if(this._layers[e]&&h(this._layers[e].layer)===t)return this._layers[e]},_addLayer:function(t,e,i){this._map&&t.on("add remove",this._onLayerChange,this),this._layers.push({layer:t,name:e,overlay:i}),this.options.sortLayers&&this._layers.sort(a(function(t,e){return this.options.sortFunction(t.layer,e.layer,t.name,e.name)},this)),this.options.autoZIndex&&t.setZIndex&&(this._lastZIndex++,t.setZIndex(this._lastZIndex)),this._expandIfNotCollapsed()},_update:function(){if(this._container){me(this._baseLayersList),me(this._overlaysList),this._layerControlInputs=[];for(var t,e,i,n=0,o=0;o<this._layers.length;o++)i=this._layers[o],this._addItem(i),e=e||i.overlay,t=t||!i.overlay,n+=i.overlay?0:1;this.options.hideSingleBase&&(this._baseLayersList.style.display=(t=t&&1<n)?"":"none"),this._separator.style.display=e&&t?"":"none"}return this},_onLayerChange:function(t){this._handlingClick||this._update();var e=this._getLayer(h(t.target)),t=e.overlay?"add"===t.type?"overlayadd":"overlayremove":"add"===t.type?"baselayerchange":null;t&&this._map.fire(t,e)},_createRadioElement:function(t,e){t='<input type="radio" class="leaflet-control-layers-selector" name="'+t+'"'+(e?' checked="checked"':"")+"/>",e=document.createElement("div");return e.innerHTML=t,e.firstChild},_addItem:function(t){var e,i=document.createElement("label"),n=this._map.hasLayer(t.layer),n=(t.overlay?((e=document.createElement("input")).type="checkbox",e.className="leaflet-control-layers-selector",e.defaultChecked=n):e=this._createRadioElement("leaflet-base-layers_"+h(this),n),this._layerControlInputs.push(e),e.layerId=h(t.layer),S(e,"click",this._onInputClick,this),document.createElement("span")),o=(n.innerHTML=" "+t.name,document.createElement("span"));return i.appendChild(o),o.appendChild(e),o.appendChild(n),(t.overlay?this._overlaysList:this._baseLayersList).appendChild(i),this._checkDisabledLayers(),i},_onInputClick:function(){if(!this._preventClick){var t,e,i=this._layerControlInputs,n=[],o=[];this._handlingClick=!0;for(var s=i.length-1;0<=s;s--)t=i[s],e=this._getLayer(t.layerId).layer,t.checked?n.push(e):t.checked||o.push(e);for(s=0;s<o.length;s++)this._map.hasLayer(o[s])&&this._map.removeLayer(o[s]);for(s=0;s<n.length;s++)this._map.hasLayer(n[s])||this._map.addLayer(n[s]);this._handlingClick=!1,this._refocusOnMap()}},_checkDisabledLayers:function(){for(var t,e,i=this._layerControlInputs,n=this._map.getZoom(),o=i.length-1;0<=o;o--)t=i[o],e=this._getLayer(t.layerId).layer,t.disabled=void 0!==e.options.minZoom&&n<e.options.minZoom||void 0!==e.options.maxZoom&&n>e.options.maxZoom},_expandIfNotCollapsed:function(){return this._map&&!this.options.collapsed&&this.expand(),this},_expandSafely:function(){var t=this._section,e=(this._preventClick=!0,S(t,"click",O),this.expand(),this);setTimeout(function(){k(t,"click",O),e._preventClick=!1})}})),qe=B.extend({options:{position:"topleft",zoomInText:'<span aria-hidden="true">+</span>',zoomInTitle:"Zoom in",zoomOutText:'<span aria-hidden="true">&#x2212;</span>',zoomOutTitle:"Zoom out"},onAdd:function(t){var e="leaflet-control-zoom",i=P("div",e+" leaflet-bar"),n=this.options;return this._zoomInButton=this._createButton(n.zoomInText,n.zoomInTitle,e+"-in",i,this._zoomIn),this._zoomOutButton=this._createButton(n.zoomOutText,n.zoomOutTitle,e+"-out",i,this._zoomOut),this._updateDisabled(),t.on("zoomend zoomlevelschange",this._updateDisabled,this),i},onRemove:function(t){t.off("zoomend zoomlevelschange",this._updateDisabled,this)},disable:function(){return this._disabled=!0,this._updateDisabled(),this},enable:function(){return this._disabled=!1,this._updateDisabled(),this},_zoomIn:function(t){!this._disabled&&this._map._zoom<this._map.getMaxZoom()&&this._map.zoomIn(this._map.options.zoomDelta*(t.shiftKey?3:1))},_zoomOut:function(t){!this._disabled&&this._map._zoom>this._map.getMinZoom()&&this._map.zoomOut(this._map.options.zoomDelta*(t.shiftKey?3:1))},_createButton:function(t,e,i,n,o){i=P("a",i,n);return i.innerHTML=t,i.href="#",i.title=e,i.setAttribute("role","button"),i.setAttribute("aria-label",e),Ie(i),S(i,"click",Re),S(i,"click",o,this),S(i,"click",this._refocusOnMap,this),i},_updateDisabled:function(){var t=this._map,e="leaflet-disabled";z(this._zoomInButton,e),z(this._zoomOutButton,e),this._zoomInButton.setAttribute("aria-disabled","false"),this._zoomOutButton.setAttribute("aria-disabled","false"),!this._disabled&&t._zoom!==t.getMinZoom()||(M(this._zoomOutButton,e),this._zoomOutButton.setAttribute("aria-disabled","true")),!this._disabled&&t._zoom!==t.getMaxZoom()||(M(this._zoomInButton,e),this._zoomInButton.setAttribute("aria-disabled","true"))}}),Ge=(A.mergeOptions({zoomControl:!0}),A.addInitHook(function(){this.options.zoomControl&&(this.zoomControl=new qe,this.addControl(this.zoomControl))}),B.extend({options:{position:"bottomleft",maxWidth:100,metric:!0,imperial:!0},onAdd:function(t){var e="leaflet-control-scale",i=P("div",e),n=this.options;return this._addScales(n,e+"-line",i),t.on(n.updateWhenIdle?"moveend":"move",this._update,this),t.whenReady(this._update,this),i},onRemove:function(t){t.off(this.options.updateWhenIdle?"moveend":"move",this._update,this)},_addScales:function(t,e,i){t.metric&&(this._mScale=P("div",e,i)),t.imperial&&(this._iScale=P("div",e,i))},_update:function(){var t=this._map,e=t.getSize().y/2,t=t.distance(t.containerPointToLatLng([0,e]),t.containerPointToLatLng([this.options.maxWidth,e]));this._updateScales(t)},_updateScales:function(t){this.options.metric&&t&&this._updateMetric(t),this.options.imperial&&t&&this._updateImperial(t)},_updateMetric:function(t){var e=this._getRoundNum(t);this._updateScale(this._mScale,e<1e3?e+" m":e/1e3+" km",e/t)},_updateImperial:function(t){var e,i,t=3.2808399*t;5280<t?(i=this._getRoundNum(e=t/5280),this._updateScale(this._iScale,i+" mi",i/e)):(i=this._getRoundNum(t),this._updateScale(this._iScale,i+" ft",i/t))},_updateScale:function(t,e,i){t.style.width=Math.round(this.options.maxWidth*i)+"px",t.innerHTML=e},_getRoundNum:function(t){var e=Math.pow(10,(Math.floor(t)+"").length-1),t=t/e;return e*(t=10<=t?10:5<=t?5:3<=t?3:2<=t?2:1)}})),Ke=B.extend({options:{position:"bottomright",prefix:'<a href="https://leafletjs.com" title="A JavaScript library for interactive maps">'+(b.inlineSvg?'<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 12 8" class="leaflet-attribution-flag"><path fill="#4C7BE1" d="M0 0h12v4H0z"/><path fill="#FFD500" d="M0 4h12v3H0z"/><path fill="#E0BC00" d="M0 7h12v1H0z"/></svg> ':"")+"Leaflet</a>"},initialize:function(t){c(this,t),this._attributions={}},onAdd:function(t){for(var e in(t.attributionControl=this)._container=P("div","leaflet-control-attribution"),Ie(this._container),t._layers)t._layers[e].getAttribution&&this.addAttribution(t._layers[e].getAttribution());return this._update(),t.on("layeradd",this._addAttribution,this),this._container},onRemove:function(t){t.off("layeradd",this._addAttribution,this)},_addAttribution:function(t){t.layer.getAttribution&&(this.addAttribution(t.layer.getAttribution()),t.layer.once("remove",function(){this.removeAttribution(t.layer.getAttribution())},this))},setPrefix:function(t){return this.options.prefix=t,this._update(),this},addAttribution:function(t){return t&&(this._attributions[t]||(this._attributions[t]=0),this._attributions[t]++,this._update()),this},removeAttribution:function(t){return t&&this._attributions[t]&&(this._attributions[t]--,this._update()),this},_update:function(){if(this._map){var t,e=[];for(t in this._attributions)this._attributions[t]&&e.push(t);var i=[];this.options.prefix&&i.push(this.options.prefix),e.length&&i.push(e.join(", ")),this._container.innerHTML=i.join(' <span aria-hidden="true">|</span> ')}}}),n=(A.mergeOptions({attributionControl:!0}),A.addInitHook(function(){this.options.attributionControl&&(new Ke).addTo(this)}),B.Layers=Ve,B.Zoom=qe,B.Scale=Ge,B.Attribution=Ke,Ue.layers=function(t,e,i){return new Ve(t,e,i)},Ue.zoom=function(t){return new qe(t)},Ue.scale=function(t){return new Ge(t)},Ue.attribution=function(t){return new Ke(t)},et.extend({initialize:function(t){this._map=t},enable:function(){return this._enabled||(this._enabled=!0,this.addHooks()),this},disable:function(){return this._enabled&&(this._enabled=!1,this.removeHooks()),this},enabled:function(){return!!this._enabled}})),ft=(n.addTo=function(t,e){return t.addHandler(e,this),this},{Events:e}),Ye=b.touch?"touchstart mousedown":"mousedown",Xe=it.extend({options:{clickTolerance:3},initialize:function(t,e,i,n){c(this,n),this._element=t,this._dragStartTarget=e||t,this._preventOutline=i},enable:function(){this._enabled||(S(this._dragStartTarget,Ye,this._onDown,this),this._enabled=!0)},disable:function(){this._enabled&&(Xe._dragging===this&&this.finishDrag(!0),k(this._dragStartTarget,Ye,this._onDown,this),this._enabled=!1,this._moved=!1)},_onDown:function(t){var e,i;this._enabled&&(this._moved=!1,ve(this._element,"leaflet-zoom-anim")||(t.touches&&1!==t.touches.length?Xe._dragging===this&&this.finishDrag():Xe._dragging||t.shiftKey||1!==t.which&&1!==t.button&&!t.touches||((Xe._dragging=this)._preventOutline&&Me(this._element),Le(),re(),this._moving||(this.fire("down"),i=t.touches?t.touches[0]:t,e=Ce(this._element),this._startPoint=new p(i.clientX,i.clientY),this._startPos=Pe(this._element),this._parentScale=Ze(e),i="mousedown"===t.type,S(document,i?"mousemove":"touchmove",this._onMove,this),S(document,i?"mouseup":"touchend touchcancel",this._onUp,this)))))},_onMove:function(t){var e;this._enabled&&(t.touches&&1<t.touches.length?this._moved=!0:!(e=new p((e=t.touches&&1===t.touches.length?t.touches[0]:t).clientX,e.clientY)._subtract(this._startPoint)).x&&!e.y||Math.abs(e.x)+Math.abs(e.y)<this.options.clickTolerance||(e.x/=this._parentScale.x,e.y/=this._parentScale.y,O(t),this._moved||(this.fire("dragstart"),this._moved=!0,M(document.body,"leaflet-dragging"),this._lastTarget=t.target||t.srcElement,window.SVGElementInstance&&this._lastTarget instanceof window.SVGElementInstance&&(this._lastTarget=this._lastTarget.correspondingUseElement),M(this._lastTarget,"leaflet-drag-target")),this._newPos=this._startPos.add(e),this._moving=!0,this._lastEvent=t,this._updatePosition()))},_updatePosition:function(){var t={originalEvent:this._lastEvent};this.fire("predrag",t),Z(this._element,this._newPos),this.fire("drag",t)},_onUp:function(){this._enabled&&this.finishDrag()},finishDrag:function(t){z(document.body,"leaflet-dragging"),this._lastTarget&&(z(this._lastTarget,"leaflet-drag-target"),this._lastTarget=null),k(document,"mousemove touchmove",this._onMove,this),k(document,"mouseup touchend touchcancel",this._onUp,this),Te(),ae();var e=this._moved&&this._moving;this._moving=!1,Xe._dragging=!1,e&&this.fire("dragend",{noInertia:t,distance:this._newPos.distanceTo(this._startPos)})}});function Je(t,e,i){for(var n,o,s,r,a,h,l,u=[1,4,2,8],c=0,d=t.length;c<d;c++)t[c]._code=si(t[c],e);for(s=0;s<4;s++){for(h=u[s],n=[],c=0,o=(d=t.length)-1;c<d;o=c++)r=t[c],a=t[o],r._code&h?a._code&h||((l=oi(a,r,h,e,i))._code=si(l,e),n.push(l)):(a._code&h&&((l=oi(a,r,h,e,i))._code=si(l,e),n.push(l)),n.push(r));t=n}return t}function $e(t,e){var i,n,o,s,r,a,h;if(!t||0===t.length)throw new Error("latlngs not passed");I(t)||(console.warn("latlngs are not flat! Only the first ring will be used"),t=t[0]);for(var l=w([0,0]),u=g(t),c=(u.getNorthWest().distanceTo(u.getSouthWest())*u.getNorthEast().distanceTo(u.getNorthWest())<1700&&(l=Qe(t)),t.length),d=[],_=0;_<c;_++){var p=w(t[_]);d.push(e.project(w([p.lat-l.lat,p.lng-l.lng])))}for(_=r=a=h=0,i=c-1;_<c;i=_++)n=d[_],o=d[i],s=n.y*o.x-o.y*n.x,a+=(n.x+o.x)*s,h+=(n.y+o.y)*s,r+=3*s;u=0===r?d[0]:[a/r,h/r],u=e.unproject(m(u));return w([u.lat+l.lat,u.lng+l.lng])}function Qe(t){for(var e=0,i=0,n=0,o=0;o<t.length;o++){var s=w(t[o]);e+=s.lat,i+=s.lng,n++}return w([e/n,i/n])}var ti,gt={__proto__:null,clipPolygon:Je,polygonCenter:$e,centroid:Qe};function ei(t,e){if(e&&t.length){var i=t=function(t,e){for(var i=[t[0]],n=1,o=0,s=t.length;n<s;n++)(function(t,e){var i=e.x-t.x,e=e.y-t.y;return i*i+e*e})(t[n],t[o])>e&&(i.push(t[n]),o=n);o<s-1&&i.push(t[s-1]);return i}(t,e=e*e),n=i.length,o=new(typeof Uint8Array!=void 0+""?Uint8Array:Array)(n);o[0]=o[n-1]=1,function t(e,i,n,o,s){var r,a,h,l=0;for(a=o+1;a<=s-1;a++)h=ri(e[a],e[o],e[s],!0),l<h&&(r=a,l=h);n<l&&(i[r]=1,t(e,i,n,o,r),t(e,i,n,r,s))}(i,o,e,0,n-1);var s,r=[];for(s=0;s<n;s++)o[s]&&r.push(i[s]);return r}return t.slice()}function ii(t,e,i){return Math.sqrt(ri(t,e,i,!0))}function ni(t,e,i,n,o){var s,r,a,h=n?ti:si(t,i),l=si(e,i);for(ti=l;;){if(!(h|l))return[t,e];if(h&l)return!1;a=si(r=oi(t,e,s=h||l,i,o),i),s===h?(t=r,h=a):(e=r,l=a)}}function oi(t,e,i,n,o){var s,r,a=e.x-t.x,e=e.y-t.y,h=n.min,n=n.max;return 8&i?(s=t.x+a*(n.y-t.y)/e,r=n.y):4&i?(s=t.x+a*(h.y-t.y)/e,r=h.y):2&i?(s=n.x,r=t.y+e*(n.x-t.x)/a):1&i&&(s=h.x,r=t.y+e*(h.x-t.x)/a),new p(s,r,o)}function si(t,e){var i=0;return t.x<e.min.x?i|=1:t.x>e.max.x&&(i|=2),t.y<e.min.y?i|=4:t.y>e.max.y&&(i|=8),i}function ri(t,e,i,n){var o=e.x,e=e.y,s=i.x-o,r=i.y-e,a=s*s+r*r;return 0<a&&(1<(a=((t.x-o)*s+(t.y-e)*r)/a)?(o=i.x,e=i.y):0<a&&(o+=s*a,e+=r*a)),s=t.x-o,r=t.y-e,n?s*s+r*r:new p(o,e)}function I(t){return!d(t[0])||"object"!=typeof t[0][0]&&void 0!==t[0][0]}function ai(t){return console.warn("Deprecated use of _flat, please use L.LineUtil.isFlat instead."),I(t)}function hi(t,e){var i,n,o,s,r,a;if(!t||0===t.length)throw new Error("latlngs not passed");I(t)||(console.warn("latlngs are not flat! Only the first ring will be used"),t=t[0]);for(var h=w([0,0]),l=g(t),u=(l.getNorthWest().distanceTo(l.getSouthWest())*l.getNorthEast().distanceTo(l.getNorthWest())<1700&&(h=Qe(t)),t.length),c=[],d=0;d<u;d++){var _=w(t[d]);c.push(e.project(w([_.lat-h.lat,_.lng-h.lng])))}for(i=d=0;d<u-1;d++)i+=c[d].distanceTo(c[d+1])/2;if(0===i)a=c[0];else for(n=d=0;d<u-1;d++)if(o=c[d],s=c[d+1],i<(n+=r=o.distanceTo(s))){a=[s.x-(r=(n-i)/r)*(s.x-o.x),s.y-r*(s.y-o.y)];break}l=e.unproject(m(a));return w([l.lat+h.lat,l.lng+h.lng])}var vt={__proto__:null,simplify:ei,pointToSegmentDistance:ii,closestPointOnSegment:function(t,e,i){return ri(t,e,i)},clipSegment:ni,_getEdgeIntersection:oi,_getBitCode:si,_sqClosestPointOnSegment:ri,isFlat:I,_flat:ai,polylineCenter:hi},yt={project:function(t){return new p(t.lng,t.lat)},unproject:function(t){return new v(t.y,t.x)},bounds:new f([-180,-90],[180,90])},xt={R:6378137,R_MINOR:6356752.314245179,bounds:new f([-20037508.34279,-15496570.73972],[20037508.34279,18764656.23138]),project:function(t){var e=Math.PI/180,i=this.R,n=t.lat*e,o=this.R_MINOR/i,o=Math.sqrt(1-o*o),s=o*Math.sin(n),s=Math.tan(Math.PI/4-n/2)/Math.pow((1-s)/(1+s),o/2),n=-i*Math.log(Math.max(s,1e-10));return new p(t.lng*e*i,n)},unproject:function(t){for(var e,i=180/Math.PI,n=this.R,o=this.R_MINOR/n,s=Math.sqrt(1-o*o),r=Math.exp(-t.y/n),a=Math.PI/2-2*Math.atan(r),h=0,l=.1;h<15&&1e-7<Math.abs(l);h++)e=s*Math.sin(a),e=Math.pow((1-e)/(1+e),s/2),a+=l=Math.PI/2-2*Math.atan(r*e)-a;return new v(a*i,t.x*i/n)}},wt={__proto__:null,LonLat:yt,Mercator:xt,SphericalMercator:rt},Pt=l({},st,{code:"EPSG:3395",projection:xt,transformation:ht(bt=.5/(Math.PI*xt.R),.5,-bt,.5)}),li=l({},st,{code:"EPSG:4326",projection:yt,transformation:ht(1/180,1,-1/180,.5)}),Lt=l({},ot,{projection:yt,transformation:ht(1,0,-1,0),scale:function(t){return Math.pow(2,t)},zoom:function(t){return Math.log(t)/Math.LN2},distance:function(t,e){var i=e.lng-t.lng,e=e.lat-t.lat;return Math.sqrt(i*i+e*e)},infinite:!0}),o=(ot.Earth=st,ot.EPSG3395=Pt,ot.EPSG3857=lt,ot.EPSG900913=ut,ot.EPSG4326=li,ot.Simple=Lt,it.extend({options:{pane:"overlayPane",attribution:null,bubblingMouseEvents:!0},addTo:function(t){return t.addLayer(this),this},remove:function(){return this.removeFrom(this._map||this._mapToAdd)},removeFrom:function(t){return t&&t.removeLayer(this),this},getPane:function(t){return this._map.getPane(t?this.options[t]||t:this.options.pane)},addInteractiveTarget:function(t){return this._map._targets[h(t)]=this},removeInteractiveTarget:function(t){return delete this._map._targets[h(t)],this},getAttribution:function(){return this.options.attribution},_layerAdd:function(t){var e,i=t.target;i.hasLayer(this)&&(this._map=i,this._zoomAnimated=i._zoomAnimated,this.getEvents&&(e=this.getEvents(),i.on(e,this),this.once("remove",function(){i.off(e,this)},this)),this.onAdd(i),this.fire("add"),i.fire("layeradd",{layer:this}))}})),ui=(A.include({addLayer:function(t){var e;if(t._layerAdd)return e=h(t),this._layers[e]||((this._layers[e]=t)._mapToAdd=this,t.beforeAdd&&t.beforeAdd(this),this.whenReady(t._layerAdd,t)),this;throw new Error("The provided object is not a Layer.")},removeLayer:function(t){var e=h(t);return this._layers[e]&&(this._loaded&&t.onRemove(this),delete this._layers[e],this._loaded&&(this.fire("layerremove",{layer:t}),t.fire("remove")),t._map=t._mapToAdd=null),this},hasLayer:function(t){return h(t)in this._layers},eachLayer:function(t,e){for(var i in this._layers)t.call(e,this._layers[i]);return this},_addLayers:function(t){for(var e=0,i=(t=t?d(t)?t:[t]:[]).length;e<i;e++)this.addLayer(t[e])},_addZoomLimit:function(t){isNaN(t.options.maxZoom)&&isNaN(t.options.minZoom)||(this._zoomBoundLayers[h(t)]=t,this._updateZoomLevels())},_removeZoomLimit:function(t){t=h(t);this._zoomBoundLayers[t]&&(delete this._zoomBoundLayers[t],this._updateZoomLevels())},_updateZoomLevels:function(){var t,e=1/0,i=-1/0,n=this._getZoomSpan();for(t in this._zoomBoundLayers)var o=this._zoomBoundLayers[t].options,e=void 0===o.minZoom?e:Math.min(e,o.minZoom),i=void 0===o.maxZoom?i:Math.max(i,o.maxZoom);this._layersMaxZoom=i===-1/0?void 0:i,this._layersMinZoom=e===1/0?void 0:e,n!==this._getZoomSpan()&&this.fire("zoomlevelschange"),void 0===this.options.maxZoom&&this._layersMaxZoom&&this.getZoom()>this._layersMaxZoom&&this.setZoom(this._layersMaxZoom),void 0===this.options.minZoom&&this._layersMinZoom&&this.getZoom()<this._layersMinZoom&&this.setZoom(this._layersMinZoom)}}),o.extend({initialize:function(t,e){var i,n;if(c(this,e),this._layers={},t)for(i=0,n=t.length;i<n;i++)this.addLayer(t[i])},addLayer:function(t){var e=this.getLayerId(t);return this._layers[e]=t,this._map&&this._map.addLayer(t),this},removeLayer:function(t){t=t in this._layers?t:this.getLayerId(t);return this._map&&this._layers[t]&&this._map.removeLayer(this._layers[t]),delete this._layers[t],this},hasLayer:function(t){return("number"==typeof t?t:this.getLayerId(t))in this._layers},clearLayers:function(){return this.eachLayer(this.removeLayer,this)},invoke:function(t){var e,i,n=Array.prototype.slice.call(arguments,1);for(e in this._layers)(i=this._layers[e])[t]&&i[t].apply(i,n);return this},onAdd:function(t){this.eachLayer(t.addLayer,t)},onRemove:function(t){this.eachLayer(t.removeLayer,t)},eachLayer:function(t,e){for(var i in this._layers)t.call(e,this._layers[i]);return this},getLayer:function(t){return this._layers[t]},getLayers:function(){var t=[];return this.eachLayer(t.push,t),t},setZIndex:function(t){return this.invoke("setZIndex",t)},getLayerId:h})),ci=ui.extend({addLayer:function(t){return this.hasLayer(t)?this:(t.addEventParent(this),ui.prototype.addLayer.call(this,t),this.fire("layeradd",{layer:t}))},removeLayer:function(t){return this.hasLayer(t)?((t=t in this._layers?this._layers[t]:t).removeEventParent(this),ui.prototype.removeLayer.call(this,t),this.fire("layerremove",{layer:t})):this},setStyle:function(t){return this.invoke("setStyle",t)},bringToFront:function(){return this.invoke("bringToFront")},bringToBack:function(){return this.invoke("bringToBack")},getBounds:function(){var t,e=new s;for(t in this._layers){var i=this._layers[t];e.extend(i.getBounds?i.getBounds():i.getLatLng())}return e}}),di=et.extend({options:{popupAnchor:[0,0],tooltipAnchor:[0,0],crossOrigin:!1},initialize:function(t){c(this,t)},createIcon:function(t){return this._createIcon("icon",t)},createShadow:function(t){return this._createIcon("shadow",t)},_createIcon:function(t,e){var i=this._getIconUrl(t);if(i)return i=this._createImg(i,e&&"IMG"===e.tagName?e:null),this._setIconStyles(i,t),!this.options.crossOrigin&&""!==this.options.crossOrigin||(i.crossOrigin=!0===this.options.crossOrigin?"":this.options.crossOrigin),i;if("icon"===t)throw new Error("iconUrl not set in Icon options (see the docs).");return null},_setIconStyles:function(t,e){var i=this.options,n=i[e+"Size"],n=m(n="number"==typeof n?[n,n]:n),o=m("shadow"===e&&i.shadowAnchor||i.iconAnchor||n&&n.divideBy(2,!0));t.className="leaflet-marker-"+e+" "+(i.className||""),o&&(t.style.marginLeft=-o.x+"px",t.style.marginTop=-o.y+"px"),n&&(t.style.width=n.x+"px",t.style.height=n.y+"px")},_createImg:function(t,e){return(e=e||document.createElement("img")).src=t,e},_getIconUrl:function(t){return b.retina&&this.options[t+"RetinaUrl"]||this.options[t+"Url"]}});var _i=di.extend({options:{iconUrl:"marker-icon.png",iconRetinaUrl:"marker-icon-2x.png",shadowUrl:"marker-shadow.png",iconSize:[25,41],iconAnchor:[12,41],popupAnchor:[1,-34],tooltipAnchor:[16,-28],shadowSize:[41,41]},_getIconUrl:function(t){return"string"!=typeof _i.imagePath&&(_i.imagePath=this._detectIconPath()),(this.options.imagePath||_i.imagePath)+di.prototype._getIconUrl.call(this,t)},_stripUrl:function(t){function e(t,e,i){return(e=e.exec(t))&&e[i]}return(t=e(t,/^url\\((['"])?(.+)\\1\\)$/,2))&&e(t,/^(.*)marker-icon\\.png$/,1)},_detectIconPath:function(){var t=P("div","leaflet-default-icon-path",document.body),e=pe(t,"background-image")||pe(t,"backgroundImage");return document.body.removeChild(t),(e=this._stripUrl(e))?e:(t=document.querySelector('link[href$="leaflet.css"]'))?t.href.substring(0,t.href.length-"leaflet.css".length-1):""}}),pi=n.extend({initialize:function(t){this._marker=t},addHooks:function(){var t=this._marker._icon;this._draggable||(this._draggable=new Xe(t,t,!0)),this._draggable.on({dragstart:this._onDragStart,predrag:this._onPreDrag,drag:this._onDrag,dragend:this._onDragEnd},this).enable(),M(t,"leaflet-marker-draggable")},removeHooks:function(){this._draggable.off({dragstart:this._onDragStart,predrag:this._onPreDrag,drag:this._onDrag,dragend:this._onDragEnd},this).disable(),this._marker._icon&&z(this._marker._icon,"leaflet-marker-draggable")},moved:function(){return this._draggable&&this._draggable._moved},_adjustPan:function(t){var e=this._marker,i=e._map,n=this._marker.options.autoPanSpeed,o=this._marker.options.autoPanPadding,s=Pe(e._icon),r=i.getPixelBounds(),a=i.getPixelOrigin(),a=_(r.min._subtract(a).add(o),r.max._subtract(a).subtract(o));a.contains(s)||(o=m((Math.max(a.max.x,s.x)-a.max.x)/(r.max.x-a.max.x)-(Math.min(a.min.x,s.x)-a.min.x)/(r.min.x-a.min.x),(Math.max(a.max.y,s.y)-a.max.y)/(r.max.y-a.max.y)-(Math.min(a.min.y,s.y)-a.min.y)/(r.min.y-a.min.y)).multiplyBy(n),i.panBy(o,{animate:!1}),this._draggable._newPos._add(o),this._draggable._startPos._add(o),Z(e._icon,this._draggable._newPos),this._onDrag(t),this._panRequest=x(this._adjustPan.bind(this,t)))},_onDragStart:function(){this._oldLatLng=this._marker.getLatLng(),this._marker.closePopup&&this._marker.closePopup(),this._marker.fire("movestart").fire("dragstart")},_onPreDrag:function(t){this._marker.options.autoPan&&(r(this._panRequest),this._panRequest=x(this._adjustPan.bind(this,t)))},_onDrag:function(t){var e=this._marker,i=e._shadow,n=Pe(e._icon),o=e._map.layerPointToLatLng(n);i&&Z(i,n),e._latlng=o,t.latlng=o,t.oldLatLng=this._oldLatLng,e.fire("move",t).fire("drag",t)},_onDragEnd:function(t){r(this._panRequest),delete this._oldLatLng,this._marker.fire("moveend").fire("dragend",t)}}),mi=o.extend({options:{icon:new _i,interactive:!0,keyboard:!0,title:"",alt:"Marker",zIndexOffset:0,opacity:1,riseOnHover:!1,riseOffset:250,pane:"markerPane",shadowPane:"shadowPane",bubblingMouseEvents:!1,autoPanOnFocus:!0,draggable:!1,autoPan:!1,autoPanPadding:[50,50],autoPanSpeed:10},initialize:function(t,e){c(this,e),this._latlng=w(t)},onAdd:function(t){this._zoomAnimated=this._zoomAnimated&&t.options.markerZoomAnimation,this._zoomAnimated&&t.on("zoomanim",this._animateZoom,this),this._initIcon(),this.update()},onRemove:function(t){this.dragging&&this.dragging.enabled()&&(this.options.draggable=!0,this.dragging.removeHooks()),delete this.dragging,this._zoomAnimated&&t.off("zoomanim",this._animateZoom,this),this._removeIcon(),this._removeShadow()},getEvents:function(){return{zoom:this.update,viewreset:this.update}},getLatLng:function(){return this._latlng},setLatLng:function(t){var e=this._latlng;return this._latlng=w(t),this.update(),this.fire("move",{oldLatLng:e,latlng:this._latlng})},setZIndexOffset:function(t){return this.options.zIndexOffset=t,this.update()},getIcon:function(){return this.options.icon},setIcon:function(t){return this.options.icon=t,this._map&&(this._initIcon(),this.update()),this._popup&&this.bindPopup(this._popup,this._popup.options),this},getElement:function(){return this._icon},update:function(){var t;return this._icon&&this._map&&(t=this._map.latLngToLayerPoint(this._latlng).round(),this._setPos(t)),this},_initIcon:function(){var t=this.options,e="leaflet-zoom-"+(this._zoomAnimated?"animated":"hide"),i=t.icon.createIcon(this._icon),n=!1,i=(i!==this._icon&&(this._icon&&this._removeIcon(),n=!0,t.title&&(i.title=t.title),"IMG"===i.tagName&&(i.alt=t.alt||"")),M(i,e),t.keyboard&&(i.tabIndex="0",i.setAttribute("role","button")),this._icon=i,t.riseOnHover&&this.on({mouseover:this._bringToFront,mouseout:this._resetZIndex}),this.options.autoPanOnFocus&&S(i,"focus",this._panOnFocus,this),t.icon.createShadow(this._shadow)),o=!1;i!==this._shadow&&(this._removeShadow(),o=!0),i&&(M(i,e),i.alt=""),this._shadow=i,t.opacity<1&&this._updateOpacity(),n&&this.getPane().appendChild(this._icon),this._initInteraction(),i&&o&&this.getPane(t.shadowPane).appendChild(this._shadow)},_removeIcon:function(){this.options.riseOnHover&&this.off({mouseover:this._bringToFront,mouseout:this._resetZIndex}),this.options.autoPanOnFocus&&k(this._icon,"focus",this._panOnFocus,this),T(this._icon),this.removeInteractiveTarget(this._icon),this._icon=null},_removeShadow:function(){this._shadow&&T(this._shadow),this._shadow=null},_setPos:function(t){this._icon&&Z(this._icon,t),this._shadow&&Z(this._shadow,t),this._zIndex=t.y+this.options.zIndexOffset,this._resetZIndex()},_updateZIndex:function(t){this._icon&&(this._icon.style.zIndex=this._zIndex+t)},_animateZoom:function(t){t=this._map._latLngToNewLayerPoint(this._latlng,t.zoom,t.center).round();this._setPos(t)},_initInteraction:function(){var t;this.options.interactive&&(M(this._icon,"leaflet-interactive"),this.addInteractiveTarget(this._icon),pi&&(t=this.options.draggable,this.dragging&&(t=this.dragging.enabled(),this.dragging.disable()),this.dragging=new pi(this),t&&this.dragging.enable()))},setOpacity:function(t){return this.options.opacity=t,this._map&&this._updateOpacity(),this},_updateOpacity:function(){var t=this.options.opacity;this._icon&&C(this._icon,t),this._shadow&&C(this._shadow,t)},_bringToFront:function(){this._updateZIndex(this.options.riseOffset)},_resetZIndex:function(){this._updateZIndex(0)},_panOnFocus:function(){var t,e,i=this._map;i&&(t=(e=this.options.icon.options).iconSize?m(e.iconSize):m(0,0),e=e.iconAnchor?m(e.iconAnchor):m(0,0),i.panInside(this._latlng,{paddingTopLeft:e,paddingBottomRight:t.subtract(e)}))},_getPopupAnchor:function(){return this.options.icon.options.popupAnchor},_getTooltipAnchor:function(){return this.options.icon.options.tooltipAnchor}});var fi=o.extend({options:{stroke:!0,color:"#3388ff",weight:3,opacity:1,lineCap:"round",lineJoin:"round",dashArray:null,dashOffset:null,fill:!1,fillColor:null,fillOpacity:.2,fillRule:"evenodd",interactive:!0,bubblingMouseEvents:!0},beforeAdd:function(t){this._renderer=t.getRenderer(this)},onAdd:function(){this._renderer._initPath(this),this._reset(),this._renderer._addPath(this)},onRemove:function(){this._renderer._removePath(this)},redraw:function(){return this._map&&this._renderer._updatePath(this),this},setStyle:function(t){return c(this,t),this._renderer&&(this._renderer._updateStyle(this),this.options.stroke&&t&&Object.prototype.hasOwnProperty.call(t,"weight")&&this._updateBounds()),this},bringToFront:function(){return this._renderer&&this._renderer._bringToFront(this),this},bringToBack:function(){return this._renderer&&this._renderer._bringToBack(this),this},getElement:function(){return this._path},_reset:function(){this._project(),this._update()},_clickTolerance:function(){return(this.options.stroke?this.options.weight/2:0)+(this._renderer.options.tolerance||0)}}),gi=fi.extend({options:{fill:!0,radius:10},initialize:function(t,e){c(this,e),this._latlng=w(t),this._radius=this.options.radius},setLatLng:function(t){var e=this._latlng;return this._latlng=w(t),this.redraw(),this.fire("move",{oldLatLng:e,latlng:this._latlng})},getLatLng:function(){return this._latlng},setRadius:function(t){return this.options.radius=this._radius=t,this.redraw()},getRadius:function(){return this._radius},setStyle:function(t){var e=t&&t.radius||this._radius;return fi.prototype.setStyle.call(this,t),this.setRadius(e),this},_project:function(){this._point=this._map.latLngToLayerPoint(this._latlng),this._updateBounds()},_updateBounds:function(){var t=this._radius,e=this._radiusY||t,i=this._clickTolerance(),t=[t+i,e+i];this._pxBounds=new f(this._point.subtract(t),this._point.add(t))},_update:function(){this._map&&this._updatePath()},_updatePath:function(){this._renderer._updateCircle(this)},_empty:function(){return this._radius&&!this._renderer._bounds.intersects(this._pxBounds)},_containsPoint:function(t){return t.distanceTo(this._point)<=this._radius+this._clickTolerance()}});var vi=gi.extend({initialize:function(t,e,i){if(c(this,e="number"==typeof e?l({},i,{radius:e}):e),this._latlng=w(t),isNaN(this.options.radius))throw new Error("Circle radius cannot be NaN");this._mRadius=this.options.radius},setRadius:function(t){return this._mRadius=t,this.redraw()},getRadius:function(){return this._mRadius},getBounds:function(){var t=[this._radius,this._radiusY||this._radius];return new s(this._map.layerPointToLatLng(this._point.subtract(t)),this._map.layerPointToLatLng(this._point.add(t)))},setStyle:fi.prototype.setStyle,_project:function(){var t,e,i,n,o,s=this._latlng.lng,r=this._latlng.lat,a=this._map,h=a.options.crs;h.distance===st.distance?(n=Math.PI/180,o=this._mRadius/st.R/n,t=a.project([r+o,s]),e=a.project([r-o,s]),e=t.add(e).divideBy(2),i=a.unproject(e).lat,n=Math.acos((Math.cos(o*n)-Math.sin(r*n)*Math.sin(i*n))/(Math.cos(r*n)*Math.cos(i*n)))/n,!isNaN(n)&&0!==n||(n=o/Math.cos(Math.PI/180*r)),this._point=e.subtract(a.getPixelOrigin()),this._radius=isNaN(n)?0:e.x-a.project([i,s-n]).x,this._radiusY=e.y-t.y):(o=h.unproject(h.project(this._latlng).subtract([this._mRadius,0])),this._point=a.latLngToLayerPoint(this._latlng),this._radius=this._point.x-a.latLngToLayerPoint(o).x),this._updateBounds()}});var yi=fi.extend({options:{smoothFactor:1,noClip:!1},initialize:function(t,e){c(this,e),this._setLatLngs(t)},getLatLngs:function(){return this._latlngs},setLatLngs:function(t){return this._setLatLngs(t),this.redraw()},isEmpty:function(){return!this._latlngs.length},closestLayerPoint:function(t){for(var e=1/0,i=null,n=ri,o=0,s=this._parts.length;o<s;o++)for(var r=this._parts[o],a=1,h=r.length;a<h;a++){var l,u,c=n(t,l=r[a-1],u=r[a],!0);c<e&&(e=c,i=n(t,l,u))}return i&&(i.distance=Math.sqrt(e)),i},getCenter:function(){if(this._map)return hi(this._defaultShape(),this._map.options.crs);throw new Error("Must add layer to map before using getCenter()")},getBounds:function(){return this._bounds},addLatLng:function(t,e){return e=e||this._defaultShape(),t=w(t),e.push(t),this._bounds.extend(t),this.redraw()},_setLatLngs:function(t){this._bounds=new s,this._latlngs=this._convertLatLngs(t)},_defaultShape:function(){return I(this._latlngs)?this._latlngs:this._latlngs[0]},_convertLatLngs:function(t){for(var e=[],i=I(t),n=0,o=t.length;n<o;n++)i?(e[n]=w(t[n]),this._bounds.extend(e[n])):e[n]=this._convertLatLngs(t[n]);return e},_project:function(){var t=new f;this._rings=[],this._projectLatlngs(this._latlngs,this._rings,t),this._bounds.isValid()&&t.isValid()&&(this._rawPxBounds=t,this._updateBounds())},_updateBounds:function(){var t=this._clickTolerance(),t=new p(t,t);this._rawPxBounds&&(this._pxBounds=new f([this._rawPxBounds.min.subtract(t),this._rawPxBounds.max.add(t)]))},_projectLatlngs:function(t,e,i){var n,o,s=t[0]instanceof v,r=t.length;if(s){for(o=[],n=0;n<r;n++)o[n]=this._map.latLngToLayerPoint(t[n]),i.extend(o[n]);e.push(o)}else for(n=0;n<r;n++)this._projectLatlngs(t[n],e,i)},_clipPoints:function(){var t=this._renderer._bounds;if(this._parts=[],this._pxBounds&&this._pxBounds.intersects(t))if(this.options.noClip)this._parts=this._rings;else for(var e,i,n,o,s=this._parts,r=0,a=0,h=this._rings.length;r<h;r++)for(e=0,i=(o=this._rings[r]).length;e<i-1;e++)(n=ni(o[e],o[e+1],t,e,!0))&&(s[a]=s[a]||[],s[a].push(n[0]),n[1]===o[e+1]&&e!==i-2||(s[a].push(n[1]),a++))},_simplifyPoints:function(){for(var t=this._parts,e=this.options.smoothFactor,i=0,n=t.length;i<n;i++)t[i]=ei(t[i],e)},_update:function(){this._map&&(this._clipPoints(),this._simplifyPoints(),this._updatePath())},_updatePath:function(){this._renderer._updatePoly(this)},_containsPoint:function(t,e){var i,n,o,s,r,a,h=this._clickTolerance();if(this._pxBounds&&this._pxBounds.contains(t))for(i=0,s=this._parts.length;i<s;i++)for(n=0,o=(r=(a=this._parts[i]).length)-1;n<r;o=n++)if((e||0!==n)&&ii(t,a[o],a[n])<=h)return!0;return!1}});yi._flat=ai;var xi=yi.extend({options:{fill:!0},isEmpty:function(){return!this._latlngs.length||!this._latlngs[0].length},getCenter:function(){if(this._map)return $e(this._defaultShape(),this._map.options.crs);throw new Error("Must add layer to map before using getCenter()")},_convertLatLngs:function(t){var t=yi.prototype._convertLatLngs.call(this,t),e=t.length;return 2<=e&&t[0]instanceof v&&t[0].equals(t[e-1])&&t.pop(),t},_setLatLngs:function(t){yi.prototype._setLatLngs.call(this,t),I(this._latlngs)&&(this._latlngs=[this._latlngs])},_defaultShape:function(){return(I(this._latlngs[0])?this._latlngs:this._latlngs[0])[0]},_clipPoints:function(){var t=this._renderer._bounds,e=this.options.weight,e=new p(e,e),t=new f(t.min.subtract(e),t.max.add(e));if(this._parts=[],this._pxBounds&&this._pxBounds.intersects(t))if(this.options.noClip)this._parts=this._rings;else for(var i,n=0,o=this._rings.length;n<o;n++)(i=Je(this._rings[n],t,!0)).length&&this._parts.push(i)},_updatePath:function(){this._renderer._updatePoly(this,!0)},_containsPoint:function(t){var e,i,n,o,s,r,a,h,l=!1;if(!this._pxBounds||!this._pxBounds.contains(t))return!1;for(o=0,a=this._parts.length;o<a;o++)for(s=0,r=(h=(e=this._parts[o]).length)-1;s<h;r=s++)i=e[s],n=e[r],i.y>t.y!=n.y>t.y&&t.x<(n.x-i.x)*(t.y-i.y)/(n.y-i.y)+i.x&&(l=!l);return l||yi.prototype._containsPoint.call(this,t,!0)}});var wi=ci.extend({initialize:function(t,e){c(this,e),this._layers={},t&&this.addData(t)},addData:function(t){var e,i,n,o=d(t)?t:t.features;if(o){for(e=0,i=o.length;e<i;e++)((n=o[e]).geometries||n.geometry||n.features||n.coordinates)&&this.addData(n);return this}var s,r=this.options;return(!r.filter||r.filter(t))&&(s=bi(t,r))?(s.feature=Zi(t),s.defaultOptions=s.options,this.resetStyle(s),r.onEachFeature&&r.onEachFeature(t,s),this.addLayer(s)):this},resetStyle:function(t){return void 0===t?this.eachLayer(this.resetStyle,this):(t.options=l({},t.defaultOptions),this._setLayerStyle(t,this.options.style),this)},setStyle:function(e){return this.eachLayer(function(t){this._setLayerStyle(t,e)},this)},_setLayerStyle:function(t,e){t.setStyle&&("function"==typeof e&&(e=e(t.feature)),t.setStyle(e))}});function bi(t,e){var i,n,o,s,r="Feature"===t.type?t.geometry:t,a=r?r.coordinates:null,h=[],l=e&&e.pointToLayer,u=e&&e.coordsToLatLng||Li;if(!a&&!r)return null;switch(r.type){case"Point":return Pi(l,t,i=u(a),e);case"MultiPoint":for(o=0,s=a.length;o<s;o++)i=u(a[o]),h.push(Pi(l,t,i,e));return new ci(h);case"LineString":case"MultiLineString":return n=Ti(a,"LineString"===r.type?0:1,u),new yi(n,e);case"Polygon":case"MultiPolygon":return n=Ti(a,"Polygon"===r.type?1:2,u),new xi(n,e);case"GeometryCollection":for(o=0,s=r.geometries.length;o<s;o++){var c=bi({geometry:r.geometries[o],type:"Feature",properties:t.properties},e);c&&h.push(c)}return new ci(h);case"FeatureCollection":for(o=0,s=r.features.length;o<s;o++){var d=bi(r.features[o],e);d&&h.push(d)}return new ci(h);default:throw new Error("Invalid GeoJSON object.")}}function Pi(t,e,i,n){return t?t(e,i):new mi(i,n&&n.markersInheritOptions&&n)}function Li(t){return new v(t[1],t[0],t[2])}function Ti(t,e,i){for(var n,o=[],s=0,r=t.length;s<r;s++)n=e?Ti(t[s],e-1,i):(i||Li)(t[s]),o.push(n);return o}function Mi(t,e){return void 0!==(t=w(t)).alt?[i(t.lng,e),i(t.lat,e),i(t.alt,e)]:[i(t.lng,e),i(t.lat,e)]}function zi(t,e,i,n){for(var o=[],s=0,r=t.length;s<r;s++)o.push(e?zi(t[s],I(t[s])?0:e-1,i,n):Mi(t[s],n));return!e&&i&&0<o.length&&o.push(o[0].slice()),o}function Ci(t,e){return t.feature?l({},t.feature,{geometry:e}):Zi(e)}function Zi(t){return"Feature"===t.type||"FeatureCollection"===t.type?t:{type:"Feature",properties:{},geometry:t}}Tt={toGeoJSON:function(t){return Ci(this,{type:"Point",coordinates:Mi(this.getLatLng(),t)})}};function Si(t,e){return new wi(t,e)}mi.include(Tt),vi.include(Tt),gi.include(Tt),yi.include({toGeoJSON:function(t){var e=!I(this._latlngs);return Ci(this,{type:(e?"Multi":"")+"LineString",coordinates:zi(this._latlngs,e?1:0,!1,t)})}}),xi.include({toGeoJSON:function(t){var e=!I(this._latlngs),i=e&&!I(this._latlngs[0]),t=zi(this._latlngs,i?2:e?1:0,!0,t);return Ci(this,{type:(i?"Multi":"")+"Polygon",coordinates:t=e?t:[t]})}}),ui.include({toMultiPoint:function(e){var i=[];return this.eachLayer(function(t){i.push(t.toGeoJSON(e).geometry.coordinates)}),Ci(this,{type:"MultiPoint",coordinates:i})},toGeoJSON:function(e){var i,n,t=this.feature&&this.feature.geometry&&this.feature.geometry.type;return"MultiPoint"===t?this.toMultiPoint(e):(i="GeometryCollection"===t,n=[],this.eachLayer(function(t){t.toGeoJSON&&(t=t.toGeoJSON(e),i?n.push(t.geometry):"FeatureCollection"===(t=Zi(t)).type?n.push.apply(n,t.features):n.push(t))}),i?Ci(this,{geometries:n,type:"GeometryCollection"}):{type:"FeatureCollection",features:n})}});var Mt=Si,Ei=o.extend({options:{opacity:1,alt:"",interactive:!1,crossOrigin:!1,errorOverlayUrl:"",zIndex:1,className:""},initialize:function(t,e,i){this._url=t,this._bounds=g(e),c(this,i)},onAdd:function(){this._image||(this._initImage(),this.options.opacity<1&&this._updateOpacity()),this.options.interactive&&(M(this._image,"leaflet-interactive"),this.addInteractiveTarget(this._image)),this.getPane().appendChild(this._image),this._reset()},onRemove:function(){T(this._image),this.options.interactive&&this.removeInteractiveTarget(this._image)},setOpacity:function(t){return this.options.opacity=t,this._image&&this._updateOpacity(),this},setStyle:function(t){return t.opacity&&this.setOpacity(t.opacity),this},bringToFront:function(){return this._map&&fe(this._image),this},bringToBack:function(){return this._map&&ge(this._image),this},setUrl:function(t){return this._url=t,this._image&&(this._image.src=t),this},setBounds:function(t){return this._bounds=g(t),this._map&&this._reset(),this},getEvents:function(){var t={zoom:this._reset,viewreset:this._reset};return this._zoomAnimated&&(t.zoomanim=this._animateZoom),t},setZIndex:function(t){return this.options.zIndex=t,this._updateZIndex(),this},getBounds:function(){return this._bounds},getElement:function(){return this._image},_initImage:function(){var t="IMG"===this._url.tagName,e=this._image=t?this._url:P("img");M(e,"leaflet-image-layer"),this._zoomAnimated&&M(e,"leaflet-zoom-animated"),this.options.className&&M(e,this.options.className),e.onselectstart=u,e.onmousemove=u,e.onload=a(this.fire,this,"load"),e.onerror=a(this._overlayOnError,this,"error"),!this.options.crossOrigin&&""!==this.options.crossOrigin||(e.crossOrigin=!0===this.options.crossOrigin?"":this.options.crossOrigin),this.options.zIndex&&this._updateZIndex(),t?this._url=e.src:(e.src=this._url,e.alt=this.options.alt)},_animateZoom:function(t){var e=this._map.getZoomScale(t.zoom),t=this._map._latLngBoundsToNewLayerBounds(this._bounds,t.zoom,t.center).min;be(this._image,t,e)},_reset:function(){var t=this._image,e=new f(this._map.latLngToLayerPoint(this._bounds.getNorthWest()),this._map.latLngToLayerPoint(this._bounds.getSouthEast())),i=e.getSize();Z(t,e.min),t.style.width=i.x+"px",t.style.height=i.y+"px"},_updateOpacity:function(){C(this._image,this.options.opacity)},_updateZIndex:function(){this._image&&void 0!==this.options.zIndex&&null!==this.options.zIndex&&(this._image.style.zIndex=this.options.zIndex)},_overlayOnError:function(){this.fire("error");var t=this.options.errorOverlayUrl;t&&this._url!==t&&(this._url=t,this._image.src=t)},getCenter:function(){return this._bounds.getCenter()}}),ki=Ei.extend({options:{autoplay:!0,loop:!0,keepAspectRatio:!0,muted:!1,playsInline:!0},_initImage:function(){var t="VIDEO"===this._url.tagName,e=this._image=t?this._url:P("video");if(M(e,"leaflet-image-layer"),this._zoomAnimated&&M(e,"leaflet-zoom-animated"),this.options.className&&M(e,this.options.className),e.onselectstart=u,e.onmousemove=u,e.onloadeddata=a(this.fire,this,"load"),t){for(var i=e.getElementsByTagName("source"),n=[],o=0;o<i.length;o++)n.push(i[o].src);this._url=0<i.length?n:[e.src]}else{d(this._url)||(this._url=[this._url]),!this.options.keepAspectRatio&&Object.prototype.hasOwnProperty.call(e.style,"objectFit")&&(e.style.objectFit="fill"),e.autoplay=!!this.options.autoplay,e.loop=!!this.options.loop,e.muted=!!this.options.muted,e.playsInline=!!this.options.playsInline;for(var s=0;s<this._url.length;s++){var r=P("source");r.src=this._url[s],e.appendChild(r)}}}});var Oi=Ei.extend({_initImage:function(){var t=this._image=this._url;M(t,"leaflet-image-layer"),this._zoomAnimated&&M(t,"leaflet-zoom-animated"),this.options.className&&M(t,this.options.className),t.onselectstart=u,t.onmousemove=u}});var Ai=o.extend({options:{interactive:!1,offset:[0,0],className:"",pane:void 0,content:""},initialize:function(t,e){t&&(t instanceof v||d(t))?(this._latlng=w(t),c(this,e)):(c(this,t),this._source=e),this.options.content&&(this._content=this.options.content)},openOn:function(t){return(t=arguments.length?t:this._source._map).hasLayer(this)||t.addLayer(this),this},close:function(){return this._map&&this._map.removeLayer(this),this},toggle:function(t){return this._map?this.close():(arguments.length?this._source=t:t=this._source,this._prepareOpen(),this.openOn(t._map)),this},onAdd:function(t){this._zoomAnimated=t._zoomAnimated,this._container||this._initLayout(),t._fadeAnimated&&C(this._container,0),clearTimeout(this._removeTimeout),this.getPane().appendChild(this._container),this.update(),t._fadeAnimated&&C(this._container,1),this.bringToFront(),this.options.interactive&&(M(this._container,"leaflet-interactive"),this.addInteractiveTarget(this._container))},onRemove:function(t){t._fadeAnimated?(C(this._container,0),this._removeTimeout=setTimeout(a(T,void 0,this._container),200)):T(this._container),this.options.interactive&&(z(this._container,"leaflet-interactive"),this.removeInteractiveTarget(this._container))},getLatLng:function(){return this._latlng},setLatLng:function(t){return this._latlng=w(t),this._map&&(this._updatePosition(),this._adjustPan()),this},getContent:function(){return this._content},setContent:function(t){return this._content=t,this.update(),this},getElement:function(){return this._container},update:function(){this._map&&(this._container.style.visibility="hidden",this._updateContent(),this._updateLayout(),this._updatePosition(),this._container.style.visibility="",this._adjustPan())},getEvents:function(){var t={zoom:this._updatePosition,viewreset:this._updatePosition};return this._zoomAnimated&&(t.zoomanim=this._animateZoom),t},isOpen:function(){return!!this._map&&this._map.hasLayer(this)},bringToFront:function(){return this._map&&fe(this._container),this},bringToBack:function(){return this._map&&ge(this._container),this},_prepareOpen:function(t){if(!(i=this._source)._map)return!1;if(i instanceof ci){var e,i=null,n=this._source._layers;for(e in n)if(n[e]._map){i=n[e];break}if(!i)return!1;this._source=i}if(!t)if(i.getCenter)t=i.getCenter();else if(i.getLatLng)t=i.getLatLng();else{if(!i.getBounds)throw new Error("Unable to get source layer LatLng.");t=i.getBounds().getCenter()}return this.setLatLng(t),this._map&&this.update(),!0},_updateContent:function(){if(this._content){var t=this._contentNode,e="function"==typeof this._content?this._content(this._source||this):this._content;if("string"==typeof e)t.innerHTML=e;else{for(;t.hasChildNodes();)t.removeChild(t.firstChild);t.appendChild(e)}this.fire("contentupdate")}},_updatePosition:function(){var t,e,i;this._map&&(e=this._map.latLngToLayerPoint(this._latlng),t=m(this.options.offset),i=this._getAnchor(),this._zoomAnimated?Z(this._container,e.add(i)):t=t.add(e).add(i),e=this._containerBottom=-t.y,i=this._containerLeft=-Math.round(this._containerWidth/2)+t.x,this._container.style.bottom=e+"px",this._container.style.left=i+"px")},_getAnchor:function(){return[0,0]}}),Bi=(A.include({_initOverlay:function(t,e,i,n){var o=e;return o instanceof t||(o=new t(n).setContent(e)),i&&o.setLatLng(i),o}}),o.include({_initOverlay:function(t,e,i,n){var o=i;return o instanceof t?(c(o,n),o._source=this):(o=e&&!n?e:new t(n,this)).setContent(i),o}}),Ai.extend({options:{pane:"popupPane",offset:[0,7],maxWidth:300,minWidth:50,maxHeight:null,autoPan:!0,autoPanPaddingTopLeft:null,autoPanPaddingBottomRight:null,autoPanPadding:[5,5],keepInView:!1,closeButton:!0,autoClose:!0,closeOnEscapeKey:!0,className:""},openOn:function(t){return!(t=arguments.length?t:this._source._map).hasLayer(this)&&t._popup&&t._popup.options.autoClose&&t.removeLayer(t._popup),t._popup=this,Ai.prototype.openOn.call(this,t)},onAdd:function(t){Ai.prototype.onAdd.call(this,t),t.fire("popupopen",{popup:this}),this._source&&(this._source.fire("popupopen",{popup:this},!0),this._source instanceof fi||this._source.on("preclick",Ae))},onRemove:function(t){Ai.prototype.onRemove.call(this,t),t.fire("popupclose",{popup:this}),this._source&&(this._source.fire("popupclose",{popup:this},!0),this._source instanceof fi||this._source.off("preclick",Ae))},getEvents:function(){var t=Ai.prototype.getEvents.call(this);return(void 0!==this.options.closeOnClick?this.options.closeOnClick:this._map.options.closePopupOnClick)&&(t.preclick=this.close),this.options.keepInView&&(t.moveend=this._adjustPan),t},_initLayout:function(){var t="leaflet-popup",e=this._container=P("div",t+" "+(this.options.className||"")+" leaflet-zoom-animated"),i=this._wrapper=P("div",t+"-content-wrapper",e);this._contentNode=P("div",t+"-content",i),Ie(e),Be(this._contentNode),S(e,"contextmenu",Ae),this._tipContainer=P("div",t+"-tip-container",e),this._tip=P("div",t+"-tip",this._tipContainer),this.options.closeButton&&((i=this._closeButton=P("a",t+"-close-button",e)).setAttribute("role","button"),i.setAttribute("aria-label","Close popup"),i.href="#close",i.innerHTML='<span aria-hidden="true">&#215;</span>',S(i,"click",function(t){O(t),this.close()},this))},_updateLayout:function(){var t=this._contentNode,e=t.style,i=(e.width="",e.whiteSpace="nowrap",t.offsetWidth),i=Math.min(i,this.options.maxWidth),i=(i=Math.max(i,this.options.minWidth),e.width=i+1+"px",e.whiteSpace="",e.height="",t.offsetHeight),n=this.options.maxHeight,o="leaflet-popup-scrolled";(n&&n<i?(e.height=n+"px",M):z)(t,o),this._containerWidth=this._container.offsetWidth},_animateZoom:function(t){var t=this._map._latLngToNewLayerPoint(this._latlng,t.zoom,t.center),e=this._getAnchor();Z(this._container,t.add(e))},_adjustPan:function(){var t,e,i,n,o,s,r,a;this.options.autoPan&&(this._map._panAnim&&this._map._panAnim.stop(),this._autopanning?this._autopanning=!1:(t=this._map,e=parseInt(pe(this._container,"marginBottom"),10)||0,e=this._container.offsetHeight+e,a=this._containerWidth,(i=new p(this._containerLeft,-e-this._containerBottom))._add(Pe(this._container)),i=t.layerPointToContainerPoint(i),o=m(this.options.autoPanPadding),n=m(this.options.autoPanPaddingTopLeft||o),o=m(this.options.autoPanPaddingBottomRight||o),s=t.getSize(),r=0,i.x+a+o.x>s.x&&(r=i.x+a-s.x+o.x),i.x-r-n.x<(a=0)&&(r=i.x-n.x),i.y+e+o.y>s.y&&(a=i.y+e-s.y+o.y),i.y-a-n.y<0&&(a=i.y-n.y),(r||a)&&(this.options.keepInView&&(this._autopanning=!0),t.fire("autopanstart").panBy([r,a]))))},_getAnchor:function(){return m(this._source&&this._source._getPopupAnchor?this._source._getPopupAnchor():[0,0])}})),Ii=(A.mergeOptions({closePopupOnClick:!0}),A.include({openPopup:function(t,e,i){return this._initOverlay(Bi,t,e,i).openOn(this),this},closePopup:function(t){return(t=arguments.length?t:this._popup)&&t.close(),this}}),o.include({bindPopup:function(t,e){return this._popup=this._initOverlay(Bi,this._popup,t,e),this._popupHandlersAdded||(this.on({click:this._openPopup,keypress:this._onKeyPress,remove:this.closePopup,move:this._movePopup}),this._popupHandlersAdded=!0),this},unbindPopup:function(){return this._popup&&(this.off({click:this._openPopup,keypress:this._onKeyPress,remove:this.closePopup,move:this._movePopup}),this._popupHandlersAdded=!1,this._popup=null),this},openPopup:function(t){return this._popup&&(this instanceof ci||(this._popup._source=this),this._popup._prepareOpen(t||this._latlng)&&this._popup.openOn(this._map)),this},closePopup:function(){return this._popup&&this._popup.close(),this},togglePopup:function(){return this._popup&&this._popup.toggle(this),this},isPopupOpen:function(){return!!this._popup&&this._popup.isOpen()},setPopupContent:function(t){return this._popup&&this._popup.setContent(t),this},getPopup:function(){return this._popup},_openPopup:function(t){var e;this._popup&&this._map&&(Re(t),e=t.layer||t.target,this._popup._source!==e||e instanceof fi?(this._popup._source=e,this.openPopup(t.latlng)):this._map.hasLayer(this._popup)?this.closePopup():this.openPopup(t.latlng))},_movePopup:function(t){this._popup.setLatLng(t.latlng)},_onKeyPress:function(t){13===t.originalEvent.keyCode&&this._openPopup(t)}}),Ai.extend({options:{pane:"tooltipPane",offset:[0,0],direction:"auto",permanent:!1,sticky:!1,opacity:.9},onAdd:function(t){Ai.prototype.onAdd.call(this,t),this.setOpacity(this.options.opacity),t.fire("tooltipopen",{tooltip:this}),this._source&&(this.addEventParent(this._source),this._source.fire("tooltipopen",{tooltip:this},!0))},onRemove:function(t){Ai.prototype.onRemove.call(this,t),t.fire("tooltipclose",{tooltip:this}),this._source&&(this.removeEventParent(this._source),this._source.fire("tooltipclose",{tooltip:this},!0))},getEvents:function(){var t=Ai.prototype.getEvents.call(this);return this.options.permanent||(t.preclick=this.close),t},_initLayout:function(){var t="leaflet-tooltip "+(this.options.className||"")+" leaflet-zoom-"+(this._zoomAnimated?"animated":"hide");this._contentNode=this._container=P("div",t),this._container.setAttribute("role","tooltip"),this._container.setAttribute("id","leaflet-tooltip-"+h(this))},_updateLayout:function(){},_adjustPan:function(){},_setPosition:function(t){var e,i=this._map,n=this._container,o=i.latLngToContainerPoint(i.getCenter()),i=i.layerPointToContainerPoint(t),s=this.options.direction,r=n.offsetWidth,a=n.offsetHeight,h=m(this.options.offset),l=this._getAnchor(),i="top"===s?(e=r/2,a):"bottom"===s?(e=r/2,0):(e="center"===s?r/2:"right"===s?0:"left"===s?r:i.x<o.x?(s="right",0):(s="left",r+2*(h.x+l.x)),a/2);t=t.subtract(m(e,i,!0)).add(h).add(l),z(n,"leaflet-tooltip-right"),z(n,"leaflet-tooltip-left"),z(n,"leaflet-tooltip-top"),z(n,"leaflet-tooltip-bottom"),M(n,"leaflet-tooltip-"+s),Z(n,t)},_updatePosition:function(){var t=this._map.latLngToLayerPoint(this._latlng);this._setPosition(t)},setOpacity:function(t){this.options.opacity=t,this._container&&C(this._container,t)},_animateZoom:function(t){t=this._map._latLngToNewLayerPoint(this._latlng,t.zoom,t.center);this._setPosition(t)},_getAnchor:function(){return m(this._source&&this._source._getTooltipAnchor&&!this.options.sticky?this._source._getTooltipAnchor():[0,0])}})),Ri=(A.include({openTooltip:function(t,e,i){return this._initOverlay(Ii,t,e,i).openOn(this),this},closeTooltip:function(t){return t.close(),this}}),o.include({bindTooltip:function(t,e){return this._tooltip&&this.isTooltipOpen()&&this.unbindTooltip(),this._tooltip=this._initOverlay(Ii,this._tooltip,t,e),this._initTooltipInteractions(),this._tooltip.options.permanent&&this._map&&this._map.hasLayer(this)&&this.openTooltip(),this},unbindTooltip:function(){return this._tooltip&&(this._initTooltipInteractions(!0),this.closeTooltip(),this._tooltip=null),this},_initTooltipInteractions:function(t){var e,i;!t&&this._tooltipHandlersAdded||(e=t?"off":"on",i={remove:this.closeTooltip,move:this._moveTooltip},this._tooltip.options.permanent?i.add=this._openTooltip:(i.mouseover=this._openTooltip,i.mouseout=this.closeTooltip,i.click=this._openTooltip,this._map?this._addFocusListeners():i.add=this._addFocusListeners),this._tooltip.options.sticky&&(i.mousemove=this._moveTooltip),this[e](i),this._tooltipHandlersAdded=!t)},openTooltip:function(t){return this._tooltip&&(this instanceof ci||(this._tooltip._source=this),this._tooltip._prepareOpen(t)&&(this._tooltip.openOn(this._map),this.getElement?this._setAriaDescribedByOnLayer(this):this.eachLayer&&this.eachLayer(this._setAriaDescribedByOnLayer,this))),this},closeTooltip:function(){if(this._tooltip)return this._tooltip.close()},toggleTooltip:function(){return this._tooltip&&this._tooltip.toggle(this),this},isTooltipOpen:function(){return this._tooltip.isOpen()},setTooltipContent:function(t){return this._tooltip&&this._tooltip.setContent(t),this},getTooltip:function(){return this._tooltip},_addFocusListeners:function(){this.getElement?this._addFocusListenersOnLayer(this):this.eachLayer&&this.eachLayer(this._addFocusListenersOnLayer,this)},_addFocusListenersOnLayer:function(t){var e="function"==typeof t.getElement&&t.getElement();e&&(S(e,"focus",function(){this._tooltip._source=t,this.openTooltip()},this),S(e,"blur",this.closeTooltip,this))},_setAriaDescribedByOnLayer:function(t){t="function"==typeof t.getElement&&t.getElement();t&&t.setAttribute("aria-describedby",this._tooltip._container.id)},_openTooltip:function(t){var e;this._tooltip&&this._map&&(this._map.dragging&&this._map.dragging.moving()&&!this._openOnceFlag?(this._openOnceFlag=!0,(e=this)._map.once("moveend",function(){e._openOnceFlag=!1,e._openTooltip(t)})):(this._tooltip._source=t.layer||t.target,this.openTooltip(this._tooltip.options.sticky?t.latlng:void 0)))},_moveTooltip:function(t){var e=t.latlng;this._tooltip.options.sticky&&t.originalEvent&&(t=this._map.mouseEventToContainerPoint(t.originalEvent),t=this._map.containerPointToLayerPoint(t),e=this._map.layerPointToLatLng(t)),this._tooltip.setLatLng(e)}}),di.extend({options:{iconSize:[12,12],html:!1,bgPos:null,className:"leaflet-div-icon"},createIcon:function(t){var t=t&&"DIV"===t.tagName?t:document.createElement("div"),e=this.options;return e.html instanceof Element?(me(t),t.appendChild(e.html)):t.innerHTML=!1!==e.html?e.html:"",e.bgPos&&(e=m(e.bgPos),t.style.backgroundPosition=-e.x+"px "+-e.y+"px"),this._setIconStyles(t,"icon"),t},createShadow:function(){return null}}));di.Default=_i;var Ni=o.extend({options:{tileSize:256,opacity:1,updateWhenIdle:b.mobile,updateWhenZooming:!0,updateInterval:200,zIndex:1,bounds:null,minZoom:0,maxZoom:void 0,maxNativeZoom:void 0,minNativeZoom:void 0,noWrap:!1,pane:"tilePane",className:"",keepBuffer:2},initialize:function(t){c(this,t)},onAdd:function(){this._initContainer(),this._levels={},this._tiles={},this._resetView()},beforeAdd:function(t){t._addZoomLimit(this)},onRemove:function(t){this._removeAllTiles(),T(this._container),t._removeZoomLimit(this),this._container=null,this._tileZoom=void 0},bringToFront:function(){return this._map&&(fe(this._container),this._setAutoZIndex(Math.max)),this},bringToBack:function(){return this._map&&(ge(this._container),this._setAutoZIndex(Math.min)),this},getContainer:function(){return this._container},setOpacity:function(t){return this.options.opacity=t,this._updateOpacity(),this},setZIndex:function(t){return this.options.zIndex=t,this._updateZIndex(),this},isLoading:function(){return this._loading},redraw:function(){var t;return this._map&&(this._removeAllTiles(),(t=this._clampZoom(this._map.getZoom()))!==this._tileZoom&&(this._tileZoom=t,this._updateLevels()),this._update()),this},getEvents:function(){var t={viewprereset:this._invalidateAll,viewreset:this._resetView,zoom:this._resetView,moveend:this._onMoveEnd};return this.options.updateWhenIdle||(this._onMove||(this._onMove=j(this._onMoveEnd,this.options.updateInterval,this)),t.move=this._onMove),this._zoomAnimated&&(t.zoomanim=this._animateZoom),t},createTile:function(){return document.createElement("div")},getTileSize:function(){var t=this.options.tileSize;return t instanceof p?t:new p(t,t)},_updateZIndex:function(){this._container&&void 0!==this.options.zIndex&&null!==this.options.zIndex&&(this._container.style.zIndex=this.options.zIndex)},_setAutoZIndex:function(t){for(var e,i=this.getPane().children,n=-t(-1/0,1/0),o=0,s=i.length;o<s;o++)e=i[o].style.zIndex,i[o]!==this._container&&e&&(n=t(n,+e));isFinite(n)&&(this.options.zIndex=n+t(-1,1),this._updateZIndex())},_updateOpacity:function(){if(this._map&&!b.ielt9){C(this._container,this.options.opacity);var t,e=+new Date,i=!1,n=!1;for(t in this._tiles){var o,s=this._tiles[t];s.current&&s.loaded&&(o=Math.min(1,(e-s.loaded)/200),C(s.el,o),o<1?i=!0:(s.active?n=!0:this._onOpaqueTile(s),s.active=!0))}n&&!this._noPrune&&this._pruneTiles(),i&&(r(this._fadeFrame),this._fadeFrame=x(this._updateOpacity,this))}},_onOpaqueTile:u,_initContainer:function(){this._container||(this._container=P("div","leaflet-layer "+(this.options.className||"")),this._updateZIndex(),this.options.opacity<1&&this._updateOpacity(),this.getPane().appendChild(this._container))},_updateLevels:function(){var t=this._tileZoom,e=this.options.maxZoom;if(void 0!==t){for(var i in this._levels)i=Number(i),this._levels[i].el.children.length||i===t?(this._levels[i].el.style.zIndex=e-Math.abs(t-i),this._onUpdateLevel(i)):(T(this._levels[i].el),this._removeTilesAtZoom(i),this._onRemoveLevel(i),delete this._levels[i]);var n=this._levels[t],o=this._map;return n||((n=this._levels[t]={}).el=P("div","leaflet-tile-container leaflet-zoom-animated",this._container),n.el.style.zIndex=e,n.origin=o.project(o.unproject(o.getPixelOrigin()),t).round(),n.zoom=t,this._setZoomTransform(n,o.getCenter(),o.getZoom()),u(n.el.offsetWidth),this._onCreateLevel(n)),this._level=n}},_onUpdateLevel:u,_onRemoveLevel:u,_onCreateLevel:u,_pruneTiles:function(){if(this._map){var t,e,i,n=this._map.getZoom();if(n>this.options.maxZoom||n<this.options.minZoom)this._removeAllTiles();else{for(t in this._tiles)(i=this._tiles[t]).retain=i.current;for(t in this._tiles)(i=this._tiles[t]).current&&!i.active&&(e=i.coords,this._retainParent(e.x,e.y,e.z,e.z-5)||this._retainChildren(e.x,e.y,e.z,e.z+2));for(t in this._tiles)this._tiles[t].retain||this._removeTile(t)}}},_removeTilesAtZoom:function(t){for(var e in this._tiles)this._tiles[e].coords.z===t&&this._removeTile(e)},_removeAllTiles:function(){for(var t in this._tiles)this._removeTile(t)},_invalidateAll:function(){for(var t in this._levels)T(this._levels[t].el),this._onRemoveLevel(Number(t)),delete this._levels[t];this._removeAllTiles(),this._tileZoom=void 0},_retainParent:function(t,e,i,n){var t=Math.floor(t/2),e=Math.floor(e/2),i=i-1,o=new p(+t,+e),o=(o.z=i,this._tileCoordsToKey(o)),o=this._tiles[o];return o&&o.active?o.retain=!0:(o&&o.loaded&&(o.retain=!0),n<i&&this._retainParent(t,e,i,n))},_retainChildren:function(t,e,i,n){for(var o=2*t;o<2*t+2;o++)for(var s=2*e;s<2*e+2;s++){var r=new p(o,s),r=(r.z=i+1,this._tileCoordsToKey(r)),r=this._tiles[r];r&&r.active?r.retain=!0:(r&&r.loaded&&(r.retain=!0),i+1<n&&this._retainChildren(o,s,i+1,n))}},_resetView:function(t){t=t&&(t.pinch||t.flyTo);this._setView(this._map.getCenter(),this._map.getZoom(),t,t)},_animateZoom:function(t){this._setView(t.center,t.zoom,!0,t.noUpdate)},_clampZoom:function(t){var e=this.options;return void 0!==e.minNativeZoom&&t<e.minNativeZoom?e.minNativeZoom:void 0!==e.maxNativeZoom&&e.maxNativeZoom<t?e.maxNativeZoom:t},_setView:function(t,e,i,n){var o=Math.round(e),o=void 0!==this.options.maxZoom&&o>this.options.maxZoom||void 0!==this.options.minZoom&&o<this.options.minZoom?void 0:this._clampZoom(o),s=this.options.updateWhenZooming&&o!==this._tileZoom;n&&!s||(this._tileZoom=o,this._abortLoading&&this._abortLoading(),this._updateLevels(),this._resetGrid(),void 0!==o&&this._update(t),i||this._pruneTiles(),this._noPrune=!!i),this._setZoomTransforms(t,e)},_setZoomTransforms:function(t,e){for(var i in this._levels)this._setZoomTransform(this._levels[i],t,e)},_setZoomTransform:function(t,e,i){var n=this._map.getZoomScale(i,t.zoom),e=t.origin.multiplyBy(n).subtract(this._map._getNewPixelOrigin(e,i)).round();b.any3d?be(t.el,e,n):Z(t.el,e)},_resetGrid:function(){var t=this._map,e=t.options.crs,i=this._tileSize=this.getTileSize(),n=this._tileZoom,o=this._map.getPixelWorldBounds(this._tileZoom);o&&(this._globalTileRange=this._pxBoundsToTileRange(o)),this._wrapX=e.wrapLng&&!this.options.noWrap&&[Math.floor(t.project([0,e.wrapLng[0]],n).x/i.x),Math.ceil(t.project([0,e.wrapLng[1]],n).x/i.y)],this._wrapY=e.wrapLat&&!this.options.noWrap&&[Math.floor(t.project([e.wrapLat[0],0],n).y/i.x),Math.ceil(t.project([e.wrapLat[1],0],n).y/i.y)]},_onMoveEnd:function(){this._map&&!this._map._animatingZoom&&this._update()},_getTiledPixelBounds:function(t){var e=this._map,i=e._animatingZoom?Math.max(e._animateToZoom,e.getZoom()):e.getZoom(),i=e.getZoomScale(i,this._tileZoom),t=e.project(t,this._tileZoom).floor(),e=e.getSize().divideBy(2*i);return new f(t.subtract(e),t.add(e))},_update:function(t){var e=this._map;if(e){var i=this._clampZoom(e.getZoom());if(void 0===t&&(t=e.getCenter()),void 0!==this._tileZoom){var n,e=this._getTiledPixelBounds(t),o=this._pxBoundsToTileRange(e),s=o.getCenter(),r=[],e=this.options.keepBuffer,a=new f(o.getBottomLeft().subtract([e,-e]),o.getTopRight().add([e,-e]));if(!(isFinite(o.min.x)&&isFinite(o.min.y)&&isFinite(o.max.x)&&isFinite(o.max.y)))throw new Error("Attempted to load an infinite number of tiles");for(n in this._tiles){var h=this._tiles[n].coords;h.z===this._tileZoom&&a.contains(new p(h.x,h.y))||(this._tiles[n].current=!1)}if(1<Math.abs(i-this._tileZoom))this._setView(t,i);else{for(var l=o.min.y;l<=o.max.y;l++)for(var u=o.min.x;u<=o.max.x;u++){var c,d=new p(u,l);d.z=this._tileZoom,this._isValidTile(d)&&((c=this._tiles[this._tileCoordsToKey(d)])?c.current=!0:r.push(d))}if(r.sort(function(t,e){return t.distanceTo(s)-e.distanceTo(s)}),0!==r.length){this._loading||(this._loading=!0,this.fire("loading"));for(var _=document.createDocumentFragment(),u=0;u<r.length;u++)this._addTile(r[u],_);this._level.el.appendChild(_)}}}}},_isValidTile:function(t){var e=this._map.options.crs;if(!e.infinite){var i=this._globalTileRange;if(!e.wrapLng&&(t.x<i.min.x||t.x>i.max.x)||!e.wrapLat&&(t.y<i.min.y||t.y>i.max.y))return!1}return!this.options.bounds||(e=this._tileCoordsToBounds(t),g(this.options.bounds).overlaps(e))},_keyToBounds:function(t){return this._tileCoordsToBounds(this._keyToTileCoords(t))},_tileCoordsToNwSe:function(t){var e=this._map,i=this.getTileSize(),n=t.scaleBy(i),i=n.add(i);return[e.unproject(n,t.z),e.unproject(i,t.z)]},_tileCoordsToBounds:function(t){t=this._tileCoordsToNwSe(t),t=new s(t[0],t[1]);return t=this.options.noWrap?t:this._map.wrapLatLngBounds(t)},_tileCoordsToKey:function(t){return t.x+":"+t.y+":"+t.z},_keyToTileCoords:function(t){var t=t.split(":"),e=new p(+t[0],+t[1]);return e.z=+t[2],e},_removeTile:function(t){var e=this._tiles[t];e&&(T(e.el),delete this._tiles[t],this.fire("tileunload",{tile:e.el,coords:this._keyToTileCoords(t)}))},_initTile:function(t){M(t,"leaflet-tile");var e=this.getTileSize();t.style.width=e.x+"px",t.style.height=e.y+"px",t.onselectstart=u,t.onmousemove=u,b.ielt9&&this.options.opacity<1&&C(t,this.options.opacity)},_addTile:function(t,e){var i=this._getTilePos(t),n=this._tileCoordsToKey(t),o=this.createTile(this._wrapCoords(t),a(this._tileReady,this,t));this._initTile(o),this.createTile.length<2&&x(a(this._tileReady,this,t,null,o)),Z(o,i),this._tiles[n]={el:o,coords:t,current:!0},e.appendChild(o),this.fire("tileloadstart",{tile:o,coords:t})},_tileReady:function(t,e,i){e&&this.fire("tileerror",{error:e,tile:i,coords:t});var n=this._tileCoordsToKey(t);(i=this._tiles[n])&&(i.loaded=+new Date,this._map._fadeAnimated?(C(i.el,0),r(this._fadeFrame),this._fadeFrame=x(this._updateOpacity,this)):(i.active=!0,this._pruneTiles()),e||(M(i.el,"leaflet-tile-loaded"),this.fire("tileload",{tile:i.el,coords:t})),this._noTilesToLoad()&&(this._loading=!1,this.fire("load"),b.ielt9||!this._map._fadeAnimated?x(this._pruneTiles,this):setTimeout(a(this._pruneTiles,this),250)))},_getTilePos:function(t){return t.scaleBy(this.getTileSize()).subtract(this._level.origin)},_wrapCoords:function(t){var e=new p(this._wrapX?H(t.x,this._wrapX):t.x,this._wrapY?H(t.y,this._wrapY):t.y);return e.z=t.z,e},_pxBoundsToTileRange:function(t){var e=this.getTileSize();return new f(t.min.unscaleBy(e).floor(),t.max.unscaleBy(e).ceil().subtract([1,1]))},_noTilesToLoad:function(){for(var t in this._tiles)if(!this._tiles[t].loaded)return!1;return!0}});var Di=Ni.extend({options:{minZoom:0,maxZoom:18,subdomains:"abc",errorTileUrl:"",zoomOffset:0,tms:!1,zoomReverse:!1,detectRetina:!1,crossOrigin:!1,referrerPolicy:!1},initialize:function(t,e){this._url=t,(e=c(this,e)).detectRetina&&b.retina&&0<e.maxZoom?(e.tileSize=Math.floor(e.tileSize/2),e.zoomReverse?(e.zoomOffset--,e.minZoom=Math.min(e.maxZoom,e.minZoom+1)):(e.zoomOffset++,e.maxZoom=Math.max(e.minZoom,e.maxZoom-1)),e.minZoom=Math.max(0,e.minZoom)):e.zoomReverse?e.minZoom=Math.min(e.maxZoom,e.minZoom):e.maxZoom=Math.max(e.minZoom,e.maxZoom),"string"==typeof e.subdomains&&(e.subdomains=e.subdomains.split("")),this.on("tileunload",this._onTileRemove)},setUrl:function(t,e){return this._url===t&&void 0===e&&(e=!0),this._url=t,e||this.redraw(),this},createTile:function(t,e){var i=document.createElement("img");return S(i,"load",a(this._tileOnLoad,this,e,i)),S(i,"error",a(this._tileOnError,this,e,i)),!this.options.crossOrigin&&""!==this.options.crossOrigin||(i.crossOrigin=!0===this.options.crossOrigin?"":this.options.crossOrigin),"string"==typeof this.options.referrerPolicy&&(i.referrerPolicy=this.options.referrerPolicy),i.alt="",i.src=this.getTileUrl(t),i},getTileUrl:function(t){var e={r:b.retina?"@2x":"",s:this._getSubdomain(t),x:t.x,y:t.y,z:this._getZoomForUrl()};return this._map&&!this._map.options.crs.infinite&&(t=this._globalTileRange.max.y-t.y,this.options.tms&&(e.y=t),e["-y"]=t),q(this._url,l(e,this.options))},_tileOnLoad:function(t,e){b.ielt9?setTimeout(a(t,this,null,e),0):t(null,e)},_tileOnError:function(t,e,i){var n=this.options.errorTileUrl;n&&e.getAttribute("src")!==n&&(e.src=n),t(i,e)},_onTileRemove:function(t){t.tile.onload=null},_getZoomForUrl:function(){var t=this._tileZoom,e=this.options.maxZoom;return(t=this.options.zoomReverse?e-t:t)+this.options.zoomOffset},_getSubdomain:function(t){t=Math.abs(t.x+t.y)%this.options.subdomains.length;return this.options.subdomains[t]},_abortLoading:function(){var t,e,i;for(t in this._tiles)this._tiles[t].coords.z!==this._tileZoom&&((i=this._tiles[t].el).onload=u,i.onerror=u,i.complete||(i.src=K,e=this._tiles[t].coords,T(i),delete this._tiles[t],this.fire("tileabort",{tile:i,coords:e})))},_removeTile:function(t){var e=this._tiles[t];if(e)return e.el.setAttribute("src",K),Ni.prototype._removeTile.call(this,t)},_tileReady:function(t,e,i){if(this._map&&(!i||i.getAttribute("src")!==K))return Ni.prototype._tileReady.call(this,t,e,i)}});function ji(t,e){return new Di(t,e)}var Hi=Di.extend({defaultWmsParams:{service:"WMS",request:"GetMap",layers:"",styles:"",format:"image/jpeg",transparent:!1,version:"1.1.1"},options:{crs:null,uppercase:!1},initialize:function(t,e){this._url=t;var i,n=l({},this.defaultWmsParams);for(i in e)i in this.options||(n[i]=e[i]);var t=(e=c(this,e)).detectRetina&&b.retina?2:1,o=this.getTileSize();n.width=o.x*t,n.height=o.y*t,this.wmsParams=n},onAdd:function(t){this._crs=this.options.crs||t.options.crs,this._wmsVersion=parseFloat(this.wmsParams.version);var e=1.3<=this._wmsVersion?"crs":"srs";this.wmsParams[e]=this._crs.code,Di.prototype.onAdd.call(this,t)},getTileUrl:function(t){var e=this._tileCoordsToNwSe(t),i=this._crs,i=_(i.project(e[0]),i.project(e[1])),e=i.min,i=i.max,e=(1.3<=this._wmsVersion&&this._crs===li?[e.y,e.x,i.y,i.x]:[e.x,e.y,i.x,i.y]).join(","),i=Di.prototype.getTileUrl.call(this,t);return i+U(this.wmsParams,i,this.options.uppercase)+(this.options.uppercase?"&BBOX=":"&bbox=")+e},setParams:function(t,e){return l(this.wmsParams,t),e||this.redraw(),this}});Di.WMS=Hi,ji.wms=function(t,e){return new Hi(t,e)};var Wi=o.extend({options:{padding:.1},initialize:function(t){c(this,t),h(this),this._layers=this._layers||{}},onAdd:function(){this._container||(this._initContainer(),M(this._container,"leaflet-zoom-animated")),this.getPane().appendChild(this._container),this._update(),this.on("update",this._updatePaths,this)},onRemove:function(){this.off("update",this._updatePaths,this),this._destroyContainer()},getEvents:function(){var t={viewreset:this._reset,zoom:this._onZoom,moveend:this._update,zoomend:this._onZoomEnd};return this._zoomAnimated&&(t.zoomanim=this._onAnimZoom),t},_onAnimZoom:function(t){this._updateTransform(t.center,t.zoom)},_onZoom:function(){this._updateTransform(this._map.getCenter(),this._map.getZoom())},_updateTransform:function(t,e){var i=this._map.getZoomScale(e,this._zoom),n=this._map.getSize().multiplyBy(.5+this.options.padding),o=this._map.project(this._center,e),n=n.multiplyBy(-i).add(o).subtract(this._map._getNewPixelOrigin(t,e));b.any3d?be(this._container,n,i):Z(this._container,n)},_reset:function(){for(var t in this._update(),this._updateTransform(this._center,this._zoom),this._layers)this._layers[t]._reset()},_onZoomEnd:function(){for(var t in this._layers)this._layers[t]._project()},_updatePaths:function(){for(var t in this._layers)this._layers[t]._update()},_update:function(){var t=this.options.padding,e=this._map.getSize(),i=this._map.containerPointToLayerPoint(e.multiplyBy(-t)).round();this._bounds=new f(i,i.add(e.multiplyBy(1+2*t)).round()),this._center=this._map.getCenter(),this._zoom=this._map.getZoom()}}),Fi=Wi.extend({options:{tolerance:0},getEvents:function(){var t=Wi.prototype.getEvents.call(this);return t.viewprereset=this._onViewPreReset,t},_onViewPreReset:function(){this._postponeUpdatePaths=!0},onAdd:function(){Wi.prototype.onAdd.call(this),this._draw()},_initContainer:function(){var t=this._container=document.createElement("canvas");S(t,"mousemove",this._onMouseMove,this),S(t,"click dblclick mousedown mouseup contextmenu",this._onClick,this),S(t,"mouseout",this._handleMouseOut,this),t._leaflet_disable_events=!0,this._ctx=t.getContext("2d")},_destroyContainer:function(){r(this._redrawRequest),delete this._ctx,T(this._container),k(this._container),delete this._container},_updatePaths:function(){if(!this._postponeUpdatePaths){for(var t in this._redrawBounds=null,this._layers)this._layers[t]._update();this._redraw()}},_update:function(){var t,e,i,n;this._map._animatingZoom&&this._bounds||(Wi.prototype._update.call(this),t=this._bounds,e=this._container,i=t.getSize(),n=b.retina?2:1,Z(e,t.min),e.width=n*i.x,e.height=n*i.y,e.style.width=i.x+"px",e.style.height=i.y+"px",b.retina&&this._ctx.scale(2,2),this._ctx.translate(-t.min.x,-t.min.y),this.fire("update"))},_reset:function(){Wi.prototype._reset.call(this),this._postponeUpdatePaths&&(this._postponeUpdatePaths=!1,this._updatePaths())},_initPath:function(t){this._updateDashArray(t);t=(this._layers[h(t)]=t)._order={layer:t,prev:this._drawLast,next:null};this._drawLast&&(this._drawLast.next=t),this._drawLast=t,this._drawFirst=this._drawFirst||this._drawLast},_addPath:function(t){this._requestRedraw(t)},_removePath:function(t){var e=t._order,i=e.next,e=e.prev;i?i.prev=e:this._drawLast=e,e?e.next=i:this._drawFirst=i,delete t._order,delete this._layers[h(t)],this._requestRedraw(t)},_updatePath:function(t){this._extendRedrawBounds(t),t._project(),t._update(),this._requestRedraw(t)},_updateStyle:function(t){this._updateDashArray(t),this._requestRedraw(t)},_updateDashArray:function(t){if("string"==typeof t.options.dashArray){for(var e,i=t.options.dashArray.split(/[, ]+/),n=[],o=0;o<i.length;o++){if(e=Number(i[o]),isNaN(e))return;n.push(e)}t.options._dashArray=n}else t.options._dashArray=t.options.dashArray},_requestRedraw:function(t){this._map&&(this._extendRedrawBounds(t),this._redrawRequest=this._redrawRequest||x(this._redraw,this))},_extendRedrawBounds:function(t){var e;t._pxBounds&&(e=(t.options.weight||0)+1,this._redrawBounds=this._redrawBounds||new f,this._redrawBounds.extend(t._pxBounds.min.subtract([e,e])),this._redrawBounds.extend(t._pxBounds.max.add([e,e])))},_redraw:function(){this._redrawRequest=null,this._redrawBounds&&(this._redrawBounds.min._floor(),this._redrawBounds.max._ceil()),this._clear(),this._draw(),this._redrawBounds=null},_clear:function(){var t,e=this._redrawBounds;e?(t=e.getSize(),this._ctx.clearRect(e.min.x,e.min.y,t.x,t.y)):(this._ctx.save(),this._ctx.setTransform(1,0,0,1,0,0),this._ctx.clearRect(0,0,this._container.width,this._container.height),this._ctx.restore())},_draw:function(){var t,e,i=this._redrawBounds;this._ctx.save(),i&&(e=i.getSize(),this._ctx.beginPath(),this._ctx.rect(i.min.x,i.min.y,e.x,e.y),this._ctx.clip()),this._drawing=!0;for(var n=this._drawFirst;n;n=n.next)t=n.layer,(!i||t._pxBounds&&t._pxBounds.intersects(i))&&t._updatePath();this._drawing=!1,this._ctx.restore()},_updatePoly:function(t,e){if(this._drawing){var i,n,o,s,r=t._parts,a=r.length,h=this._ctx;if(a){for(h.beginPath(),i=0;i<a;i++){for(n=0,o=r[i].length;n<o;n++)s=r[i][n],h[n?"lineTo":"moveTo"](s.x,s.y);e&&h.closePath()}this._fillStroke(h,t)}}},_updateCircle:function(t){var e,i,n,o;this._drawing&&!t._empty()&&(e=t._point,i=this._ctx,n=Math.max(Math.round(t._radius),1),1!=(o=(Math.max(Math.round(t._radiusY),1)||n)/n)&&(i.save(),i.scale(1,o)),i.beginPath(),i.arc(e.x,e.y/o,n,0,2*Math.PI,!1),1!=o&&i.restore(),this._fillStroke(i,t))},_fillStroke:function(t,e){var i=e.options;i.fill&&(t.globalAlpha=i.fillOpacity,t.fillStyle=i.fillColor||i.color,t.fill(i.fillRule||"evenodd")),i.stroke&&0!==i.weight&&(t.setLineDash&&t.setLineDash(e.options&&e.options._dashArray||[]),t.globalAlpha=i.opacity,t.lineWidth=i.weight,t.strokeStyle=i.color,t.lineCap=i.lineCap,t.lineJoin=i.lineJoin,t.stroke())},_onClick:function(t){for(var e,i,n=this._map.mouseEventToLayerPoint(t),o=this._drawFirst;o;o=o.next)(e=o.layer).options.interactive&&e._containsPoint(n)&&(("click"===t.type||"preclick"===t.type)&&this._map._draggableMoved(e)||(i=e));this._fireEvent(!!i&&[i],t)},_onMouseMove:function(t){var e;!this._map||this._map.dragging.moving()||this._map._animatingZoom||(e=this._map.mouseEventToLayerPoint(t),this._handleMouseHover(t,e))},_handleMouseOut:function(t){var e=this._hoveredLayer;e&&(z(this._container,"leaflet-interactive"),this._fireEvent([e],t,"mouseout"),this._hoveredLayer=null,this._mouseHoverThrottled=!1)},_handleMouseHover:function(t,e){if(!this._mouseHoverThrottled){for(var i,n,o=this._drawFirst;o;o=o.next)(i=o.layer).options.interactive&&i._containsPoint(e)&&(n=i);n!==this._hoveredLayer&&(this._handleMouseOut(t),n&&(M(this._container,"leaflet-interactive"),this._fireEvent([n],t,"mouseover"),this._hoveredLayer=n)),this._fireEvent(!!this._hoveredLayer&&[this._hoveredLayer],t),this._mouseHoverThrottled=!0,setTimeout(a(function(){this._mouseHoverThrottled=!1},this),32)}},_fireEvent:function(t,e,i){this._map._fireDOMEvent(e,i||e.type,t)},_bringToFront:function(t){var e,i,n=t._order;n&&(e=n.next,i=n.prev,e&&((e.prev=i)?i.next=e:e&&(this._drawFirst=e),n.prev=this._drawLast,(this._drawLast.next=n).next=null,this._drawLast=n,this._requestRedraw(t)))},_bringToBack:function(t){var e,i,n=t._order;n&&(e=n.next,(i=n.prev)&&((i.next=e)?e.prev=i:i&&(this._drawLast=i),n.prev=null,n.next=this._drawFirst,this._drawFirst.prev=n,this._drawFirst=n,this._requestRedraw(t)))}});function Ui(t){return b.canvas?new Fi(t):null}var Vi=function(){try{return document.namespaces.add("lvml","urn:schemas-microsoft-com:vml"),function(t){return document.createElement("<lvml:"+t+' class="lvml">')}}catch(t){}return function(t){return document.createElement("<"+t+' xmlns="urn:schemas-microsoft.com:vml" class="lvml">')}}(),zt={_initContainer:function(){this._container=P("div","leaflet-vml-container")},_update:function(){this._map._animatingZoom||(Wi.prototype._update.call(this),this.fire("update"))},_initPath:function(t){var e=t._container=Vi("shape");M(e,"leaflet-vml-shape "+(this.options.className||"")),e.coordsize="1 1",t._path=Vi("path"),e.appendChild(t._path),this._updateStyle(t),this._layers[h(t)]=t},_addPath:function(t){var e=t._container;this._container.appendChild(e),t.options.interactive&&t.addInteractiveTarget(e)},_removePath:function(t){var e=t._container;T(e),t.removeInteractiveTarget(e),delete this._layers[h(t)]},_updateStyle:function(t){var e=t._stroke,i=t._fill,n=t.options,o=t._container;o.stroked=!!n.stroke,o.filled=!!n.fill,n.stroke?(e=e||(t._stroke=Vi("stroke")),o.appendChild(e),e.weight=n.weight+"px",e.color=n.color,e.opacity=n.opacity,n.dashArray?e.dashStyle=d(n.dashArray)?n.dashArray.join(" "):n.dashArray.replace(/( *, *)/g," "):e.dashStyle="",e.endcap=n.lineCap.replace("butt","flat"),e.joinstyle=n.lineJoin):e&&(o.removeChild(e),t._stroke=null),n.fill?(i=i||(t._fill=Vi("fill")),o.appendChild(i),i.color=n.fillColor||n.color,i.opacity=n.fillOpacity):i&&(o.removeChild(i),t._fill=null)},_updateCircle:function(t){var e=t._point.round(),i=Math.round(t._radius),n=Math.round(t._radiusY||i);this._setPath(t,t._empty()?"M0 0":"AL "+e.x+","+e.y+" "+i+","+n+" 0,23592600")},_setPath:function(t,e){t._path.v=e},_bringToFront:function(t){fe(t._container)},_bringToBack:function(t){ge(t._container)}},qi=b.vml?Vi:ct,Gi=Wi.extend({_initContainer:function(){this._container=qi("svg"),this._container.setAttribute("pointer-events","none"),this._rootGroup=qi("g"),this._container.appendChild(this._rootGroup)},_destroyContainer:function(){T(this._container),k(this._container),delete this._container,delete this._rootGroup,delete this._svgSize},_update:function(){var t,e,i;this._map._animatingZoom&&this._bounds||(Wi.prototype._update.call(this),e=(t=this._bounds).getSize(),i=this._container,this._svgSize&&this._svgSize.equals(e)||(this._svgSize=e,i.setAttribute("width",e.x),i.setAttribute("height",e.y)),Z(i,t.min),i.setAttribute("viewBox",[t.min.x,t.min.y,e.x,e.y].join(" ")),this.fire("update"))},_initPath:function(t){var e=t._path=qi("path");t.options.className&&M(e,t.options.className),t.options.interactive&&M(e,"leaflet-interactive"),this._updateStyle(t),this._layers[h(t)]=t},_addPath:function(t){this._rootGroup||this._initContainer(),this._rootGroup.appendChild(t._path),t.addInteractiveTarget(t._path)},_removePath:function(t){T(t._path),t.removeInteractiveTarget(t._path),delete this._layers[h(t)]},_updatePath:function(t){t._project(),t._update()},_updateStyle:function(t){var e=t._path,t=t.options;e&&(t.stroke?(e.setAttribute("stroke",t.color),e.setAttribute("stroke-opacity",t.opacity),e.setAttribute("stroke-width",t.weight),e.setAttribute("stroke-linecap",t.lineCap),e.setAttribute("stroke-linejoin",t.lineJoin),t.dashArray?e.setAttribute("stroke-dasharray",t.dashArray):e.removeAttribute("stroke-dasharray"),t.dashOffset?e.setAttribute("stroke-dashoffset",t.dashOffset):e.removeAttribute("stroke-dashoffset")):e.setAttribute("stroke","none"),t.fill?(e.setAttribute("fill",t.fillColor||t.color),e.setAttribute("fill-opacity",t.fillOpacity),e.setAttribute("fill-rule",t.fillRule||"evenodd")):e.setAttribute("fill","none"))},_updatePoly:function(t,e){this._setPath(t,dt(t._parts,e))},_updateCircle:function(t){var e=t._point,i=Math.max(Math.round(t._radius),1),n="a"+i+","+(Math.max(Math.round(t._radiusY),1)||i)+" 0 1,0 ",e=t._empty()?"M0 0":"M"+(e.x-i)+","+e.y+n+2*i+",0 "+n+2*-i+",0 ";this._setPath(t,e)},_setPath:function(t,e){t._path.setAttribute("d",e)},_bringToFront:function(t){fe(t._path)},_bringToBack:function(t){ge(t._path)}});function Ki(t){return b.svg||b.vml?new Gi(t):null}b.vml&&Gi.include(zt),A.include({getRenderer:function(t){t=(t=t.options.renderer||this._getPaneRenderer(t.options.pane)||this.options.renderer||this._renderer)||(this._renderer=this._createRenderer());return this.hasLayer(t)||this.addLayer(t),t},_getPaneRenderer:function(t){var e;return"overlayPane"!==t&&void 0!==t&&(void 0===(e=this._paneRenderers[t])&&(e=this._createRenderer({pane:t}),this._paneRenderers[t]=e),e)},_createRenderer:function(t){return this.options.preferCanvas&&Ui(t)||Ki(t)}});var Yi=xi.extend({initialize:function(t,e){xi.prototype.initialize.call(this,this._boundsToLatLngs(t),e)},setBounds:function(t){return this.setLatLngs(this._boundsToLatLngs(t))},_boundsToLatLngs:function(t){return[(t=g(t)).getSouthWest(),t.getNorthWest(),t.getNorthEast(),t.getSouthEast()]}});Gi.create=qi,Gi.pointsToPath=dt,wi.geometryToLayer=bi,wi.coordsToLatLng=Li,wi.coordsToLatLngs=Ti,wi.latLngToCoords=Mi,wi.latLngsToCoords=zi,wi.getFeature=Ci,wi.asFeature=Zi,A.mergeOptions({boxZoom:!0});var _t=n.extend({initialize:function(t){this._map=t,this._container=t._container,this._pane=t._panes.overlayPane,this._resetStateTimeout=0,t.on("unload",this._destroy,this)},addHooks:function(){S(this._container,"mousedown",this._onMouseDown,this)},removeHooks:function(){k(this._container,"mousedown",this._onMouseDown,this)},moved:function(){return this._moved},_destroy:function(){T(this._pane),delete this._pane},_resetState:function(){this._resetStateTimeout=0,this._moved=!1},_clearDeferredResetState:function(){0!==this._resetStateTimeout&&(clearTimeout(this._resetStateTimeout),this._resetStateTimeout=0)},_onMouseDown:function(t){if(!t.shiftKey||1!==t.which&&1!==t.button)return!1;this._clearDeferredResetState(),this._resetState(),re(),Le(),this._startPoint=this._map.mouseEventToContainerPoint(t),S(document,{contextmenu:Re,mousemove:this._onMouseMove,mouseup:this._onMouseUp,keydown:this._onKeyDown},this)},_onMouseMove:function(t){this._moved||(this._moved=!0,this._box=P("div","leaflet-zoom-box",this._container),M(this._container,"leaflet-crosshair"),this._map.fire("boxzoomstart")),this._point=this._map.mouseEventToContainerPoint(t);var t=new f(this._point,this._startPoint),e=t.getSize();Z(this._box,t.min),this._box.style.width=e.x+"px",this._box.style.height=e.y+"px"},_finish:function(){this._moved&&(T(this._box),z(this._container,"leaflet-crosshair")),ae(),Te(),k(document,{contextmenu:Re,mousemove:this._onMouseMove,mouseup:this._onMouseUp,keydown:this._onKeyDown},this)},_onMouseUp:function(t){1!==t.which&&1!==t.button||(this._finish(),this._moved&&(this._clearDeferredResetState(),this._resetStateTimeout=setTimeout(a(this._resetState,this),0),t=new s(this._map.containerPointToLatLng(this._startPoint),this._map.containerPointToLatLng(this._point)),this._map.fitBounds(t).fire("boxzoomend",{boxZoomBounds:t})))},_onKeyDown:function(t){27===t.keyCode&&(this._finish(),this._clearDeferredResetState(),this._resetState())}}),Ct=(A.addInitHook("addHandler","boxZoom",_t),A.mergeOptions({doubleClickZoom:!0}),n.extend({addHooks:function(){this._map.on("dblclick",this._onDoubleClick,this)},removeHooks:function(){this._map.off("dblclick",this._onDoubleClick,this)},_onDoubleClick:function(t){var e=this._map,i=e.getZoom(),n=e.options.zoomDelta,i=t.originalEvent.shiftKey?i-n:i+n;"center"===e.options.doubleClickZoom?e.setZoom(i):e.setZoomAround(t.containerPoint,i)}})),Zt=(A.addInitHook("addHandler","doubleClickZoom",Ct),A.mergeOptions({dragging:!0,inertia:!0,inertiaDeceleration:3400,inertiaMaxSpeed:1/0,easeLinearity:.2,worldCopyJump:!1,maxBoundsViscosity:0}),n.extend({addHooks:function(){var t;this._draggable||(t=this._map,this._draggable=new Xe(t._mapPane,t._container),this._draggable.on({dragstart:this._onDragStart,drag:this._onDrag,dragend:this._onDragEnd},this),this._draggable.on("predrag",this._onPreDragLimit,this),t.options.worldCopyJump&&(this._draggable.on("predrag",this._onPreDragWrap,this),t.on("zoomend",this._onZoomEnd,this),t.whenReady(this._onZoomEnd,this))),M(this._map._container,"leaflet-grab leaflet-touch-drag"),this._draggable.enable(),this._positions=[],this._times=[]},removeHooks:function(){z(this._map._container,"leaflet-grab"),z(this._map._container,"leaflet-touch-drag"),this._draggable.disable()},moved:function(){return this._draggable&&this._draggable._moved},moving:function(){return this._draggable&&this._draggable._moving},_onDragStart:function(){var t,e=this._map;e._stop(),this._map.options.maxBounds&&this._map.options.maxBoundsViscosity?(t=g(this._map.options.maxBounds),this._offsetLimit=_(this._map.latLngToContainerPoint(t.getNorthWest()).multiplyBy(-1),this._map.latLngToContainerPoint(t.getSouthEast()).multiplyBy(-1).add(this._map.getSize())),this._viscosity=Math.min(1,Math.max(0,this._map.options.maxBoundsViscosity))):this._offsetLimit=null,e.fire("movestart").fire("dragstart"),e.options.inertia&&(this._positions=[],this._times=[])},_onDrag:function(t){var e,i;this._map.options.inertia&&(e=this._lastTime=+new Date,i=this._lastPos=this._draggable._absPos||this._draggable._newPos,this._positions.push(i),this._times.push(e),this._prunePositions(e)),this._map.fire("move",t).fire("drag",t)},_prunePositions:function(t){for(;1<this._positions.length&&50<t-this._times[0];)this._positions.shift(),this._times.shift()},_onZoomEnd:function(){var t=this._map.getSize().divideBy(2),e=this._map.latLngToLayerPoint([0,0]);this._initialWorldOffset=e.subtract(t).x,this._worldWidth=this._map.getPixelWorldBounds().getSize().x},_viscousLimit:function(t,e){return t-(t-e)*this._viscosity},_onPreDragLimit:function(){var t,e;this._viscosity&&this._offsetLimit&&(t=this._draggable._newPos.subtract(this._draggable._startPos),e=this._offsetLimit,t.x<e.min.x&&(t.x=this._viscousLimit(t.x,e.min.x)),t.y<e.min.y&&(t.y=this._viscousLimit(t.y,e.min.y)),t.x>e.max.x&&(t.x=this._viscousLimit(t.x,e.max.x)),t.y>e.max.y&&(t.y=this._viscousLimit(t.y,e.max.y)),this._draggable._newPos=this._draggable._startPos.add(t))},_onPreDragWrap:function(){var t=this._worldWidth,e=Math.round(t/2),i=this._initialWorldOffset,n=this._draggable._newPos.x,o=(n-e+i)%t+e-i,n=(n+e+i)%t-e-i,t=Math.abs(o+i)<Math.abs(n+i)?o:n;this._draggable._absPos=this._draggable._newPos.clone(),this._draggable._newPos.x=t},_onDragEnd:function(t){var e,i,n,o,s=this._map,r=s.options,a=!r.inertia||t.noInertia||this._times.length<2;s.fire("dragend",t),!a&&(this._prunePositions(+new Date),t=this._lastPos.subtract(this._positions[0]),a=(this._lastTime-this._times[0])/1e3,e=r.easeLinearity,a=(t=t.multiplyBy(e/a)).distanceTo([0,0]),i=Math.min(r.inertiaMaxSpeed,a),t=t.multiplyBy(i/a),n=i/(r.inertiaDeceleration*e),(o=t.multiplyBy(-n/2).round()).x||o.y)?(o=s._limitOffset(o,s.options.maxBounds),x(function(){s.panBy(o,{duration:n,easeLinearity:e,noMoveStart:!0,animate:!0})})):s.fire("moveend")}})),St=(A.addInitHook("addHandler","dragging",Zt),A.mergeOptions({keyboard:!0,keyboardPanDelta:80}),n.extend({keyCodes:{left:[37],right:[39],down:[40],up:[38],zoomIn:[187,107,61,171],zoomOut:[189,109,54,173]},initialize:function(t){this._map=t,this._setPanDelta(t.options.keyboardPanDelta),this._setZoomDelta(t.options.zoomDelta)},addHooks:function(){var t=this._map._container;t.tabIndex<=0&&(t.tabIndex="0"),S(t,{focus:this._onFocus,blur:this._onBlur,mousedown:this._onMouseDown},this),this._map.on({focus:this._addHooks,blur:this._removeHooks},this)},removeHooks:function(){this._removeHooks(),k(this._map._container,{focus:this._onFocus,blur:this._onBlur,mousedown:this._onMouseDown},this),this._map.off({focus:this._addHooks,blur:this._removeHooks},this)},_onMouseDown:function(){var t,e,i;this._focused||(i=document.body,t=document.documentElement,e=i.scrollTop||t.scrollTop,i=i.scrollLeft||t.scrollLeft,this._map._container.focus(),window.scrollTo(i,e))},_onFocus:function(){this._focused=!0,this._map.fire("focus")},_onBlur:function(){this._focused=!1,this._map.fire("blur")},_setPanDelta:function(t){for(var e=this._panKeys={},i=this.keyCodes,n=0,o=i.left.length;n<o;n++)e[i.left[n]]=[-1*t,0];for(n=0,o=i.right.length;n<o;n++)e[i.right[n]]=[t,0];for(n=0,o=i.down.length;n<o;n++)e[i.down[n]]=[0,t];for(n=0,o=i.up.length;n<o;n++)e[i.up[n]]=[0,-1*t]},_setZoomDelta:function(t){for(var e=this._zoomKeys={},i=this.keyCodes,n=0,o=i.zoomIn.length;n<o;n++)e[i.zoomIn[n]]=t;for(n=0,o=i.zoomOut.length;n<o;n++)e[i.zoomOut[n]]=-t},_addHooks:function(){S(document,"keydown",this._onKeyDown,this)},_removeHooks:function(){k(document,"keydown",this._onKeyDown,this)},_onKeyDown:function(t){if(!(t.altKey||t.ctrlKey||t.metaKey)){var e,i,n=t.keyCode,o=this._map;if(n in this._panKeys)o._panAnim&&o._panAnim._inProgress||(i=this._panKeys[n],t.shiftKey&&(i=m(i).multiplyBy(3)),o.options.maxBounds&&(i=o._limitOffset(m(i),o.options.maxBounds)),o.options.worldCopyJump?(e=o.wrapLatLng(o.unproject(o.project(o.getCenter()).add(i))),o.panTo(e)):o.panBy(i));else if(n in this._zoomKeys)o.setZoom(o.getZoom()+(t.shiftKey?3:1)*this._zoomKeys[n]);else{if(27!==n||!o._popup||!o._popup.options.closeOnEscapeKey)return;o.closePopup()}Re(t)}}})),Et=(A.addInitHook("addHandler","keyboard",St),A.mergeOptions({scrollWheelZoom:!0,wheelDebounceTime:40,wheelPxPerZoomLevel:60}),n.extend({addHooks:function(){S(this._map._container,"wheel",this._onWheelScroll,this),this._delta=0},removeHooks:function(){k(this._map._container,"wheel",this._onWheelScroll,this)},_onWheelScroll:function(t){var e=He(t),i=this._map.options.wheelDebounceTime,e=(this._delta+=e,this._lastMousePos=this._map.mouseEventToContainerPoint(t),this._startTime||(this._startTime=+new Date),Math.max(i-(+new Date-this._startTime),0));clearTimeout(this._timer),this._timer=setTimeout(a(this._performZoom,this),e),Re(t)},_performZoom:function(){var t=this._map,e=t.getZoom(),i=this._map.options.zoomSnap||0,n=(t._stop(),this._delta/(4*this._map.options.wheelPxPerZoomLevel)),n=4*Math.log(2/(1+Math.exp(-Math.abs(n))))/Math.LN2,i=i?Math.ceil(n/i)*i:n,n=t._limitZoom(e+(0<this._delta?i:-i))-e;this._delta=0,this._startTime=null,n&&("center"===t.options.scrollWheelZoom?t.setZoom(e+n):t.setZoomAround(this._lastMousePos,e+n))}})),kt=(A.addInitHook("addHandler","scrollWheelZoom",Et),A.mergeOptions({tapHold:b.touchNative&&b.safari&&b.mobile,tapTolerance:15}),n.extend({addHooks:function(){S(this._map._container,"touchstart",this._onDown,this)},removeHooks:function(){k(this._map._container,"touchstart",this._onDown,this)},_onDown:function(t){var e;clearTimeout(this._holdTimeout),1===t.touches.length&&(e=t.touches[0],this._startPos=this._newPos=new p(e.clientX,e.clientY),this._holdTimeout=setTimeout(a(function(){this._cancel(),this._isTapValid()&&(S(document,"touchend",O),S(document,"touchend touchcancel",this._cancelClickPrevent),this._simulateEvent("contextmenu",e))},this),600),S(document,"touchend touchcancel contextmenu",this._cancel,this),S(document,"touchmove",this._onMove,this))},_cancelClickPrevent:function t(){k(document,"touchend",O),k(document,"touchend touchcancel",t)},_cancel:function(){clearTimeout(this._holdTimeout),k(document,"touchend touchcancel contextmenu",this._cancel,this),k(document,"touchmove",this._onMove,this)},_onMove:function(t){t=t.touches[0];this._newPos=new p(t.clientX,t.clientY)},_isTapValid:function(){return this._newPos.distanceTo(this._startPos)<=this._map.options.tapTolerance},_simulateEvent:function(t,e){t=new MouseEvent(t,{bubbles:!0,cancelable:!0,view:window,screenX:e.screenX,screenY:e.screenY,clientX:e.clientX,clientY:e.clientY});t._simulated=!0,e.target.dispatchEvent(t)}})),Ot=(A.addInitHook("addHandler","tapHold",kt),A.mergeOptions({touchZoom:b.touch,bounceAtZoomLimits:!0}),n.extend({addHooks:function(){M(this._map._container,"leaflet-touch-zoom"),S(this._map._container,"touchstart",this._onTouchStart,this)},removeHooks:function(){z(this._map._container,"leaflet-touch-zoom"),k(this._map._container,"touchstart",this._onTouchStart,this)},_onTouchStart:function(t){var e,i,n=this._map;!t.touches||2!==t.touches.length||n._animatingZoom||this._zooming||(e=n.mouseEventToContainerPoint(t.touches[0]),i=n.mouseEventToContainerPoint(t.touches[1]),this._centerPoint=n.getSize()._divideBy(2),this._startLatLng=n.containerPointToLatLng(this._centerPoint),"center"!==n.options.touchZoom&&(this._pinchStartLatLng=n.containerPointToLatLng(e.add(i)._divideBy(2))),this._startDist=e.distanceTo(i),this._startZoom=n.getZoom(),this._moved=!1,this._zooming=!0,n._stop(),S(document,"touchmove",this._onTouchMove,this),S(document,"touchend touchcancel",this._onTouchEnd,this),O(t))},_onTouchMove:function(t){if(t.touches&&2===t.touches.length&&this._zooming){var e=this._map,i=e.mouseEventToContainerPoint(t.touches[0]),n=e.mouseEventToContainerPoint(t.touches[1]),o=i.distanceTo(n)/this._startDist;if(this._zoom=e.getScaleZoom(o,this._startZoom),!e.options.bounceAtZoomLimits&&(this._zoom<e.getMinZoom()&&o<1||this._zoom>e.getMaxZoom()&&1<o)&&(this._zoom=e._limitZoom(this._zoom)),"center"===e.options.touchZoom){if(this._center=this._startLatLng,1==o)return}else{i=i._add(n)._divideBy(2)._subtract(this._centerPoint);if(1==o&&0===i.x&&0===i.y)return;this._center=e.unproject(e.project(this._pinchStartLatLng,this._zoom).subtract(i),this._zoom)}this._moved||(e._moveStart(!0,!1),this._moved=!0),r(this._animRequest);n=a(e._move,e,this._center,this._zoom,{pinch:!0,round:!1},void 0);this._animRequest=x(n,this,!0),O(t)}},_onTouchEnd:function(){this._moved&&this._zooming?(this._zooming=!1,r(this._animRequest),k(document,"touchmove",this._onTouchMove,this),k(document,"touchend touchcancel",this._onTouchEnd,this),this._map.options.zoomAnimation?this._map._animateZoom(this._center,this._map._limitZoom(this._zoom),!0,this._map.options.zoomSnap):this._map._resetView(this._center,this._map._limitZoom(this._zoom))):this._zooming=!1}})),Xi=(A.addInitHook("addHandler","touchZoom",Ot),A.BoxZoom=_t,A.DoubleClickZoom=Ct,A.Drag=Zt,A.Keyboard=St,A.ScrollWheelZoom=Et,A.TapHold=kt,A.TouchZoom=Ot,t.Bounds=f,t.Browser=b,t.CRS=ot,t.Canvas=Fi,t.Circle=vi,t.CircleMarker=gi,t.Class=et,t.Control=B,t.DivIcon=Ri,t.DivOverlay=Ai,t.DomEvent=mt,t.DomUtil=pt,t.Draggable=Xe,t.Evented=it,t.FeatureGroup=ci,t.GeoJSON=wi,t.GridLayer=Ni,t.Handler=n,t.Icon=di,t.ImageOverlay=Ei,t.LatLng=v,t.LatLngBounds=s,t.Layer=o,t.LayerGroup=ui,t.LineUtil=vt,t.Map=A,t.Marker=mi,t.Mixin=ft,t.Path=fi,t.Point=p,t.PolyUtil=gt,t.Polygon=xi,t.Polyline=yi,t.Popup=Bi,t.PosAnimation=Fe,t.Projection=wt,t.Rectangle=Yi,t.Renderer=Wi,t.SVG=Gi,t.SVGOverlay=Oi,t.TileLayer=Di,t.Tooltip=Ii,t.Transformation=at,t.Util=tt,t.VideoOverlay=ki,t.bind=a,t.bounds=_,t.canvas=Ui,t.circle=function(t,e,i){return new vi(t,e,i)},t.circleMarker=function(t,e){return new gi(t,e)},t.control=Ue,t.divIcon=function(t){return new Ri(t)},t.extend=l,t.featureGroup=function(t,e){return new ci(t,e)},t.geoJSON=Si,t.geoJson=Mt,t.gridLayer=function(t){return new Ni(t)},t.icon=function(t){return new di(t)},t.imageOverlay=function(t,e,i){return new Ei(t,e,i)},t.latLng=w,t.latLngBounds=g,t.layerGroup=function(t,e){return new ui(t,e)},t.map=function(t,e){return new A(t,e)},t.marker=function(t,e){return new mi(t,e)},t.point=m,t.polygon=function(t,e){return new xi(t,e)},t.polyline=function(t,e){return new yi(t,e)},t.popup=function(t,e){return new Bi(t,e)},t.rectangle=function(t,e){return new Yi(t,e)},t.setOptions=c,t.stamp=h,t.svg=Ki,t.svgOverlay=function(t,e,i){return new Oi(t,e,i)},t.tileLayer=ji,t.tooltip=function(t,e){return new Ii(t,e)},t.transformation=ht,t.version="1.9.4",t.videoOverlay=function(t,e,i){return new ki(t,e,i)},window.L);t.noConflict=function(){return window.L=Xi,this},window.L=t});
//# sourceMappingURL=leaflet.js.map<\/script>
<script>
"use strict";
const ZONE_ORIGINS=[[426,1117],[415,1083],[425,1115],[429,1117],[421,1094],[428,1115],[427,1119],[418,1085],[423,1116],[515,1130],[412,1083],[415,1085],[415,1081],[402,1042],[431,1115],[423,1114],[405,1046],[418,1095],[430,1119],[413,1070],[434,1112],[457,1126],[412,1059],[427,1113],[417,1077],[418,1106],[416,1101],[426,1121],[423,1093],[392,1045],[420,1096],[415,1079],[452,1112],[314,1021],[434,1114],[410,1081],[412,1085],[398,1043],[418,1092],[437,1119],[439,1096],[437,1092],[379,1044],[416,1099],[392,1039],[432,1117],[398,1051],[436,1123],[412,1065],[423,1119],[421,1110],[417,1097],[418,1083],[405,1061],[439,1105],[401,1044],[408,1075],[422,1112],[449,1110],[426,1108],[410,1072],[446,1122],[459,1122],[431,1089],[434,1116],[430,1121],[382,1050],[419,1088],[404,1044],[395,1043],[424,1095],[487,1123],[421,1108],[402,1068],[435,1118],[432,1103],[453,1123],[409,1069],[422,1092],[524,1138],[414,1091],[474,1128],[443,1126],[415,1104],[486,1130],[434,1106],[501,1125],[398,1041],[476,1119],[398,1036],[464,1118],[430,1113],[428,1124],[408,1051],[435,1111],[407,1049],[402,1046],[449,1118],[423,1097],[488,1125],[439,1125],[422,1089],[410,1060],[410,1057],[397,1039],[461,1129],[411,1082],[407,1054],[470,1128],[424,1065],[459,1127],[414,1068],[433,1121],[511,1132],[417,1075],[407,1056],[419,1111],[379,1048],[412,1093],[406,1064],[435,1090],[441,1119],[438,1094],[433,1119],[513,1144],[424,1073],[444,1105],[455,1120],[389,1044],[449,1123],[423,1121],[415,1088],[438,1117],[418,1079],[423,1062],[442,1094],[388,1052],[427,1122],[471,1123],[516,1132],[445,1110],[462,1127],[467,1128],[426,1102],[439,1098],[401,1049],[407,1081],[379,1042],[418,1087],[515,1154],[431,1112],[415,1072],[419,1093],[419,1071],[410,1063],[418,1081],[455,1125],[454,1114],[435,1102],[507,1127],[408,1073],[425,1110],[431,1123],[424,1063],[516,1126],[421,1080],[398,1045],[427,1106],[413,1061],[416,1103],[374,1046],[429,1103],[405,1066],[391,1041],[423,1082],[395,1045],[398,1060],[436,1104],[425,1099],[522,1135],[518,1134],[400,1066],[400,1039],[438,1111],[404,1082],[524,1151],[395,1054],[447,1108],[436,1121],[423,1069],[452,1110],[433,1097],[425,1088],[466,1132],[424,1078],[384,1045],[415,1095],[426,1080],[375,1042],[464,1129],[429,1088],[414,1066],[397,1047],[444,1120],[401,1059],[409,1084],[317,1022],[406,1068],[451,1126],[482,1130],[411,1078],[419,1118],[468,1123],[417,1090],[428,1126],[487,1128],[379,1046],[405,1076],[430,1105],[385,1051],[441,1099],[464,1121],[439,1121],[480,1120],[401,1041],[443,1122],[384,1042],[382,1047],[408,1071],[481,1123],[514,1132],[470,1119],[312,1021],[418,1073],[402,1061],[418,1069],[417,1067],[395,1051],[376,1048],[434,1123],[430,1091],[418,1056],[424,1091],[410,1050],[416,1061],[395,1060],[404,1087],[433,1110],[416,1110],[477,1128],[457,1115],[425,1113],[423,1067],[443,1109],[388,1041],[411,1091],[393,1048],[413,1063],[422,1060],[471,1134],[448,1127],[437,1113],[393,1037],[422,1087],[434,1089],[401,1052],[413,1087],[416,1063],[409,1047],[398,1049],[382,1043],[425,1123],[530,1138],[457,1121],[378,1050],[416,1070],[393,1062],[415,1054],[454,1106],[417,1105],[474,1124],[420,1098],[423,1084],[446,1094],[494,1129],[374,1044],[475,1134],[421,1122],[436,1096],[426,1094],[421,1091],[390,1046],[434,1108],[442,1106],[403,1063],[437,1109],[482,1133],[481,1125],[445,1107],[384,1040],[446,1124],[419,1100],[405,1080],[474,1121],[420,1075],[526,1153],[421,1117],[396,1037],[467,1130],[420,1120],[296,1002],[415,1097],[424,1107],[423,1101],[443,1102],[440,1118],[489,1122],[462,1125],[449,1112],[465,1127],[514,1134],[509,1126],[415,1059],[484,1124],[401,1086],[394,1041],[417,1065],[410,1048],[396,1053],[447,1097],[390,1049],[408,1089],[454,1126],[386,1047],[391,1029],[401,1070],[440,1093],[339,1035],[411,1094],[414,1078],[431,1125],[438,1107],[413,1089],[515,1143],[421,1083],[424,1071],[484,1131],[421,1078],[427,1111],[520,1139],[463,1123],[478,1118],[467,1118],[542,1133],[410,1055],[418,1058],[408,1062],[406,1070],[410,1053],[431,1107],[521,1134],[428,1096],[398,1064],[413,1057],[411,1073],[425,1075],[292,993],[440,1116],[422,1099],[513,1146],[405,1074],[416,1094],[388,1043],[469,1132],[409,1059],[405,1042],[382,1045],[449,1121],[471,1129],[439,1123],[425,1086],[409,1064],[438,1103],[401,1047],[426,1097],[512,1126],[419,1102],[420,1068],[420,1063],[523,1139],[421,1073],[410,1070],[398,1062],[377,1044],[421,1116],[480,1122],[510,1145],[449,1116],[513,1124],[464,1131],[366,1047],[531,1145],[523,1148],[429,1094],[528,1148],[432,1101],[410,1077],[458,1120],[470,1121],[404,1037],[413,1052],[393,1031],[483,1129],[450,1119],[446,1109],[392,1043],[526,1133],[444,1111],[420,1066],[401,1043],[429,1101],[399,1072],[433,1114],[518,1164],[516,1145],[443,1124],[399,1058],[402,1074],[425,1077],[520,1158],[419,1060],[385,1043],[478,1134],[446,1118],[424,1110],[476,1126],[460,1131],[490,1129],[419,1104],[410,1086],[395,1049],[332,1031],[509,1136],[390,1038],[524,1155],[401,1064],[452,1124],[480,1128],[521,1160],[461,1116],[520,1137],[448,1125],[392,1053],[418,1089],[507,1145],[510,1134],[477,1120],[402,1083],[399,1037],[401,1051],[425,1090],[395,1039],[519,1155],[451,1114],[457,1124],[411,1067],[395,1063],[507,1119],[433,1104],[442,1104],[527,1138],[445,1093],[377,1046],[424,1080],[387,1039],[452,1122],[337,1033],[426,1092],[405,1085],[421,1085],[392,1047],[517,1147],[501,1121],[421,1106],[479,1131],[318,1024],[433,1065],[436,1120],[417,1112],[437,1115],[503,1124],[420,1077],[487,1121],[516,1128],[473,1120],[525,1135],[518,1160],[405,1072],[391,1051],[314,1023],[423,1096],[387,1049],[416,1087],[405,1057],[447,1120],[376,1041],[446,1126],[434,1092],[530,1133],[431,1098],[445,1116],[512,1148],[446,1111],[413,1054],[518,1130],[454,1119],[437,1106],[492,1122],[473,1122],[489,1127],[415,1056],[510,1122],[461,1121],[461,1118],[455,1112],[527,1151],[410,1033],[407,1083],[381,1041],[440,1120],[538,1134],[415,1092],[423,1076],[429,1121],[430,1110],[440,1102],[387,1045],[428,1107],[401,1061],[413,1034],[440,1112],[415,1074],[407,1087],[420,1062],[422,1071],[510,1130],[405,1068],[471,1125],[443,1118],[435,1094],[517,1139],[508,1138],[447,1095],[320,1022],[440,1110],[455,1117],[517,1153],[406,1047],[403,1066],[486,1119],[431,1087],[523,1150],[468,1134],[327,1028],[505,1141],[411,1062],[419,1090],[512,1137],[421,1065],[456,1123],[528,1144],[537,1139],[529,1140],[465,1125],[364,1046],[519,1132],[515,1156],[426,1078],[426,1068],[441,1107],[496,1126],[459,1129],[500,1127],[460,1125],[498,1122],[398,1034],[526,1149],[532,1143],[412,1051],[526,1140],[444,1095],[381,1049],[511,1143],[418,1072],[491,1125],[411,1089],[520,1149],[432,1095],[483,1120],[421,1058],[384,1049],[442,1125],[392,1060],[509,1128],[447,1114],[371,1045],[489,1130],[393,1055],[515,1141],[430,1123],[479,1133],[400,1047],[484,1127],[520,1156],[515,1160],[403,1084],[421,1087],[527,1146],[395,1047],[404,1070],[432,1099],[388,1051],[442,1122],[524,1142],[398,1055],[423,1103],[473,1127],[484,1122],[419,1063],[494,1127],[515,1152],[415,1065],[428,1100],[415,1110],[474,1130],[428,1089],[416,1058],[516,1158],[523,1153],[473,1132],[536,1135],[421,1082],[525,1157],[363,1043],[539,1137],[470,1130],[407,1052],[402,1072],[372,1043],[441,1095],[419,1110],[533,1138],[426,1082],[395,1117],[516,1124],[523,1137],[468,1125],[479,1126],[523,1159],[421,1070],[454,1121],[422,1101],[510,1124],[456,1105],[428,1109],[431,1109],[401,1063],[338,1039],[467,1121],[314,1013],[373,1047],[514,1150],[397,1032],[431,1063],[452,1117],[340,1037],[496,1121],[391,1043],[436,1098],[519,1145],[542,1136],[419,1099],[400,1057],[477,1130],[536,1137],[393,1050],[477,1123],[505,1122],[397,1041],[424,1109],[426,1104],[437,1101],[533,1134],[476,1132],[514,1139],[450,1109],[413,1056],[507,1140],[379,1037],[510,1147],[515,1135],[527,1136],[518,1143],[396,1058],[486,1126],[436,1110],[426,1120],[445,1104],[513,1129],[423,1075],[378,1043],[431,1096],[504,1143],[390,1040],[541,1129],[469,1127],[443,1116],[420,1113],[504,1119],[404,1052],[460,1123],[297,1001],[437,1117],[362,1044],[376,1050],[515,1148],[418,1060],[394,1035],[320,1025],[429,1092],[513,1122],[521,1154],[425,1112],[394,1052],[518,1162],[441,1114],[539,1133],[437,1108],[513,1134],[520,1152],[530,1136],[529,1142],[458,1131],[522,1144],[503,1126],[522,1146],[534,1141],[410,1088],[401,1046],[404,1055],[483,1132],[389,1047],[457,1107],[410,1113],[403,1076],[427,1096],[418,1118],[527,1160],[414,1073],[512,1128],[389,1053],[374,1041],[507,1121],[523,1133],[396,1062],[503,1145],[539,1135],[483,1122],[436,1125],[422,1118],[417,1069],[415,1076],[428,1098],[408,1115],[501,1123],[517,1123],[402,1085],[422,1105],[406,1063],[443,1121],[324,1027],[504,1115],[453,1105],[518,1151],[323,1023],[445,1113],[416,1114],[525,1144],[428,1087],[465,1120],[442,1108],[431,1092],[408,1085],[426,1067],[521,1131],[518,1156],[521,1141],[511,1120],[492,1130],[517,1149],[419,1108],[530,1146],[524,1131],[517,1134],[485,1125],[543,1135],[291,990],[499,1120],[406,1089],[508,1118],[472,1132],[511,1138],[451,1128],[466,1123],[431,1100],[520,1147],[433,1106],[473,1135],[528,1134],[464,1116],[404,1048],[477,1125],[404,1065],[416,1090],[486,1129],[435,1096],[423,1064],[453,1119],[492,1124],[454,1116],[536,1133],[406,1059],[532,1140],[535,1140],[512,1142],[480,1130],[442,1101],[459,1119],[385,1047],[482,1126],[525,1147],[410,1083],[415,1101],[381,1051],[409,1093],[515,1137],[424,1123],[493,1126],[533,1136],[451,1125],[408,1033],[411,1046],[424,1085],[426,1101],[543,1127],[444,1114],[448,1116],[420,1065],[401,1068],[394,1032],[518,1136],[442,1124],[497,1119],[445,1128],[455,1108],[477,1122],[521,1151],[513,1131],[495,1131],[540,1138],[411,1052],[413,1072],[369,1048],[478,1117],[380,1038],[501,1129],[410,1068],[309,1049],[399,1053],[428,1091],[293,983],[460,1115],[324,1137],[419,1062],[409,1079],[490,1124],[401,1035],[450,1115],[505,1139],[438,1100],[482,1132],[406,1084],[504,1121],[425,1105],[526,1159],[516,1147],[295,997],[463,1131],[435,1099],[433,1091],[518,1154],[518,1141],[462,1120],[486,1121],[512,1136],[314,1017],[387,1041],[392,1063],[541,1132],[533,1142],[523,1156],[527,1142],[422,1103],[450,1097],[524,1141],[483,1128],[472,1126],[390,1028],[448,1113],[518,1138],[515,1126],[511,1149],[484,1118],[393,1059],[511,1118],[447,1106],[497,1128],[523,1130],[519,1158],[532,1130],[457,1118],[525,1146],[518,1122],[338,1034],[526,1137],[406,1116],[397,1065],[452,1121],[518,1124],[425,1118],[521,1136],[521,1162],[517,1151],[506,1118],[425,1061],[508,1143],[412,1080],[440,1114],[440,1109],[531,1135],[432,1094],[500,1124],[520,1166],[402,1082],[468,1120],[529,1149],[291,992],[538,1140],[527,1154],[529,1133],[427,1074],[506,1145],[401,1084],[522,1133],[545,1133],[407,1045],[409,1091],[402,1038],[508,1147],[458,1117],[521,1143],[443,1111],[416,1035],[515,1158],[529,1161],[318,1136],[523,1158],[413,1114],[429,1081],[430,1112],[542,1135],[510,1120],[414,1095],[508,1129],[444,1093],[509,1141],[408,1080],[461,1113],[473,1131],[515,1128],[318,1017],[529,1153],[389,1118],[504,1123],[480,1124],[369,1039],[362,1043],[415,1049],[546,1135],[476,1123],[426,1084],[507,1143],[481,1119],[415,1099],[441,1104],[315,1020],[384,1052],[415,1103],[443,1113],[532,1142],[511,1140],[489,1120],[380,1041],[434,1066],[407,1051],[357,1038],[390,1030],[413,1048],[288,990],[468,1127],[474,1134],[416,1106],[416,1053],[401,1074],[409,1066],[427,1064],[396,1056],[398,1073],[470,1116],[516,1123],[403,1040],[365,1041],[492,1127],[506,1137],[510,1140],[290,992],[295,994],[429,1105],[416,1112],[457,1114],[531,1148],[296,1130],[409,1068],[517,1162],[411,1075],[495,1122],[408,1077],[290,988],[487,1118],[508,1142],[392,1062],[349,1033],[353,1036],[404,1059],[524,1161],[319,1026],[335,1034],[416,1109],[395,1034],[397,1036],[413,1069],[514,1141],[411,1035],[475,1126],[369,1042],[531,1144],[413,1050],[448,1093],[434,1088],[435,1101],[533,1133],[356,1036],[296,1001],[453,1116],[536,1139],[291,1231],[313,1023],[331,1031],[527,1156],[385,1039],[521,1130],[336,1033],[375,1049],[454,1095],[390,1055],[497,1114],[390,1037],[313,1018],[383,1026],[392,1057],[424,1059],[408,1061],[507,1125],[330,1136],[404,1057],[308,987],[310,989],[316,1015],[345,1031],[397,1031],[369,1035],[373,1035],[376,1040],[368,1046],[388,1054],[408,1058],[405,1078],[451,1094],[502,1120],[508,1123],[304,1130],[476,1136],[311,996],[319,1014],[313,1017],[314,1020],[317,1024],[334,1025],[394,1030],[392,1032],[402,1037],[360,1039],[406,1040],[410,1040],[415,1040],[293,1049],[416,1051],[418,1055],[401,1056],[392,1059],[427,1063],[432,1065],[408,1066],[426,1070],[428,1076],[414,1082],[400,1086],[429,1086],[438,1091],[441,1101],[460,1107],[410,1112],[507,1116],[496,1118],[496,1120],[365,1122],[495,1124],[326,1127],[427,1127],[458,1128],[493,1129],[290,1131],[465,1133],[486,1133],[481,1135],[472,1136],[329,1137],[543,1138],[537,1142],[514,1152],[532,1162],[517,1164]];
const CORE_DIGITS=[[5,6,7],[8,0,1],[2,3,4]];
const CORE_POS={}; CORE_DIGITS.forEach((row,r)=>row.forEach((d,c)=>CORE_POS[d]=[r,c]));

// ---- datum conversion (same as movilink-url-maker/src/mapcode.js) ----
function wgs84ToTokyo(lat,lon){
  const a=6378137,f=1/298.257223563,e2=f*(2-f),la=lat*Math.PI/180,lo=lon*Math.PI/180;
  const n=a/Math.sqrt(1-e2*Math.sin(la)**2);
  const x=n*Math.cos(la)*Math.cos(lo)+146.414, y=n*Math.cos(la)*Math.sin(lo)-507.337, z=n*(1-e2)*Math.sin(la)-680.507;
  const ba=6377397.155,bf=1/299.1528128,be2=bf*(2-bf),p=Math.hypot(x,y);
  let t=Math.atan2(z,p*(1-be2));
  for(let i=0;i<10;i++){const bn=ba/Math.sqrt(1-be2*Math.sin(t)**2);t=Math.atan2(z+be2*bn*Math.sin(t),p);}
  return [t*180/Math.PI-0.016/3600, Math.atan2(y,x)*180/Math.PI+0.0124/3600];
}
function tokyoToWgs84(lat,lon){
  lat+=0.016/3600; lon-=0.0124/3600;
  const ba=6377397.155,bf=1/299.1528128,be2=bf*(2-bf),la=lat*Math.PI/180,lo=lon*Math.PI/180;
  const n=ba/Math.sqrt(1-be2*Math.sin(la)**2);
  const x=n*Math.cos(la)*Math.cos(lo)-146.414, y=n*Math.cos(la)*Math.sin(lo)+507.337, z=n*(1-be2)*Math.sin(la)+680.507;
  const a=6378137,f=1/298.257223563,e2=f*(2-f),p=Math.hypot(x,y);
  let t=Math.atan2(z,p*(1-e2));
  for(let i=0;i<10;i++){const wn=a/Math.sqrt(1-e2*Math.sin(t)**2);t=Math.atan2(z+e2*wn*Math.sin(t),p);}
  return [t*180/Math.PI, Math.atan2(y,x)*180/Math.PI];
}

// ---- DENSO mapcode encode ----
function coreDigit(fy,fx){return CORE_DIGITS[Math.min(2,Math.floor(fy*3))][Math.min(2,Math.floor(fx*3))];}
function pad3(v){return String(v).padStart(3,"0");}
function mapcodeInfo(lat,lon){
  const [tlat,tlon]=wgs84ToTokyo(lat,lon);
  for(let i=0;i<ZONE_ORIGINS.length;i++){
    const oLat=ZONE_ORIGINS[i][0]/12, oLon=ZONE_ORIGINS[i][1]/8;
    if(tlat>=oLat&&tlat<oLat+0.25&&tlon>=oLon&&tlon<oLon+0.25){
      const y=(tlat-oLat)*3600, x=(tlon-oLon)*3600;
      const block=Math.floor(y/30)*30+Math.floor(x/30);
      const unit=Math.floor(y%30)*30+Math.floor(x%30);
      const core=coreDigit(y%1,x%1), score=coreDigit((y*3)%1,(x*3)%1);
      const tail="*"+core+score;
      let code;
      if(i===0) code=(block===0?(unit===0?tail:unit+tail):block+" "+pad3(unit)+tail);
      else code=i+" "+pad3(block)+" "+pad3(unit)+tail;
      return {zone:i,block,unit,core,score,code,oLat,oLon,y,x};
    }
  }
  return null;
}
function mapcodeCellBounds(info,level){ // level: 'unit'|'core'|'score', Tokyo datum rect
  const size=level==="unit"?1:level==="core"?1/3:1/9;
  const y0=Math.floor(info.y/size)*size, x0=Math.floor(info.x/size)*size;
  return [info.oLat+y0/3600, info.oLon+x0/3600, info.oLat+(y0+size)/3600, info.oLon+(x0+size)/3600];
}
function decodeMapcode(s){
  const m=s.trim().match(/^(?:(\\d+)\\s+)?(\\d{1,3})(?:\\s+(\\d{1,3}))?(?:\\*(\\d)(\\d)?)?$/);
  if(!m) return null;
  let zone,block,unit;
  if(m[3]!==undefined){zone=+m[1];block=+m[2];unit=+m[3];}
  else if(m[1]!==undefined){zone=0;block=+m[1];unit=+m[2];}
  else {zone=0;block=0;unit=+m[2];}
  if(zone>=ZONE_ORIGINS.length||block>899||unit>899) return null;
  const oLat=ZONE_ORIGINS[zone][0]/12,oLon=ZONE_ORIGINS[zone][1]/8;
  let y=Math.floor(block/30)*30+Math.floor(unit/30)+0.5;
  let x=(block%30)*30+(unit%30)+0.5;
  if(m[4]!==undefined){const [r,c]=CORE_POS[+m[4]];y=Math.floor(y)+ (r+0.5)/3;x=Math.floor(x)+(c+0.5)/3;
    if(m[5]!==undefined){const [r2,c2]=CORE_POS[+m[5]];y=Math.floor(y)+(r*3+r2+0.5)/9;x=Math.floor(x)+(c*3+c2+0.5)/9;}}
  return tokyoToWgs84(oLat+y/3600,oLon+x/3600);
}

// ---- Plus Code (Open Location Code) ----
const OLC="23456789CFGHJMPQRVWX";
function plusEncode(lat,lon,len=11){
  lat=Math.min(90,Math.max(-90,lat)); if(lat===90)lat-=1e-9;
  lon=((lon+180)%360+360)%360-180;
  let la=lat+90, lo=lon+180, code="";
  const pairLens=[20,1,0.05,0.0025,0.000125];
  const pairs=Math.min(5,Math.ceil(len/2));
  for(let i=0;i<pairs;i++){
    const d=pairLens[i];
    code+=OLC[Math.floor(la/d)%20]+OLC[Math.floor(lo/d)%20];
    if(i===3&&len>8)code+="+";
  }
  if(len<=8) code=code.padEnd(8,"0")+"+";
  if(len>10){
    // grid refinement: 5 rows x 4 cols within the 10-digit cell
    let cellLat=0.000125, cellLon=0.000125;
    let remLat=la%cellLat, remLon=lo%cellLon;
    for(let i=10;i<len;i++){
      cellLat/=5; cellLon/=4;
      const r=Math.floor(remLat/cellLat), c=Math.floor(remLon/cellLon);
      code+=OLC[r*4+c]; remLat-=r*cellLat; remLon-=c*cellLon;
    }
  }
  return code;
}
function plusDecode(code){
  code=code.toUpperCase().replace("+","").replace(/0+$/,"");
  if(code.length<2) return null;
  const pairLens=[20,1,0.05,0.0025,0.000125];
  let lat=-90,lon=-180,latSize=180,lonSize=360;
  const pairs=Math.min(5,Math.floor(code.length/2));
  for(let i=0;i<pairs;i++){
    const d=pairLens[i];
    lat+=OLC.indexOf(code[2*i])*d; lon+=OLC.indexOf(code[2*i+1])*d;
    latSize=d; lonSize=d;
  }
  if(code.length>10){
    let cellLat=0.000125,cellLon=0.000125;
    for(let i=10;i<code.length;i++){
      cellLat/=5;cellLon/=4;
      const v=OLC.indexOf(code[i]);
      lat+=Math.floor(v/4)*cellLat; lon+=(v%4)*cellLon;
      latSize=cellLat; lonSize=cellLon;
    }
  }
  return {lat:lat+latSize/2,lon:lon+lonSize/2,latLo:lat,lonLo:lon,latSize,lonSize};
}

// ---- map ----
const map=L.map("map",{renderer:L.canvas(),maxZoom:20}).setView([35.464849,139.623076],16);
const bases={
  std:L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",{maxZoom:20,maxNativeZoom:18,attribution:"\u5730\u7406\u9662\u30BF\u30A4\u30EB\uFF08\u6A19\u6E96\u5730\u56F3\uFF09\u51FA\u5178\uFF1A\u56FD\u571F\u5730\u7406\u9662"}),
  pale:L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png",{maxZoom:20,maxNativeZoom:18,attribution:"\u5730\u7406\u9662\u30BF\u30A4\u30EB\uFF08\u6DE1\u8272\u5730\u56F3\uFF09\u51FA\u5178\uFF1A\u56FD\u571F\u5730\u7406\u9662"}),
  aerial:L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg",{maxZoom:20,maxNativeZoom:18,attribution:"\u5730\u7406\u9662\u30BF\u30A4\u30EB\uFF08\u5168\u56FD\u6700\u65B0\u5199\u771F\uFF09\u51FA\u5178\uFF1A\u56FD\u571F\u5730\u7406\u9662"}),
  osm:L.tileLayer("https://tile.openstreetmap.de/{z}/{x}/{y}.png",{maxZoom:20,maxNativeZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'})
};
let currentBase=bases.std.addTo(map);
function setBase(name){
  if(name==="gsi")name="std"; // \u65E7\u30D1\u30E9\u30E1\u30FC\u30BF\u4E92\u63DB
  if(!bases[name])return;
  document.querySelector(\`input[name=base][value=\${name}]\`).checked=true;
  map.removeLayer(currentBase); currentBase=bases[name].addTo(map); currentBase.bringToBack();
}
document.querySelectorAll("input[name=base]").forEach(r=>r.addEventListener("change",()=>{
  setBase(r.value);
}));
const gridLayer=L.layerGroup().addTo(map);
// Labels are drawn on a single canvas: thousands of DOM markers hit a cap
// and systematically dropped labels on one side of the screen.
let labelSpecs=[];
const labelCanvasLayer=L.Layer.extend({
  onAdd(m){
    this._map=m;
    this._canvas=L.DomUtil.create("canvas","cell-label-canvas");
    this._canvas.style.pointerEvents="none";
    m.getPanes().overlayPane.appendChild(this._canvas);
    m.on("move zoom resize",this._update,this);
    this._update();
  },
  onRemove(m){m.off("move zoom resize",this._update,this);L.DomUtil.remove(this._canvas);},
  _update(){
    if(!this._canvas)return;
    const size=this._map.getSize();
    const topLeft=this._map.containerPointToLayerPoint([0,0]);
    L.DomUtil.setPosition(this._canvas,topLeft);
    const dpr=window.devicePixelRatio||1;
    this._canvas.width=size.x*dpr;this._canvas.height=size.y*dpr;
    this._canvas.style.width=size.x+"px";this._canvas.style.height=size.y+"px";
    const ctx=this._canvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,size.x,size.y);
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
    for(const sp of labelSpecs){
      const pt=this._map.latLngToContainerPoint([sp.lat,sp.lon]);
      if(pt.x<-80||pt.y<-40||pt.x>size.x+80||pt.y>size.y+40)continue;
      const totalH=sp.lines.reduce((a,l)=>a+l.scale,0)*sp.fs*1.08;
      let y=pt.y-totalH/2;
      for(const l of sp.lines){
        const fs=sp.fs*l.scale;
        ctx.font="800 "+fs+"px system-ui,sans-serif";
        ctx.strokeStyle="rgba(255,255,255,.92)";ctx.lineWidth=Math.max(2,fs/4);
        ctx.strokeText(l.t,pt.x,y+fs*1.08/2);
        ctx.fillStyle=sp.cls==="plus"?"rgba(29,78,216,.92)":"rgba(185,28,28,.90)";
        ctx.fillText(l.t,pt.x,y+fs*1.08/2);
        y+=fs*1.08;
      }
    }
  }
});
const labelLayer=new labelCanvasLayer().addTo(map);
const highlightLayer=L.layerGroup().addTo(map);

function rectToWgs(r){ // Tokyo [lat0,lon0,lat1,lon1] -> WGS corners
  return [tokyoToWgs84(r[0],r[1]),tokyoToWgs84(r[0],r[3]),tokyoToWgs84(r[2],r[3]),tokyoToWgs84(r[2],r[1])];
}
function subtractRect(rect,cut){
  const [a,b,c,d]=rect,[e,f,g,h]=cut;
  if(g<=a||e>=c||h<=b||f>=d) return [rect];
  const out=[];
  if(e>a)out.push([a,b,Math.min(e,c),d]);
  if(g<c)out.push([Math.max(g,a),b,c,d]);
  const midA=Math.max(a,e),midC=Math.min(c,g);
  if(f>b)out.push([midA,b,midC,Math.min(f,d)]);
  if(h<d)out.push([midA,Math.max(h,b),midC,d]);
  return out.filter(r=>r[2]>r[0]&&r[3]>r[1]);
}
function intersect(r,s){const x=[Math.max(r[0],s[0]),Math.max(r[1],s[1]),Math.min(r[2],s[2]),Math.min(r[3],s[3])];return x[2]>x[0]&&x[3]>x[1]?x:null;}
// Boundary of the union of rect pieces (Tokyo datum). Internal edges between
// pieces are dropped, so an L-shaped effective region draws as one outline
// instead of looking like a full rectangle with seams.
function effectiveBoundarySegments(pieces){
  const ys=[...new Set(pieces.flatMap(p=>[p[0],p[2]]))].sort((a,b)=>a-b);
  const xs=[...new Set(pieces.flatMap(p=>[p[1],p[3]]))].sort((a,b)=>a-b);
  const inside=(y,x)=>pieces.some(p=>y>p[0]&&y<p[2]&&x>p[1]&&x<p[3]);
  const segs=[];
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
    const cy=(ys[j]+ys[j+1])/2, cx=(xs[i]+xs[i+1])/2;
    if(!inside(cy,cx))continue;
    if(j===0||!inside((ys[j-1]+ys[j])/2,cx))segs.push([[ys[j],xs[i]],[ys[j],xs[i+1]]]);
    if(j===ys.length-2||!inside((ys[j+1]+ys[j+2])/2,cx))segs.push([[ys[j+1],xs[i]],[ys[j+1],xs[i+1]]]);
    if(i===0||!inside(cy,(xs[i-1]+xs[i])/2))segs.push([[ys[j],xs[i]],[ys[j+1],xs[i]]]);
    if(i===xs.length-2||!inside(cy,(xs[i+1]+xs[i+2])/2))segs.push([[ys[j],xs[i+1]],[ys[j+1],xs[i+1]]]);
  }
  return segs;
}
function drawEffectiveBoundary(pieces,style){
  const segs=effectiveBoundarySegments(pieces).map(s=>s.map(p=>tokyoToWgs84(p[0],p[1])));
  if(segs.length)L.polyline(segs,style).addTo(gridLayer);
}

function currentMode(){return document.querySelector("input[name=mode]:checked").value;}
function cellPx(lat,lon,dLat,dLon){
  const a=map.latLngToContainerPoint([lat,lon]), b=map.latLngToContainerPoint([lat+dLat,lon+dLon]);
  return [Math.abs(b.x-a.x),Math.abs(b.y-a.y)];
}
function bigLabel(lat,lon,lines,cls,pxW,pxH,opts={}){
  // Draw only when the text fits inside the cell at a readable size.
  // If the small upper line would be unreadable, drop it and keep the main
  // number only, instead of shrinking everything into illegibility.
  let norm=lines.map(l=>typeof l==="string"?{t:l,scale:1}:l);
  const fit=ls=>{
    const wu=Math.max(...ls.map(l=>l.t.length*l.scale));
    const hu=ls.reduce((a,l)=>a+l.scale,0);
    return Math.min(opts.maxFs??44,pxW*0.92/(wu*0.62),pxH*0.92/(hu*1.15));
  };
  let fs=fit(norm);
  const minFs=opts.minFs??10;
  if(norm.length>1&&fs*Math.min(...norm.map(l=>l.scale))<9){
    const mainOnly=[norm[norm.length-1]];
    const fsMain=fit(mainOnly);
    if(fsMain>=minFs){norm=mainOnly;fs=fsMain;}
  }
  if(fs<minFs)return false;
  labelSpecs.push({lat,lon,lines:norm,cls,fs});
  return true;
}
// mapcode level by zoom: only ONE level drawn at a time
function mapcodeLevel(z){
  // Finest grid is the unit (before "*"); core/S-core are not drawn.
  if(z<=11) return {key:"zone", spacing:900, name:"\u30BE\u30FC\u30F3(15\u2032\u89D2)", color:"#dc2626"};
  if(z<=17) return {key:"block", spacing:30, name:"\u30D6\u30ED\u30C3\u30AF(30\u2033)", color:"#ea580c"};
  return {key:"unit", spacing:1, name:"\u30E6\u30CB\u30C3\u30C8(1\u2033)", color:"#2563eb"};
}
function drawMapcodeGrid(bounds,z){
  const lv=mapcodeLevel(z);
  const c1=wgs84ToTokyo(bounds.getSouth(),bounds.getWest()), c2=wgs84ToTokyo(bounds.getNorth(),bounds.getEast());
  const view=[c1[0]-0.01,c1[1]-0.01,c2[0]+0.01,c2[1]+0.01];
  const showLabels=document.getElementById("showLabels").checked;
  let lineCount=0,labelCount=0;
  const labelJobs=[];
  for(let i=0;i<ZONE_ORIGINS.length;i++){
    const r=[ZONE_ORIGINS[i][0]/12,ZONE_ORIGINS[i][1]/8,ZONE_ORIGINS[i][0]/12+0.25,ZONE_ORIGINS[i][1]/8+0.25];
    if(!intersect(r,view))continue;
    // effective region: minus lower-numbered zones
    let pieces=[r];
    for(let j=0;j<i&&pieces.length;j++){
      const lr=[ZONE_ORIGINS[j][0]/12,ZONE_ORIGINS[j][1]/8,ZONE_ORIGINS[j][0]/12+0.25,ZONE_ORIGINS[j][1]/8+0.25];
      if(!intersect(lr,r))continue;
      pieces=pieces.flatMap(p=>subtractRect(p,lr));
    }
    if(lv.key==="zone"){
      // Only the effective region (where this zone is the smallest-numbered
      // one) is drawn. The full zone rectangle is not shown at all: parts
      // covered by a lower-numbered zone get neither lines nor labels.
      drawEffectiveBoundary(pieces,{color:lv.color,weight:1.6,opacity:0.85});
    }else{
      const step=lv.spacing/3600;
      for(const p of pieces){
        const vis=intersect(p,view); if(!vis)continue;
        const k0=Math.ceil((vis[1]-r[1])/step-1e-9), k1=Math.floor((vis[3]-r[1])/step+1e-9);
        for(let k=k0;k<=k1&&lineCount<4000;k++){const lon=r[1]+k*step;
          L.polyline([tokyoToWgs84(vis[0],lon),tokyoToWgs84(vis[2],lon)],{color:lv.color,weight:1.4,opacity:0.8}).addTo(gridLayer);lineCount++;}
        const m0=Math.ceil((vis[0]-r[0])/step-1e-9), m1=Math.floor((vis[2]-r[0])/step+1e-9);
        for(let m=m0;m<=m1&&lineCount<4000;m++){const lat=r[0]+m*step;
          L.polyline([tokyoToWgs84(lat,vis[1]),tokyoToWgs84(lat,vis[3])],{color:lv.color,weight:1.4,opacity:0.8}).addTo(gridLayer);lineCount++;}
      }
      // Zone outline = effective-region boundary only (red), so the grid
      // never appears to extend into area covered by a lower-numbered zone.
      drawEffectiveBoundary(pieces,{color:"#dc2626",weight:1.8,opacity:0.9});
    }
    if(showLabels&&lv.key==="zone"&&i!==0){
      // Label every zone: use the largest visible piece of its effective
      // region (the zone center may be covered by a lower-numbered zone).
      // Some zones are exclaves: lower-numbered zones split the effective
      // region into pieces that touch at most at a point (e.g. zone 939 in
      // Tokyo Bay: SW and NE pieces meet only at one corner). Label each
      // edge-connected component separately, or the exclave piece would
      // show an outline with no number.
      const parent=pieces.map((_,k)=>k);
      const find=x=>parent[x]===x?x:(parent[x]=find(parent[x]));
      for(let a=0;a<pieces.length;a++)for(let b=a+1;b<pieces.length;b++){
        const p=pieces[a],q=pieces[b];
        const latOv=Math.min(p[2],q[2])-Math.max(p[0],q[0]);
        const lonOv=Math.min(p[3],q[3])-Math.max(p[1],q[1]);
        // Connected only when sharing an edge segment (or overlapping);
        // touching at a single point does not count.
        if(latOv>-1e-9&&lonOv>-1e-9&&(latOv>1e-9||lonOv>1e-9))
          parent[find(a)]=find(b);
      }
      const bestByComp=new Map();
      pieces.forEach((pc,k)=>{
        const vis=intersect(pc,view); if(!vis)return;
        const area=(vis[2]-vis[0])*(vis[3]-vis[1]);
        const root=find(k),cur=bestByComp.get(root);
        if(!cur||area>cur.area)bestByComp.set(root,{vis,area});
      });
      // No label when a component is off-screen: numbering the covered
      // part would claim it belongs to this zone.
      for(const {vis:best} of bestByComp.values()){
        const ctr=tokyoToWgs84((best[0]+best[2])/2,(best[1]+best[3])/2);
        const [pxW,pxH]=cellPx(ctr[0],ctr[1],best[2]-best[0],best[3]-best[1]);
        if(bigLabel(ctr[0],ctr[1],[String(i)],"mapcode",pxW,pxH,{maxFs:40,minFs:9}))labelCount++;
      }
    }else if(showLabels){
      const step=lv.spacing/3600;
      const k0=Math.max(0,Math.floor((c1[1]-r[1])/step)), k1=Math.min(Math.round(0.25/step)-1,Math.floor((c2[1]-r[1])/step));
      const m0=Math.max(0,Math.floor((c1[0]-r[0])/step)), m1=Math.min(Math.round(0.25/step)-1,Math.floor((c2[0]-r[0])/step));
      if((k1-k0+1)*(m1-m0+1)<=20000){
        for(let m=m0;m<=m1;m++)for(let k=k0;k<=k1;k++){
          const clat=r[0]+(m+0.5)*step, clon=r[1]+(k+0.5)*step;
          if(!pieces.some(p=>clat>=p[0]&&clat<p[2]&&clon>=p[1]&&clon<p[3]))continue;
          const ctr=tokyoToWgs84(clat,clon);
          if(!bounds.contains(ctr))continue;
          const y=(clat-r[0])*3600, x=(clon-r[1])*3600;
          const block=Math.floor(y/30)*30+Math.floor(x/30);
          const unit=Math.floor(y%30)*30+Math.floor(x%30);
          let lines;
          if(lv.key==="zone"){ if(i===0)continue; lines=[String(i)]; }
          else if(lv.key==="block")lines=i===0?[pad3(block)]:[{t:String(i),scale:0.55},pad3(block)];
          else lines=i===0?[{t:pad3(block),scale:0.55},pad3(unit)]:[{t:i+" "+pad3(block),scale:0.55},pad3(unit)];
          const [pxW,pxH]=cellPx(ctr[0],ctr[1],step,step);
          labelJobs.push({lat:ctr[0],lon:ctr[1],lines,pxW,pxH});
        }
      }
    }
  }
  // Center-first so any cap drops edges symmetrically, never one side.
  const ctr=map.getCenter();
  labelJobs.sort((a,b)=>((a.lat-ctr.lat)**2+(a.lon-ctr.lng)**2)-((b.lat-ctr.lat)**2+(b.lon-ctr.lng)**2));
  for(const j of labelJobs.slice(0,8000))
    if(bigLabel(j.lat,j.lon,j.lines,"mapcode",j.pxW,j.pxH))labelCount++;
  return lv;
}
// plus code level by zoom: only ONE digit level drawn at a time
function plusLevel(z){
  if(z<=8)return{digits:4,latStep:1,lonStep:1};
  if(z<=12)return{digits:6,latStep:0.05,lonStep:0.05};
  if(z<=17)return{digits:8,latStep:0.0025,lonStep:0.0025};
  return{digits:10,latStep:0.000125,lonStep:0.000125};
}
function plusLabelLines(code,digits,pxW){
  const c=code.replace("+","");
  // Small cells: only the distinguishing suffix fits; larger cells get the
  // hierarchical full form (upper small, lower large).
  if(digits===4)return pxW<70?[c.slice(2)]:[c+"+"];
  if(digits===6)return pxW<70?[c.slice(4,6)]:[{t:c.slice(0,4),scale:0.55},c.slice(4,6)+"+"];
  if(digits===8)return pxW<110?[c.slice(6,8)]:[{t:c.slice(0,4),scale:0.55},c.slice(4,8)+"+"];
  return pxW<130?[c.slice(8)]:[{t:c.slice(0,4),scale:0.55},c.slice(4,8)+"+"+c.slice(8)];
}
function drawPlusGrid(bounds,z){
  const lv=plusLevel(z),{latStep,lonStep,digits}=lv;
  const s=bounds.getSouth(),n=bounds.getNorth(),w=bounds.getWest(),e=bounds.getEast();
  const style={color:"#2563eb",weight:1.4,opacity:0.75};
  let count=0;
  for(let lon=Math.ceil(w/lonStep)*lonStep;lon<=e&&count<3000;lon+=lonStep){L.polyline([[s,lon],[n,lon]],style).addTo(gridLayer);count++;}
  for(let lat=Math.ceil(s/latStep)*latStep;lat<=n&&count<3000;lat+=latStep){L.polyline([[lat,w],[lat,e]],style).addTo(gridLayer);count++;}
  if(document.getElementById("showLabels").checked){
    const i0=Math.floor(w/lonStep),i1=Math.floor(e/lonStep),j0=Math.floor(s/latStep),j1=Math.floor(n/latStep);
    const jobs=[];
    if((i1-i0+1)*(j1-j0+1)<=30000){
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
        const clat=(j+0.5)*latStep, clon=(i+0.5)*lonStep;
        if(!bounds.contains([clat,clon]))continue;
        jobs.push([clat,clon]);
      }
      const ctr=map.getCenter();
      jobs.sort((a,b)=>((a[0]-ctr.lat)**2+(a[1]-ctr.lng)**2)-((b[0]-ctr.lat)**2+(b[1]-ctr.lng)**2));
      for(const [clat,clon] of jobs.slice(0,8000)){
        const [pxW,pxH]=cellPx(clat,clon,latStep,lonStep);
        bigLabel(clat,clon,plusLabelLines(plusEncode(clat,clon,digits),digits,pxW),"plus",pxW,pxH,{minFs:9});
      }
    }
  }
  return lv;
}
function redraw(){
  gridLayer.clearLayers(); labelSpecs=[];
  const z=map.getZoom(),raw=map.getBounds(),mode=currentMode();
  // Clamp to the valid world so low zooms (bounds beyond +-180) still draw.
  const b=L.latLngBounds(
    [Math.max(-85,raw.getSouth()),Math.max(-180,raw.getWest())],
    [Math.min(85,raw.getNorth()),Math.min(180,raw.getEast())]);
  let txt="\u30BA\u30FC\u30E0 "+z+"\uFF1A",legend="";
  if(mode==="mapcode"){
    const lv=drawMapcodeGrid(b,z);
    txt+="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9 "+lv.name+" \u3092\u8868\u793A\u4E2D";
    legend='<span style="border-color:'+lv.color+'"></span>\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9 '+lv.name;
  }else{
    const lv=drawPlusGrid(b,z);
    txt+="Plus Code "+lv.digits+"\u6841\u30BB\u30EB\u3092\u8868\u793A\u4E2D";
    legend='<span style="border-color:#3b82f6"></span>Plus Code '+lv.digits+'\u6841\u30BB\u30EB';
  }
  document.getElementById("level").textContent=txt;
  document.getElementById("legend").innerHTML=legend;
  labelLayer._update();
}
map.on("moveend zoomend",redraw);
document.querySelectorAll("input[name=mode]").forEach(r=>r.addEventListener("change",()=>{redraw();if(lastPoint)showPoint(lastPoint[0],lastPoint[1],true);}));
document.getElementById("showLabels").addEventListener("change",redraw);

const readout=document.getElementById("readout");
let lastPoint=null, pinned=false;
function showPoint(lat,lon,highlight){
  lastPoint=[lat,lon];
  const info=mapcodeInfo(lat,lon);
  const plus=plusEncode(lat,lon,11), plus10=plusEncode(lat,lon,10);
  readout.textContent=
    "\u7DEF\u5EA6\u7D4C\u5EA6: "+lat.toFixed(6)+", "+lon.toFixed(6)+"\\n"+
    "\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9: "+(info?info.code:"\uFF08\u30BE\u30FC\u30F3\u5916\uFF09")+
    (info?"\\n  "+(info.zone===0?"":"\u30BE\u30FC\u30F3"+info.zone+" ")+"\u30D6\u30ED\u30C3\u30AF"+pad3(info.block)+" \u30E6\u30CB\u30C3\u30C8"+pad3(info.unit)+" \u30B3\u30A2"+info.core+" S\u30B3\u30A2"+info.score:"")+"\\n"+
    "Plus Code: "+plus10+"\uFF0811\u6841: "+plus+"\uFF09";
  if(highlight){
    highlightLayer.clearLayers();
    if(currentMode()==="mapcode"&&info){
      const lv=mapcodeLevel(map.getZoom());
      L.polygon(rectToWgs(mapcodeCellBounds(info,"unit")),{color:lv.color,weight:2,fillColor:lv.color,fillOpacity:0.12}).addTo(highlightLayer);
    }
    if(currentMode()==="plus"){
      const pd=plusDecode(plus10);
      L.rectangle([[pd.latLo,pd.lonLo],[pd.latLo+pd.latSize,pd.lonLo+pd.lonSize]],{color:"#2563eb",weight:2,fill:false}).addTo(highlightLayer);
    }
    L.circleMarker([lat,lon],{radius:5,color:"#111",fillColor:"#fff",fillOpacity:1}).addTo(highlightLayer);
  }
}
function setPinned(v){
  pinned=v;
  document.getElementById("unpin").hidden=!v;
}
map.on("click",e=>{setPinned(true);showPoint(e.latlng.lat,e.latlng.lng,true);collapsePanelForMapTap();});
let hoverQueued=false;
map.on("mousemove",e=>{
  if(pinned||hoverQueued)return; hoverQueued=true;
  requestAnimationFrame(()=>{hoverQueued=false;if(!pinned)showPoint(e.latlng.lat,e.latlng.lng,false);});
});
document.getElementById("unpin").addEventListener("click",()=>setPinned(false));
async function copyText(t,btn){
  try{await navigator.clipboard.writeText(t);}
  catch(e){
    const ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);
    ta.select();document.execCommand("copy");ta.remove();
  }
  const old=btn.innerHTML;btn.textContent="\u30B3\u30D4\u30FC\u6E08\u307F";
  setTimeout(()=>btn.innerHTML=old,1200);
}
document.getElementById("copyMapcode").addEventListener("click",e=>{
  if(!lastPoint)return;const info=mapcodeInfo(lastPoint[0],lastPoint[1]);
  if(info)copyText(info.code,e.target);
});
document.getElementById("copyPlus").addEventListener("click",e=>{
  if(lastPoint)copyText(plusEncode(lastPoint[0],lastPoint[1],10),e.target);
});
document.getElementById("copyLatLon").addEventListener("click",e=>{
  if(lastPoint)copyText(lastPoint[0].toFixed(6)+", "+lastPoint[1].toFixed(6),e.target);
});

// ---- route URLs for the shown point ----
// Destination name: the search text when it looks like a place name
// (searching \u7FBD\u7530\u7A7A\u6E2F then copying gives name=\u7FBD\u7530\u7A7A\u6E2F), else \u76EE\u7684\u5730.
function destinationName(){
  const q=document.getElementById("q").value.trim();
  if(!q||/^[\\d\\s+\\-.,*_\\/]+$/.test(q)||/^[0-9A-Z]{4,8}\\+[0-9A-Z]{2,3}/i.test(q)||/^https?:\\/\\//i.test(q))return "\u76EE\u7684\u5730";
  return q;
}
function urlName(name){
  return name.replace(/[&=#?+%]/g,c=>({"&":"\uFF06","=":"\uFF1D","#":"\uFF03","?":"\uFF1F","+":"\uFF0B","%":"\uFF05"}[c])).replaceAll(" ","+");
}
function compactMapcode(info){
  return (info.zone===0?"":info.zone)+pad3(info.block)+pad3(info.unit)+"_"+info.core+info.score;
}
function googleMapsUrl(lat,lon){
  return "https://www.google.com/maps/dir/?api=1&destination="+lat.toFixed(6)+","+lon.toFixed(6);
}
// Short form, names unencoded:
// https://go.usuiensan.dev/route?name=\u30ED\u30D4\u30A2\u5C0F\u7530\u539F\u9AD8\u7530\u5E97&to=57413872_65,\u30ED\u30D4\u30A2\u5C0F\u7530\u539F\u9AD8\u7530\u5E97
// Points outside every mapcode zone fall back to coordinates.
async function movilinkRouteUrl(lat,lon){
  let dest=destinationName();
  if(dest==="\u76EE\u7684\u5730"){
    // No place name in the search box: use the nearest address
    // (town/chome/road) from the Worker's reverse geocoder.
    try{
      const r=await fetch("/api/reverse?lat="+lat.toFixed(6)+"&lon="+lon.toFixed(6));
      const d=await r.json();
      if(d.name)dest=d.name;
    }catch(e){}
  }
  const name=urlName(dest);
  const info=mapcodeInfo(lat,lon);
  const head=info?compactMapcode(info):lat.toFixed(6)+","+lon.toFixed(6);
  return "https://go.usuiensan.dev/route?name="+name+"&to="+head+","+name;
}
document.getElementById("copyGoogle").addEventListener("click",e=>{
  if(lastPoint)copyText(googleMapsUrl(lastPoint[0],lastPoint[1]),e.target);
});
document.getElementById("copyRoute").addEventListener("click",async e=>{
  if(lastPoint)copyText(await movilinkRouteUrl(lastPoint[0],lastPoint[1]),e.target);
});

// ---- jump-to input: mapcode / plus code / latlon / postal / phone / place / URL ----
const candidatesEl=document.getElementById("candidates");
function setMode(mode){
  const r=document.querySelector(\`input[name=mode][value=\${mode}]\`);
  if(r&&!r.checked){r.checked=true;redraw();}
}
function jumpTo(lat,lon,opts={}){
  candidatesEl.innerHTML=opts.keepCandidates?candidatesEl.innerHTML:"";
  if(opts.mode)setMode(opts.mode);
  const mobile=window.matchMedia("(max-width:640px), (max-height:500px) and (pointer:coarse)").matches;
  const panelHeight=mobile?document.getElementById("panel").offsetHeight:0;
  if(opts.bounds){
    map.fitBounds(opts.bounds,{
      paddingTopLeft:[24,mobile?84:70],
      paddingBottomRight:[24,mobile?panelHeight+24:70],
      maxZoom:opts.maxZoom??19
    });
  }else{
    map.setView([lat,lon],opts.zoom??16);
    // Keep the destination in the map area above the mobile bottom sheet.
    if(mobile&&panelHeight)map.panBy([0,Math.round(panelHeight/2)],{animate:false});
  }
  setPinned(true);
  showPoint(lat,lon,true);
  if(opts.bounds){
    L.rectangle(opts.bounds,{color:"#111827",weight:2.5,fill:false,dashArray:"6 4"}).addTo(highlightLayer);
  }
  if(opts.note)readout.textContent=opts.note+"\\n"+readout.textContent;
}
function showCandidates(list,force=false){
  candidatesEl.innerHTML="";
  if(!list||(!force&&list.length<2))return;
  const head=document.createElement("div");head.className="note";
  head.textContent="\u5019\u88DC\uFF08\u30BF\u30C3\u30D7\uFF0F\u30AF\u30EA\u30C3\u30AF\u3067\u79FB\u52D5\uFF09:";candidatesEl.appendChild(head);
  for(const c of list.slice(0,10)){
    const b=document.createElement("button");b.textContent=c.title;
    b.addEventListener("click",async()=>{
      if(c.run){await c.run();revealPanelResult();return;}
      jumpTo(c.lat,c.lon,{zoom:c.zoom??16,note:c.title,bounds:c.bounds,maxZoom:c.maxZoom,mode:c.mode,keepCandidates:true});
      revealPanelResult();
    });
    candidatesEl.appendChild(b);
  }
  revealPanelResult();
}
async function fetchJson(url,opts={},timeoutMs=20000){
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),timeoutMs);
  try{
    const r=await fetch(url,{...opts,signal:ctl.signal});
    if(!r.ok)throw new Error("HTTP "+r.status);
    return await r.json();
  }finally{clearTimeout(t);}
}
async function geocodeGSI(q){
  const data=await fetchJson("https://msearch.gsi.go.jp/address-search/AddressSearch?q="+encodeURIComponent(q));
  if(!Array.isArray(data))return [];
  return data.filter(f=>f.geometry&&f.geometry.coordinates).map(f=>({
    title:f.properties.title,lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1]}));
}
async function geocodeNominatim(q){
  const data=await fetchJson("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ja&q="+encodeURIComponent(q));
  if(!Array.isArray(data))return [];
  return data.map(d=>({title:d.display_name,lat:+d.lat,lon:+d.lon}));
}
async function geocodePlace(q){
  let list=[];
  try{list=await geocodeGSI(q);}catch(e){/* fall through */}
  if(!list.length){try{list=await geocodeNominatim(q);}catch(e){/* none */}}
  return list;
}
// mapcode cell (Tokyo datum rect) -> WGS bounds + center
function mapcodeCell(zone,block,unit,core,score){
  const oLat=ZONE_ORIGINS[zone][0]/12,oLon=ZONE_ORIGINS[zone][1]/8;
  let y0=0,x0=0,size=900; // zone: 900 arcsec
  if(block!=null){y0=Math.floor(block/30)*30;x0=(block%30)*30;size=30;}
  if(unit!=null){y0+=Math.floor(unit/30);x0+=(unit%30);size=1;}
  let cy=y0+size/2,cx=x0+size/2;
  if(core!=null){const [r,c]=CORE_POS[core];cy=y0+(r+0.5)/3;cx=x0+(c+0.5)/3;size=1/3;y0+=r/3;x0+=c/3;}
  if(score!=null){const [r,c]=CORE_POS[score];cy=y0+(r+0.5)/9;cx=x0+(c+0.5)/9;size=1/9;y0+=r/9;x0+=c/9;}
  const ctr=tokyoToWgs84(oLat+cy/3600,oLon+cx/3600);
  const sw=tokyoToWgs84(oLat+y0/3600,oLon+x0/3600);
  const ne=tokyoToWgs84(oLat+(y0+size)/3600,oLon+(x0+size)/3600);
  return {lat:ctr[0],lon:ctr[1],bounds:[[sw[0],sw[1]],[ne[0],ne[1]]]};
}
// All plausible interpretations of a spaced mapcode. Short forms are
// ambiguous because zone 0 is omitted in notation: "647" is zone 647 AND
// zone0 block 647; "647 313" is zone647 block313 AND zone0 block647 unit313.
// A leading zero ("045") means the padded zone-0 form, so it is unambiguous.
function mapcodeTokenInterpretations(q){
  const m=q.match(/^([\\d ]+?)(?:\\*(\\d)(\\d)?)?$/);
  if(!m)return [];
  const core=m[2]!=null?+m[2]:null, score=m[3]!=null?+m[3]:null;
  const toks=m[1].trim().split(/\\s+/).filter(Boolean);
  if(toks.some(t=>t.length>4))return [];
  const nums=toks.map(Number), out=[];
  const add=(zone,block,unit)=>{
    if(zone<0||zone>=ZONE_ORIGINS.length)return;
    if(block!=null&&(block<0||block>899))return;
    if(unit!=null&&(unit<0||unit>899))return;
    if(core!=null&&unit==null)return;
    const level=score!=null?"score":core!=null?"core":unit!=null?"unit":block!=null?"block":"zone";
    out.push({zone,block,unit,core,score,level});
  };
  if(nums.length===1){
    if(core!=null)return [];
    if(toks[0].length>1&&toks[0][0]==="0"){add(0,nums[0],null);}        // 045
    else{add(nums[0],null,null);add(0,nums[0],null);}                     // 647 / 900 / 1161
  }else if(nums.length===2){
    if(toks[0].length>1&&toks[0][0]==="0"){add(0,nums[0],nums[1]);}      // 045 123
    else{
      if(core==null)add(nums[0],nums[1],null);                            // zone+block
      add(0,nums[0],nums[1]);                                             // zone0 block+unit
    }
  }else if(nums.length===3){
    add(nums[0],nums[1],nums[2]);
  }
  // dedupe (e.g. "0" zone0 vs block0 are different cells; keep both only if distinct)
  const seen=new Set();
  return out.filter(mc=>{
    const k=[mc.zone,mc.block,mc.unit,mc.core,mc.score].join("/");
    if(seen.has(k))return false;seen.add(k);return true;
  });
}
function parseMapcodeInput(q){
  const list=mapcodeTokenInterpretations(q);
  return list.length===1?list[0]:null;
}
function mapcodeTitle(mc){
  const lv={zone:"\u30BE\u30FC\u30F3",block:"\u30D6\u30ED\u30C3\u30AF",unit:"\u30E6\u30CB\u30C3\u30C8",core:"\u30B3\u30A2",score:"S\u30B3\u30A2"}[mc.level];
  const zonePart=mc.zone===0?"\u30BE\u30FC\u30F30 ":"";
  return "\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9: "+formatMapcode(mc)+"\uFF08"+zonePart+lv+"\uFF09";
}
function formatMapcode(mc){
  if(mc.block==null)return String(mc.zone);
  let code=mc.zone===0?"":mc.zone+" ";
  code+=pad3(mc.block);
  if(mc.unit!=null)code+=" "+pad3(mc.unit);
  if(mc.core!=null)code+="*"+mc.core+(mc.score!=null?mc.score:"");
  return code.trim();
}
function validMapcodeParts(zone,block,unit){
  return zone>=0&&zone<ZONE_ORIGINS.length&&block>=0&&block<=899&&unit>=0&&unit<=899;
}
// All plausible segmentations of a spaceless digit string as a mapcode.
// tail is the digits after "*" ("" when there is no "*"; without "*", the
// core/score digits may still be glued on, e.g. 64731383 = 647 313*83).
function mapcodeSegmentations(digits,tail=""){
  const out=[],seen=new Set();
  const add=(zone,block,unit,core,score)=>{
    if(!validMapcodeParts(zone,block,unit))return;
    const key=[zone,block,unit,core,score].join("/");
    if(seen.has(key))return;seen.add(key);
    const level=score!=null?"score":core!=null?"core":"unit";
    out.push({zone,block,unit,core,score,level});
  };
  if(tail){
    const core=+tail[0],score=tail.length>1?+tail[1]:null;
    if(digits.length===6)add(0,+digits.slice(0,3),+digits.slice(3),core,score);
    if(digits.length>=7&&digits.length<=10&&digits[0]!=="0")
      add(+digits.slice(0,-6),+digits.slice(-6,-3),+digits.slice(-3),core,score);
    return out;
  }
  const rank=mc=>mc.level==="unit"?0:mc.level==="score"?1:2;
  // zone 0 omitted: block(3)+unit(3)[+core(1)[+score(1)]]
  if(digits.length===6)add(0,+digits.slice(0,3),+digits.slice(3),null,null);
  if(digits.length===7)add(0,+digits.slice(0,3),+digits.slice(3,6),+digits[6],null);
  if(digits.length===8)add(0,+digits.slice(0,3),+digits.slice(3,6),+digits[6],+digits[7]);
  // zone present (1-4 digits, no leading zero): zone+block(3)+unit(3)[+core[+score]]
  for(const extra of [0,1,2]){
    const zl=digits.length-6-extra;
    if(zl<1||zl>4||digits[0]==="0")continue;
    const zone=+digits.slice(0,zl),rest=digits.slice(zl);
    add(zone,+rest.slice(0,3),+rest.slice(3,6),
        extra>=1?+rest[6]:null,extra>=2?+rest[7]:null);
  }
  return out.sort((a,b)=>rank(a)-rank(b));
}
function jumpMapcode(mc,keepCandidates=false){
  const cell=mapcodeCell(mc.zone,mc.block,mc.unit,mc.core,mc.score);
  const maxZoom={zone:12,block:16,unit:19,core:19,score:19}[mc.level];
  jumpTo(cell.lat,cell.lon,{mode:"mapcode",bounds:cell.bounds,maxZoom,keepCandidates,
    note:"\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9 "+formatMapcode(mc)+"\uFF08"+mc.level+"\u30BB\u30EB\uFF09"});
}
function mapcodeInterpretations(digits,tail=""){
  return mapcodeSegmentations(digits,tail).map(mc=>({
    title:"\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9: "+formatMapcode(mc),
    run:async()=>jumpMapcode(mc,true)}));
}
let inputSeq=0;
async function jumpPostal(zip,restore=null){
  const seq=inputSeq;
  const data=await fetchJson("https://zipcloud.ibsnet.co.jp/api/search?zipcode="+zip);
  if(seq!==inputSeq)return;
  const r=data&&data.results&&data.results[0];
  if(!r){
    readout.textContent="\u90F5\u4FBF\u756A\u53F7\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F: \\u3012"+zip.slice(0,3)+"-"+zip.slice(3);
    if(restore)showCandidates(restore,true);
    return;
  }
  const addr=r.address1+r.address2+r.address3;
  const list=await geocodePlace(addr);
  if(seq!==inputSeq)return;
  if(!list.length){
    readout.textContent="\u4F4F\u6240\u3092\u5EA7\u6A19\u5316\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+addr;
    if(restore)showCandidates(restore,true);
    return;
  }
  showCandidates(restore?[...restore,...list]:list,!!restore);
  jumpTo(list[0].lat,list[0].lon,{zoom:15,note:"\\u3012"+zip.slice(0,3)+"-"+zip.slice(3)+" "+addr,keepCandidates:true});
}
function plusRecover(shortCode,refLat,refLon){
  // Open Location Code recoverNearest for short codes like FJ7F+W6
  const code=shortCode.toUpperCase();
  const padLen=8-code.indexOf("+");
  if(padLen<=0)return plusDecode(code);
  const resolution=Math.pow(20,2-padLen/2);
  const area=plusDecode(plusEncode(refLat,refLon,10).slice(0,padLen)+code);
  if(!area)return null;
  let lat=area.lat,lon=area.lon;
  if(refLat+resolution/2<lat&&lat-resolution>=-90)lat-=resolution;
  else if(refLat-resolution/2>lat&&lat+resolution<=90)lat+=resolution;
  if(refLon+resolution/2<lon)lon-=resolution;
  else if(refLon-resolution/2>lon)lon+=resolution;
  return {lat,lon,latLo:lat-area.latSize/2,lonLo:lon-area.lonSize/2,latSize:area.latSize,lonSize:area.lonSize};
}
function parseDMS(q){
  // 35\xB027'53.5"N 139\xB037'23.1"E / 35\u5EA627\u520653\u79D2 139\u5EA637\u520623\u79D2
  const re=/(\\d+(?:\\.\\d+)?)\\s*(?:\xB0|\u5EA6)\\s*(?:(\\d+(?:\\.\\d+)?)\\s*(?:'|\u2032|\u5206))?\\s*(?:(\\d+(?:\\.\\d+)?)\\s*(?:"|\u2033|\u79D2))?\\s*([NSEW\u5357\u5317\u6771\u897F])?/gi;
  const parts=[...q.matchAll(re)].filter(x=>x[1]);
  if(parts.length!==2)return null;
  if(parts.some(x=>(x[2]&&+x[2]>=60)||(x[3]&&+x[3]>=60)))return null;
  const vals=parts.map(x=>{
    let v=+x[1]+(+(x[2]||0))/60+(+(x[3]||0))/3600;
    if(x[4]&&/[SW\u5357\u897F]/i.test(x[4]))v=-v;
    return v;
  });
  // decide order by hemisphere letters if present
  const h=parts.map(x=>(x[4]||"").toUpperCase());
  let lat,lon;
  if(h.includes("E")||h.includes("\u6771")){lon=vals[h.findIndex(x=>x==="E"||x==="\u6771")];lat=vals[1-h.findIndex(x=>x==="E"||x==="\u6771")];}
  else[lat,lon]=vals;
  if(Math.abs(lat)>90||Math.abs(lon)>180)return null;
  return [lat,lon];
}
async function jumpPlusInput(q){
  // Full code, zero-padded short form (8Q7XFJ00+), or short code + locality.
  // Characters after "+" must be OLC alphabet only: a stray "0" is an error,
  // not silently dropped.
  const m=q.match(/([23456789CFGHJMPQRVWX]{2,8}0*\\+[23456789CFGHJMPQRVWX]*)/i);
  if(!m)return false;
  const token=m[1].toUpperCase();
  const afterToken=q[m.index+m[1].length];
  if(afterToken&&/[0-9A-Za-z]/.test(afterToken))return false; // e.g. ...+W60
  const plusAt=token.indexOf("+");
  const after=token.slice(plusAt+1);
  if(plusAt===8&&after.length===1)return false;          // 1 char after + is invalid
  if(plusAt<8&&after.length<2)return false;              // short code needs 2+
  if(plusAt===8&&token.slice(0,8).includes("0")&&after.length>0)return false;
  const rest=q.replace(m[1],"").trim();
  if(plusAt===8){
    const d=plusDecode(token);
    const dig=token.replace("+","").replace(/0+$/,"").length;
    if(d){jumpTo(d.lat,d.lon,{mode:"plus",bounds:[[d.latLo,d.lonLo],[d.latLo+d.latSize,d.lonLo+d.lonSize]],maxZoom:dig>=10?19:dig>=8?17:dig>=6?15:13,note:"Plus Code "+token});return true;}
    return false;
  }
  // short code: need locality (rest of input) or current map center
  let ref=map.getCenter(),refName="\u5730\u56F3\u4E2D\u5FC3\u4ED8\u8FD1";
  if(rest){
    const list=await geocodePlace(rest);
    if(list.length){
      const c=map.getCenter();
      list.sort((a,b)=>((a.lat-c.lat)**2+(a.lon-c.lng)**2)-((b.lat-c.lat)**2+(b.lon-c.lng)**2));
      ref={lat:list[0].lat,lng:list[0].lon};refName=list[0].title;
    }
  }
  const d=plusRecover(token,ref.lat,ref.lng);
  if(d){jumpTo(d.lat,d.lon,{mode:"plus",bounds:[[d.latLo,d.lonLo],[d.latLo+d.latSize,d.lonLo+d.lonSize]],maxZoom:19,note:"Plus Code "+token+"\uFF08"+refName+"\u57FA\u6E96\u3067\u5FA9\u5143\uFF09"});return true;}
  return false;
}
function jumpCoordsInput(q){
  let m=q.match(/^(-?\\d{1,2}(?:\\.\\d+)?)[,\\s]+(-?\\d{1,3}(?:\\.\\d+)?)$/);
  if(m&&Math.abs(+m[1])<=90&&Math.abs(+m[2])<=180&&q.includes(".")){
    jumpTo(+m[1],+m[2],{zoom:17,note:"\u7DEF\u5EA6\u7D4C\u5EA6"});return true;
  }
  if(/[\xB0\u5EA6]/.test(q)){const d=parseDMS(q);if(d){jumpTo(d[0],d[1],{zoom:17,note:"\u5EA6\u5206\u79D2"});return true;}}
  return false;
}
// Spaceless / spaced mapcode. Ambiguous segmentations become candidates;
// never silently jump to one interpretation.
async function jumpMapcodeInput(q){
  const norm=q.trim();
  const star=norm.match(/^(\\d+)\\*(\\d{1,2})$/);
  if(star){
    const cands=mapcodeInterpretations(star[1],star[2]);
    if(cands.length===1){await cands[0].run();candidatesEl.innerHTML="";return true;}
    if(cands.length>1){
      readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u306E\u89E3\u91C8\u304C\u8907\u6570\u3042\u308A\u307E\u3059\u3002\u9078\u3093\u3067\u304F\u3060\u3055\u3044: "+q;
      showCandidates(cands,true);return true;
    }
    return false;
  }
  if(norm.includes("*")){
    // spaced form with *: "647 313*83" / "045 123*45"
    const list=mapcodeTokenInterpretations(norm);
    if(list.length===1){jumpMapcode(list[0]);return true;}
    if(list.length>1){
      readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u306E\u89E3\u91C8\u304C\u8907\u6570\u3042\u308A\u307E\u3059\u3002\u9078\u3093\u3067\u304F\u3060\u3055\u3044: "+q;
      showCandidates(list.map(mc=>({title:mapcodeTitle(mc),run:async()=>jumpMapcode(mc,true)})),true);
      return true;
    }
    return false;
  }
  if(/^\\d+$/.test(norm)&&norm.length>=6){
    const cands=mapcodeInterpretations(norm);
    if(cands.length===1){await cands[0].run();candidatesEl.innerHTML="";return true;}
    if(cands.length>1){
      readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u306E\u89E3\u91C8\u304C\u8907\u6570\u3042\u308A\u307E\u3059\u3002\u9078\u3093\u3067\u304F\u3060\u3055\u3044: "+q;
      showCandidates(cands,true);return true;
    }
    return false;
  }
  if(/^[\\d ]+$/.test(norm)){
    const list=mapcodeTokenInterpretations(norm);
    if(list.length===1){jumpMapcode(list[0]);return true;}
    if(list.length>1){
      readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u306E\u89E3\u91C8\u304C\u8907\u6570\u3042\u308A\u307E\u3059\u3002\u9078\u3093\u3067\u304F\u3060\u3055\u3044: "+q;
      showCandidates(list.map(mc=>({title:mapcodeTitle(mc),run:async()=>jumpMapcode(mc,true)})),true);
      return true;
    }
  }
  return false;
}
async function jumpFromInput(raw,forcedType){
  // NFKC: fullwidth digits/letters/space/hyphen/plus/comma/asterisk -> ASCII,
  // so Japanese-IME variants do not fall through to place search.
  const q=raw.normalize("NFKC").replace(/[\\u2212\\u2010-\\u2015]/g,"-").trim();
  if(!q)return;
  inputSeq++;
  const type=forcedType||document.getElementById("qtype").value;
  candidatesEl.innerHTML="";
  readout.textContent="\u691C\u7D22\u4E2D: "+q;
  try{
    if(type==="place"){await jumpPlace(q);return;}
    if(type==="coords"){
      if(!jumpCoordsInput(q))readout.textContent="\u5EA7\u6A19\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    if(type==="plus"){
      if(!await jumpPlusInput(q))readout.textContent="Plus Code\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    if(type==="postal"){
      const d=q.replace(/[\\s\u3012-]/g,"");
      if(!/^\\d{7}$/.test(d)){readout.textContent="\u90F5\u4FBF\u756A\u53F7\u306F7\u6841\u3067\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044: "+q;return;}
      await jumpPostal(d);return;
    }
    if(type==="phone"){
      const d=q.replace(/[-\\s()]/g,"");
      if(!/^(\\+81|0)\\d{9,10}$/.test(d)){readout.textContent="\u96FB\u8A71\u756A\u53F7\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;return;}
      await jumpPhone(d);return;
    }
    if(type==="mapcode"){
      if(!await jumpMapcodeInput(q))readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    // ---- auto ----
    // URL paste (Google Maps etc.): extract coordinates / plus code
    if(/^https?:\\/\\//i.test(q)){
      let u;try{u=new URL(q);}catch(e){u=null;}
      const text=decodeURIComponent(q);
      let m=text.match(/!3d(-?\\d+\\.\\d+)!4d(-?\\d+\\.\\d+)/)||text.match(/@(-?\\d+\\.\\d+),(-?\\d+\\.\\d+)/)
        ||text.match(/[?&](?:q|query|ll|center)=(-?\\d+\\.\\d+)[,+ ](-?\\d+\\.\\d+)/);
      if(m){jumpTo(+m[1],+m[2],{zoom:17,note:"URL\u304B\u3089\u5EA7\u6A19\u3092\u62BD\u51FA"});return;}
      m=text.match(/([23456789CFGHJMPQRVWX]{4,8}\\+[23456789CFGHJMPQRVWX]{2,})/i);
      if(m&&m[1].indexOf("+")===8){const d=plusDecode(m[1]);if(d){jumpTo(d.lat,d.lon,{mode:"plus",bounds:[[d.latLo,d.lonLo],[d.latLo+d.latSize,d.lonLo+d.lonSize]],maxZoom:19,note:"URL\u304B\u3089Plus Code\u3092\u62BD\u51FA: "+m[1].toUpperCase()});return;}}
      const name=u?decodeURIComponent((u.pathname.match(/\\/place\\/([^/@]+)/)||[])[1]||"").replace(/\\+/g," "):"";
      if(name){await jumpPlace(name);return;}
      readout.textContent="URL\u304B\u3089\u5EA7\u6A19\u3092\u62BD\u51FA\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;return;
    }
    if(/[\xB0\u5EA6]/.test(q)){
      if(!jumpCoordsInput(q))readout.textContent="\u5EA6\u5206\u79D2\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    if(jumpCoordsInput(q))return;
    // Digits only (spaceless): collect every plausible interpretation.
    // 7 digits = mapcode (8 765 334) AND postal code, 10-11 digits starting
    // with 0 = phone, etc. Never fail on just one interpretation.
    if(q.includes("*")){
      if(!await jumpMapcodeInput(q))
        readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    if(/^\\d+$/.test(q)){
      const interps=[];
      if(/^0\\d{9,10}$/.test(q))
        interps.push({title:"\u96FB\u8A71\u756A\u53F7: "+q,run:async()=>jumpPhone(q,interps)});
      const mcInterps=mapcodeInterpretations(q);
      interps.push(...mcInterps.slice(0,1));
      if(q.length===7)
        interps.push({title:"\u90F5\u4FBF\u756A\u53F7: \u3012"+q.slice(0,3)+"-"+q.slice(3),
          run:async()=>jumpPostal(q,interps)});
      interps.push(...mcInterps.slice(1));
      if(q.length<6){
        for(const mc of mapcodeTokenInterpretations(q))
          interps.push({title:mapcodeTitle(mc),run:async()=>jumpMapcode(mc,true)});
      }
      if(interps.length===1){await interps[0].run();candidatesEl.innerHTML="";return;}
      if(interps.length>1){
        readout.textContent="\u89E3\u91C8\u304C\u8907\u6570\u3042\u308A\u307E\u3059\u3002\u9078\u3093\u3067\u304F\u3060\u3055\u3044: "+q+
          "\\n\uFF08\u5165\u529B\u30BF\u30A4\u30D7\u3092\u5207\u308A\u66FF\u3048\u308B\u3068\u78BA\u5B9A\u51E6\u7406\u3067\u304D\u307E\u3059\uFF09";
        showCandidates(interps,true);return;
      }
      readout.textContent="\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;return;
    }
    // Hyphenated postal code 144-0041 / \u30121440041
    let m=q.match(/^(?:\u3012\\s*)?(\\d{3})-(\\d{4})$/);
    if(m){await jumpPostal(m[1]+m[2]);return;}
    m=q.match(/^\u3012\\s*(\\d{7})$/);
    if(m){await jumpPostal(m[1]);return;}
    // Phone with hyphens / +81
    const digits=q.replace(/[-\\s()]/g,"");
    if(/^(\\+81|0)\\d{9,10}$/.test(digits)&&/[-\\s()+]/.test(q)){
      await jumpPhone(digits);return;
    }
    if(q.includes("+")){
      if(!await jumpPlusInput(q))
        readout.textContent="Plus Code\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    if(/^[\\d ]+$/.test(q)){
      if(!await jumpMapcodeInput(q))
        readout.textContent="\u30DE\u30C3\u30D7\u30B3\u30FC\u30C9\u3068\u3057\u3066\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+q;
      return;
    }
    await jumpPlace(q);
  }catch(e){
    readout.textContent="\u691C\u7D22\u306B\u5931\u6557\u3057\u307E\u3057\u305F: "+q+"\uFF08"+e.message+"\uFF09";
  }
}
async function jumpPlace(q){
  const seq=inputSeq;
  const list=await geocodePlace(q);
  if(seq!==inputSeq)return;
  if(!list.length){readout.textContent="\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F: "+q;return;}
  showCandidates(list);
  jumpTo(list[0].lat,list[0].lon,{zoom:16,note:list[0].title,keepCandidates:true});
}
async function jumpPhone(digits,restore=null){
  const seq=inputSeq;
  // No official free phone->place API. Search OSM phone/contact:phone tags
  // via Overpass; only jump on an exact tag match.
  const nat=digits.startsWith("+81")?"0"+digits.slice(3):digits;
  const rest=nat.slice(1);
  const pat="^(\\\\\\\\+81|0)"+rest.split("").join("[- ]?")+"$";
  const query=\`[out:json][timeout:60];area["ISO3166-1"="JP"][admin_level=2]->.jp;(nwr["phone"~"\${pat}"](area.jp);nwr["contact:phone"~"\${pat}"](area.jp););out tags center 10;\`;
  readout.textContent="\u96FB\u8A71\u756A\u53F7\u3092\u691C\u7D22\u4E2D\u2026: "+nat;
  // 1) Wikidata (phone P1329 + coordinates P625)
  try{
    const sparql=\`SELECT ?itemLabel ?phone ?coord WHERE { ?item wdt:P1329 ?phone; wdt:P625 ?coord. FILTER(REPLACE(REPLACE(?phone,"[- ]",""),"^\\\\\\\\+81","0")="\${nat}") SERVICE wikibase:label { bd:serviceParam wikibase:language "ja,en". } } LIMIT 5\`;
    const wd=await fetchJson("https://query.wikidata.org/sparql?format=json&query="+encodeURIComponent(sparql),{},30000);
    if(seq!==inputSeq)return;
    const list=(wd.results.bindings||[]).map(b=>{
      const m=b.coord.value.match(/Point\\(([-\\d.]+) ([-\\d.]+)\\)/);
      return m?{title:b.itemLabel.value+"\uFF08"+b.phone.value+" / Wikidata\uFF09",lat:+m[2],lon:+m[1],zoom:17}:null;
    }).filter(Boolean);
    if(list.length){showCandidates(restore?[...restore,...list]:list,!!restore);jumpTo(list[0].lat,list[0].lon,{zoom:17,note:list[0].title,keepCandidates:true});return;}
  }catch(e){/* fall through to Overpass */}
  readout.textContent="\u96FB\u8A71\u756A\u53F7\u3092OSM\u3067\u691C\u7D22\u4E2D\u2026\uFF08\u6700\u59271\u5206\u307B\u3069\u304B\u304B\u308A\u307E\u3059\uFF09: "+nat;
  let elements=null,lastErr=null;
  for(const host of ["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"]){
    try{
      const data=await fetchJson(host,{method:"POST",body:new URLSearchParams({data:query})},70000);
      elements=data.elements||[];break;
    }catch(e){lastErr=e;}
  }
  if(seq!==inputSeq)return;
  if(elements===null){
    readout.textContent="\u96FB\u8A71\u756A\u53F7\u691C\u7D22\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF08Overpass\u5FDC\u7B54\u306A\u3057\uFF09: "+nat;
    if(restore)showCandidates(restore,true);
    return;
  }
  const list=elements.map(e=>{
    const lat=e.lat??(e.center&&e.center.lat),lon=e.lon??(e.center&&e.center.lon);
    if(lat==null)return null;
    const t=e.tags||{};
    return {title:(t.name||"(\u540D\u79F0\u306A\u3057)")+"\uFF08"+(t.phone||t["contact:phone"]||"")+"\uFF09",lat,lon,zoom:17};
  }).filter(Boolean);
  if(!list.length){
    readout.textContent="\u96FB\u8A71\u756A\u53F7\u3067\u306F\u7279\u5B9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: "+nat+"\\nWikidata\uFF0FOSM\u306B\u96FB\u8A71\u756A\u53F7\u304C\u767B\u9332\u3055\u308C\u305F\u65BD\u8A2D\u3060\u3051\u5F15\u3051\u307E\u3059\u3002";
    if(restore)showCandidates(restore,true);
    return;
  }
  showCandidates(restore?[...restore,...list]:list,!!restore);
  jumpTo(list[0].lat,list[0].lon,{zoom:17,note:list[0].title,keepCandidates:true});
}
document.getElementById("go").addEventListener("click",()=>{
  const q=document.getElementById("q");
  if(mobilePanelQuery.matches)q.blur();
  jumpFromInput(q.value);
});
document.getElementById("q").addEventListener("keydown",e=>{
  if(e.key==="Enter"){
    e.preventDefault();
    if(mobilePanelQuery.matches)e.target.blur();
    jumpFromInput(e.target.value);
  }
});

// ---- mobile panel: compact bottom sheet, settings behind a toggle ----
const panelEl=document.getElementById("panel");
const panelToggle=document.getElementById("panelToggle");
const panelClose=document.getElementById("panelClose");
const panelReopen=document.getElementById("panelReopen");
let panelHidden=false;
function setPanelHidden(hidden){
  panelHidden=hidden&&mobilePanelQuery.matches;
  panelEl.classList.toggle("panel-hidden",panelHidden);
  panelReopen.classList.toggle("panel-reopen-visible",panelHidden);
  if(!panelHidden&&mobilePanelQuery.matches)panelEl.scrollTop=0;
}
const noteDetails=document.getElementById("noteDetails");
const searchInput=document.getElementById("q");
const mobilePanelQuery=window.matchMedia("(max-width:640px), (max-height:500px) and (pointer:coarse)");
const desktopPlaceholder=searchInput.placeholder;
function setPanelExpanded(expanded){
  panelEl.classList.toggle("panel-collapsed",!expanded);
  panelToggle.setAttribute("aria-expanded",String(expanded));
  panelToggle.textContent=expanded?"\u9589\u3058\u308B":"\u8A2D\u5B9A";
  if(expanded)panelEl.scrollTop=0;
}
function collapsePanelForMapTap(){
  if(mobilePanelQuery.matches)setPanelExpanded(false);
}
function revealPanelResult(){
  if(!mobilePanelQuery.matches||panelHidden)return;
  setPanelExpanded(false);
  requestAnimationFrame(()=>{panelEl.scrollTop=0;});
}
function applyPanelLayout(){
  const mobile=mobilePanelQuery.matches;
  if(!mobile)setPanelHidden(false);
  setPanelExpanded(!mobile);
  noteDetails.open=!mobile;
  searchInput.placeholder=mobile?"\u30B3\u30FC\u30C9\u30FB\u5730\u540D\u30FB\u96FB\u8A71\u756A\u53F7":desktopPlaceholder;
  document.getElementById("unpin").textContent=mobile?"\u56FA\u5B9A\u3092\u89E3\u9664":"\u30DB\u30D0\u30FC\u8868\u793A\u306B\u623B\u3059";
  map.attributionControl.setPosition(mobile?"topright":"bottomright");
  requestAnimationFrame(()=>map.invalidateSize());
}
panelToggle.addEventListener("click",()=>{
  setPanelExpanded(panelEl.classList.contains("panel-collapsed"));
});
panelClose.addEventListener("click",()=>setPanelHidden(true));
panelReopen.addEventListener("click",()=>setPanelHidden(false));
if(mobilePanelQuery.addEventListener)mobilePanelQuery.addEventListener("change",applyPanelLayout);
else if(mobilePanelQuery.addListener)mobilePanelQuery.addListener(applyPanelLayout);
applyPanelLayout();

const params=new URLSearchParams(location.search);
let startLat=parseFloat(params.get("lat")), startLon=parseFloat(params.get("lon"));
let startZ=parseInt(params.get("z"),10);
if(!(startLat>=-85&&startLat<=85))startLat=NaN;
if(!(startLon>=-180&&startLon<=180))startLon=NaN;
if(!(startZ>=3&&startZ<=20))startZ=NaN;
if(params.get("mode")==="plus")document.querySelector("input[name=mode][value=plus]").checked=true;
setBase(params.get("base"));
if(Number.isFinite(startLat)&&Number.isFinite(startLon))
  map.setView([startLat,startLon],Number.isFinite(startZ)?startZ:16);
else if(Number.isFinite(startZ))map.setZoom(startZ);
redraw();
showPoint(Number.isFinite(startLat)&&Number.isFinite(startLon)?startLat:35.464849,
          Number.isFinite(startLat)&&Number.isFinite(startLon)?startLon:139.623076,true);
// expose for verification
window.__verify={mapcodeInfo,plusEncode,plusDecode,decodeMapcode,tokyoToWgs84,wgs84ToTokyo,mapcodeCellBounds,map,redraw,currentMode,bases,setBase,jumpFromInput,parseMapcodeInput,mapcodeTokenInterpretations,plusRecover,mapcodeSegmentations,formatMapcode,compactMapcode,googleMapsUrl,movilinkRouteUrl,destinationName,ZONE_ORIGINS,get labelSpecs(){return labelSpecs;},get pinned(){return pinned;},get currentBase(){return currentBase;}};
<\/script></body></html>
`;var Dt={motorway:10,trunk:9,primary:8,secondary:7,tertiary:6,unclassified:4,residential:3,service:1,living_street:1},jt=new Set([...Object.keys(Dt),"motorway_link","trunk_link","primary_link","secondary_link","tertiary_link"]),Nt=new Set(["residential","service","unclassified","living_street"]),ue=new Set(["motorway","trunk","primary","secondary"]),W=l((t,e)=>Math.hypot((t.lat-e.lat)*111e3,(t.lon-e.lon)*91e3),"dist"),et=l((t,e)=>Math.atan2((e.lon-t.lon)*91e3,(e.lat-t.lat)*111e3)*180/Math.PI,"bearing");function de(t){let e=new Map,i=new Map,n=new Map,o=l((s,a,r,h)=>{i.has(s)||i.set(s,[]),i.get(s).push({to:a,tags:r,length:h})},"addEdge");for(let s of t)if(s.type==="node"){let a=String(s.id);(!e.get(a)||Object.keys(s.tags||{}).length>0)&&e.set(a,{lat:s.lat,lon:s.lon,tags:s.tags||{}})}for(let s of t){if(s.type!=="way"||!s.geometry)continue;let a=s.tags||{};if(!jt.has(a.highway))continue;let r=s.geometry.map((d,p)=>{let f=s.nodes?.[p]!=null?String(s.nodes[p]):`${d.lat.toFixed(6)},${d.lon.toFixed(6)}`;return e.has(f)||e.set(f,{lat:d.lat,lon:d.lon,tags:{}}),f}),h=a.name||a.ref;if(h)for(let d of r)n.has(d)||n.set(d,new Set),n.get(d).add(h);let c=["yes","1","true"].includes(a.oneway),u=a.oneway==="-1";for(let d=0;d+1<r.length;d++){let p=r[d],f=r[d+1],g=W(e.get(p),e.get(f));u||o(p,f,a,g),c||o(f,p,a,g)}}return{nodes:e,edges:i,roadNamesAt:n}}l(de,"buildGraph");function pe(t){let e=Dt[(t.highway||"").replace("_link","")]??2;(t.name||t.ref)&&(e+=3);let i=parseInt(t.lanes,10);return Number.isFinite(i)&&(e+=Math.min(i,6)*.5),e}l(pe,"roadScore");function fe(t,e,i,n,o){if(Math.abs(t)<25)return 0;let s=e.tags.highway==="traffic_signals";if(Math.abs(t)>160)return 1e5;let a;if(s)a=t<0?20:80;else if(t<0)a=2e3;else{if(a=4e3,Nt.has(n.highway)&&ue.has(o.highway))return 1e6;Nt.has(n.highway)&&(a+=1e3)}return e.tags.name&&(a-=15),(i?.size||0)>=2&&(a-=10),a-=pe(o)*3,a}l(fe,"turnCost");function me(t,e,i=900){let{nodes:n,edges:o,roadNamesAt:s}=t,a=null,r=1/0;for(let[m,v]of o)for(let x of v){let z=n.get(m),C=n.get(x.to),P={lat:(z.lat+C.lat)/2,lon:(z.lon+C.lon)/2},w=W(P,e);w<r&&(r=w,a=[m,x.to])}if(!a)return null;l((m,v)=>{let x=(n.get(v).lon-n.get(m).lon)*91e3,z=(n.get(v).lat-n.get(m).lat)*111e3,C=(e.lon-n.get(m).lon)*91e3,P=(e.lat-n.get(m).lat)*111e3;return x*P-z*C},"cross")(a[0],a[1])<=0&&a.reverse();let c=l((m,v,x)=>`${m}|${v||""}|${x?1:0}`,"key"),u=new Map,d=new Map,p=[],f=l(m=>{p.push(m),p.sort((v,x)=>v[0]-x[0])},"push");for(let[m,v]of n)W(v,e)>i&&o.has(m)&&(u.set(c(m,null,!1),0),f([0,m,null,null,!1]));let g=null;for(;p.length;){let[m,v,x,z,C]=p.shift();if(m>(u.get(c(v,x,C))??1/0))continue;if(C&&x===a[0]&&v===a[1]){g=[v,x,z,C];break}let P=x?et(n.get(x),n.get(v)):null;for(let w of o.get(v)||[]){if(w.to===x)continue;let J=0,I=C;if(P!==null){let wt=(et(n.get(v),n.get(w.to))-P+540)%360-180;J=fe(wt,n.get(v),s.get(v),{highway:z},w.tags),Math.abs(wt)>=25&&n.get(v).tags.highway==="traffic_signals"&&(I=!0)}let O=m+w.length+J,T=c(w.to,v,I);O<(u.get(T)??1/0)&&(u.set(T,O),d.set(T,[v,x,z,C]),f([O,w.to,v,w.tags.highway,I]))}}if(!g)return null;let y=[],_=g;for(;_;)y.push(_[0]),_=d.get(c(_[0],_[1],_[3]));return y.reverse(),{path:y,turns:_e(t,y)}}l(me,"findLeftApproach");function ge(t,e,i){let n=Math.max(W(t,e),1),o=Math.min(i/n,.9);return{lat:t.lat+(e.lat-t.lat)*o,lon:t.lon+(e.lon-t.lon)*o}}l(ge,"pointAfter");function _e(t,e){let{nodes:i,roadNamesAt:n}=t,o=[];for(let s=1;s+1<e.length;s++){let a=et(i.get(e[s-1]),i.get(e[s])),h=(et(i.get(e[s]),i.get(e[s+1]))-a+540)%360-180;if(Math.abs(h)<25)continue;let c=i.get(e[s]);o.push({index:s,at:{lat:c.lat,lon:c.lon},turn:h<0?"left":"right",signal:c.tags.highway==="traffic_signals",name:c.tags.name||null,roads:[...n.get(e[s])||[]],viaAfter:ge(c,i.get(e[s+1]),25)})}return o}l(_e,"extractTurns");function ve(t,e,i=3){let{nodes:n}=t,{path:o,turns:s}=e,a=s.slice(-i),r=[];if(a.length===0){for(let c of[250,60]){let u=o.length-1,d=0;for(;u>0&&d<c;)d+=W(n.get(o[u-1]),n.get(o[u])),u--;r.push({...n.get(o[u]),name:"\u901A\u904E"})}return r}for(let c of a){let u=c.index,d=0;for(;u>0&&d<200;)d+=W(n.get(o[u-1]),n.get(o[u])),u--;let p=n.get(o[Math.max(u,c.index-1)]);r.push({...p,name:"\u901A\u904E",anchor:!0}),r.push({...c.viaAfter,name:"\u901A\u904E"})}let h=[];for(let c of r)c.anchor&&h.length&&W(c,h[h.length-1])<=60||h.push(c);return h}l(ve,"viaPointsFor");function ye(t){let e=[],i=/<node id="(\d+)"[^>]* lat="([\d.-]+)" lon="([\d.-]+)"(\/>|>([\s\S]*?)<\/node>)/g,n;for(;n=i.exec(t);){let a={};if(n[5])for(let r of n[5].matchAll(/<tag k="([^"]+)" v="([^"]*)"\/>/g))a[r[1]]=r[2];(a.highway==="traffic_signals"||a.name)&&e.push({type:"node",id:n[1],lat:Number(n[2]),lon:Number(n[3]),tags:a}),e.push({type:"coord",id:n[1],lat:Number(n[2]),lon:Number(n[3])})}let o=new Map(e.filter(a=>a.type==="coord").map(a=>[a.id,a])),s=/<way id="(\d+)"[^>]*>([\s\S]*?)<\/way>/g;for(;n=s.exec(t);){let a={};for(let c of n[2].matchAll(/<tag k="([^"]+)" v="([^"]*)"\/>/g))a[c[1]]=c[2];if(!jt.has(a.highway))continue;let r=[...n[2].matchAll(/<nd ref="(\d+)"\/>/g)].map(c=>c[1]),h=r.map(c=>o.get(c)).filter(Boolean).map(c=>({lat:c.lat,lon:c.lon}));h.length>=2&&e.push({type:"way",id:n[1],nodes:r,geometry:h,tags:a})}return e.filter(a=>a.type!=="coord").concat([...o.values()].map(a=>({type:"node",...a,tags:{}})))}l(ye,"parseOsmXml");async function Ft(t,e=1100){let i=e/111e3,n=e/91e3,o=[t.lon-n,t.lat-i,t.lon+n,t.lat+i].map(h=>h.toFixed(6)).join(","),s=await fetch(`https://api.openstreetmap.org/api/0.6/map?bbox=${o}`,{headers:{"User-Agent":"go.usuiensan.dev left-approach (personal)"},signal:AbortSignal.timeout(2e4),cf:{cacheTtl:86400,cacheEverything:!0}});if(!s.ok)throw new Error(`OSM API ${s.status}`);let a=de(ye(await s.text())),r=me(a,t,e*.65);return r?{vias:ve(a,r),turns:r.turns}:null}l(Ft,"fetchLeftApproachVias");var xe="https://d1vi1on7fqof1y.cloudfront.net/?",be="https://go.usuiensan.dev/route",Je={async fetch(t){let e=new URL(t.url);try{if(e.pathname==="/api/movilink"&&t.method==="POST"){let n=await t.json(),o=Pe(n);return o.leftApproach=n.leftApproach===!0,o.leftApproach&&await Ht(o),nt({url:Me(o),links:Gt(o)})}if(e.pathname==="/mapcode-grid"&&(t.method==="GET"||t.method==="HEAD"))return we(t.method==="HEAD");if(e.pathname==="/api/reverse"&&t.method==="GET"){let n=Number(e.searchParams.get("lat")),o=Number(e.searchParams.get("lon"));return!Number.isFinite(n)||!Number.isFinite(o)?nt({error:"lat and lon are required"},400):nt({name:await $t(n,o)})}if(e.pathname!=="/movilink"&&e.pathname!=="/route"||t.method!=="GET"&&t.method!=="HEAD")return new Response("Not Found",{status:404});let i=Le(e.searchParams);return i.leftApproach=["1","true"].includes(e.searchParams.get("left")),i.leftApproach&&await Ht(i),await Be(i),Se(i,t.method==="HEAD")}catch(i){let n=i instanceof Error?i.message:"Invalid route";return e.pathname==="/api/movilink"?nt({error:n},400):new Response(`Invalid route: ${n}`,{status:400})}}};function we(t=!1){let e={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-cache","Content-Security-Policy":"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https: data:; connect-src https:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'","Referrer-Policy":"strict-origin-when-cross-origin","X-Content-Type-Options":"nosniff"};return new Response(t?null:Rt,{status:200,headers:e})}l(we,"mapcodeGridResponse");function Le(t){let e=t.get("from"),i=t.getAll("via"),n=t.get("to");if(!n)throw new Error('Missing "to" parameter');let o=e?yt(e):null,s=i.map(yt),a=yt(n),r=[...s,a];if(r.length>10)throw new Error("Too many destinations. Maximum is 10.");return{name:at(t.get("name")||a.name),from:o,points:r}}l(Le,"parseQueryRoute");function Pe(t){if(!t||typeof t!="object"||Array.isArray(t))throw new Error("Request body must be an object");if(t.via!==void 0&&!Array.isArray(t.via))throw new Error('"via" must be an array');if(t.to===void 0||t.to===null)throw new Error("Missing destination");let e=t.name===void 0||t.name===null?"ChatGPT Route":t.name;if(typeof e!="string")throw new Error('"name" must be a string');let i=at(e);if(!i)throw new Error("Route name is empty");let n=t.from===void 0||t.from===null?null:xt(t.from),o=(t.via||[]).map(xt),s=xt(t.to),a=[...o,s];if(a.length>10)throw new Error("Too many destinations. Maximum is 10.");return{name:i,from:n,points:a}}l(Pe,"parseBodyRoute");function Me(t){let{name:e,from:i,points:n}=t,o=n.slice(0,-1),s=n[n.length-1],a=[`name=${Ut(e)}`];i&&a.push(`from=${it(i)}`);for(let r of o)a.push(`via=${it(r)}`);return a.push(`to=${it(s)}`),t.leftApproach&&a.push("left=1"),`${be}?${a.join("&")}`}l(Me,"makePublicUrl");function Ut(t){return at(t).replaceAll(" ","+")}l(Ut,"urlName");function it(t){return`${Zt(Number(t.lat),Number(t.lon))??`${t.lat},${t.lon}`},${Ut(t.name)}`}l(it,"pointParam");function Te({name:t,from:e,points:i}){let n=[`rpn=${t}`];e&&(n.push(`dep_lat=${e.lat}`),n.push(`dep_lon=${e.lon}`),n.push(`dep_pn=${e.name}`)),i.forEach((s,a)=>{n.push(`dest[${a}]_lat=${s.lat}`),n.push(`dest[${a}]_lon=${s.lon}`),n.push(`dest[${a}]_pn=${s.name}`)});let o=Vt(n.join("&"));return xe+o}l(Te,"makeMovilinkUrl");function Gt(t){return{movilink:Te(t),googleMaps:ke(t),appleMaps:ze(t),yahooCarnavi:Ee(t),carnavitime:Ce(t)}}l(Gt,"makeAppLinks");function st({from:t,points:e}){return{from:t,vias:e.slice(0,-1),to:e[e.length-1]}}l(st,"splitRoute");function K(t){return`${t.lat},${t.lon}`}l(K,"coordPair");function ke(t){let{from:e,vias:i,to:n}=st(t),o=new URL("https://www.google.com/maps/dir/");return o.searchParams.set("api","1"),o.searchParams.set("travelmode","driving"),e&&o.searchParams.set("origin",K(e)),i.length>0&&o.searchParams.set("waypoints",i.map(K).join("|")),o.searchParams.set("destination",K(n)),o.toString()}l(ke,"makeGoogleMapsUrl");function ze(t){let{from:e,vias:i,to:n}=st(t),o=new URL("https://maps.apple.com/directions");o.searchParams.set("mode","driving"),e&&o.searchParams.set("source",K(e));for(let s of i)o.searchParams.append("waypoint",K(s));return o.searchParams.set("destination",K(n)),o.toString()}l(ze,"makeAppleMapsUrl");function Ee(t){let{from:e,vias:i,to:n}=st(t);if(i.length>3)return null;let o=l(a=>`${a.lat},${a.lon},${encodeURIComponent(a.name)}`,"point");return`yjcarnavi://navi/select?${[e?o(e):"current",...i.map(o),o(n)].map(a=>`point=${a}`).join("&")}`}l(Ee,"makeYahooCarnaviUrl");function Ce(t){let{from:e,vias:i,to:n}=st(t);if(i.length>8)return null;let o=l(r=>Math.round(Number(r)*36e5),"mas"),s=new URLSearchParams({datum:"wgs84"}),a=l((r,h)=>{s.set(`${r}_name`,h.name),s.set(`${r}_lat`,String(o(h.lat))),s.set(`${r}_lon`,String(o(h.lon)))},"addPoint");return e&&a("s",e),i.forEach((r,h)=>a(`via${h+1}`,r)),a("g",n),`carnavitime://route?${s.toString()}`}l(Ce,"makeCarnavitimeUrl");async function Ht(t){let e=t.points[t.points.length-1];try{let i=await Ft({lat:Number(e.lat),lon:Number(e.lon)});if(!i||i.vias.length===0){t.leftApproachNote="\u5DE6\u5BC4\u305B\u7D4C\u7531\u5730\u3092\u751F\u6210\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F";return}let n=i.vias.map(s=>ot(s.lat.toFixed(6),s.lon.toFixed(6),"\u901A\u904E")),o=9-(t.points.length-1);t.points=[...n.slice(-Math.max(o,0)),...t.points],t.leftApproachTurns=i.turns.slice(-3)}catch{t.leftApproachNote="\u5DE6\u5BC4\u305B\u7D4C\u7531\u5730\u306E\u751F\u6210\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF08\u9053\u8DEF\u30C7\u30FC\u30BF\u53D6\u5F97\u4E0D\u53EF\uFF09"}}l(Ht,"applyLeftApproach");function Se(t,e=!1){let i=Gt(t),n=i.movilink,o=Ae(n),s=[["moviLink\u3067\u958B\u304F",i.movilink,null],["Google\u30DE\u30C3\u30D7\u3067\u958B\u304F",i.googleMaps,null],["Apple\u30DE\u30C3\u30D7\u3067\u958B\u304F",i.appleMaps,null],["Yahoo!\u30AB\u30FC\u30CA\u30D3\u3067\u958B\u304F",i.yahooCarnavi,"Yahoo!\u30AB\u30FC\u30CA\u30D3\u306F\u7D4C\u7531\u57303\u304B\u6240\u307E\u3067"],["\u30AB\u30FC\u30CA\u30D3\u30BF\u30A4\u30E0\u3067\u958B\u304F",i.carnavitime,"\u30AB\u30FC\u30CA\u30D3\u30BF\u30A4\u30E0\u306F\u7D4C\u7531\u57308\u304B\u6240\u307E\u3067"]].map(([d,p,f])=>p?`<a class="open" href="${F(p)}">${d}</a>`:`<p class="note">${d}\uFF08${f}\u306E\u305F\u3081\u3001\u3053\u306E\u30EB\u30FC\u30C8\u3067\u306F\u958B\u3051\u307E\u305B\u3093\uFF09</p>`).join(`
    `),a=F(t.name),r=t.from?F(t.from.name):"\u73FE\u5728\u5730",h=t.points.map((d,p)=>{let f=p===t.points.length-1?"\u76EE\u7684\u5730":`\u7D4C\u7531\u5730 ${p+1}`,g=Ie(d);return`<li><span>${f}</span><strong>${F(d.name)}</strong><small>Plus Code: ${F(g.plusCode)}<br>MAPCODE: ${F(g.mapcode)}</small></li>`}).join(""),c=`<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>\u30EB\u30FC\u30C8\u3092\u958B\u304F</title>
  <style>
    :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
    body { margin: 0; padding: 24px; background: Canvas; color: CanvasText; }
    main { max-width: 560px; margin: 0 auto; }
    h1 { font-size: 1.4rem; margin: 0 0 8px; }
    .route-name { margin: 0 0 20px; opacity: .8; }
    .route { margin: 0 0 24px; padding: 0; list-style: none; }
    .route li { display: grid; grid-template-columns: 5.5rem 1fr; gap: 8px; padding: 10px 0; border-bottom: 1px solid color-mix(in srgb, CanvasText 18%, transparent); }
    .route span { opacity: .65; }
    .route small { grid-column: 2; white-space: nowrap; opacity: .8; }
    .qr { display: block; box-sizing: border-box; width: min(272px, 100%); height: auto; margin: 32px auto; padding: 16px; background: white; }
    .open { display: block; margin: 12px 0; padding: 14px 18px; border-radius: 10px; text-align: center; text-decoration: none; font-weight: 700; background: ButtonFace; color: ButtonText; border: 1px solid color-mix(in srgb, CanvasText 30%, transparent); }
    .note { margin-top: 16px; font-size: .9rem; opacity: .7; line-height: 1.5; }
  </style>
</head>
<body>
  <main>
    <h1>\u30EB\u30FC\u30C8\u3092\u958B\u304F</h1>
    <p class="route-name">${a}</p>
    <ul class="route">
      <li><span>\u51FA\u767A\u5730</span><strong>${r}</strong></li>
      ${h}
    </ul>
    ${t.leftApproach?`<p class="note">\u76EE\u7684\u5730\u5DE6\u5BC4\u305B\u30E2\u30FC\u30C9${t.leftApproachNote?`\uFF08${F(t.leftApproachNote)}\uFF09`:""}</p>`:`<a class="open" href="?${F(new URLSearchParams({name:t.name,to:it(t.points[t.points.length-1]),left:"1"}).toString())}">\u76EE\u7684\u5730\u5DE6\u5BC4\u305B\u30E2\u30FC\u30C9\u3067\u958B\u304F</a>`}
    ${s}
    <img class="qr" src="${o}" alt="moviLink URI\u306EQR\u30B3\u30FC\u30C9" width="240" height="240">
    <p class="note">QR\u30B3\u30FC\u30C9\u3092\u8AAD\u307F\u53D6\u308B\u3068\u3001moviLink\u306EBase64 URI\u3092\u305D\u306E\u307E\u307E\u958B\u3051\u307E\u3059\u3002\u5404\u30DC\u30BF\u30F3\u306F\u5BFE\u5FDC\u30A2\u30D7\u30EA\u304C\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3055\u308C\u305F\u7AEF\u672B\u3067\u5229\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002</p>
  </main>
</body>
</html>`,u={"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Content-Security-Policy":"default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"};return new Response(e?null:c,{status:200,headers:u})}l(Se,"launchPageResponse");function Ae(t){let e=new qt.default({content:t,padding:4,width:240,height:240,color:"#000000",background:"#ffffff"}).svg();return`data:image/svg+xml;base64,${Vt(e)}`}l(Ae,"makeQrDataUri");function Ie(t){try{return{plusCode:new Wt.OpenLocationCode().encode(Number(t.lat),Number(t.lon)),mapcode:_t(Number(t.lat),Number(t.lon))??"\u7B97\u51FA\u3067\u304D\u307E\u305B\u3093"}}catch{return{plusCode:"\u7B97\u51FA\u3067\u304D\u307E\u305B\u3093",mapcode:"\u7B97\u51FA\u3067\u304D\u307E\u305B\u3093"}}}l(Ie,"getLocationCodes");function yt(t){let e=String(t).trim(),i=e.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s*,\s*([\s\S]*))?$/);if(i)return ot(i[1],i[2],i[3]?.trim()||"\u76EE\u7684\u5730");let n=e.indexOf(","),o=n<0?e:e.slice(0,n).trim(),s=n<0?"":e.slice(n+1).trim(),a=vt(o);if(a)return ot(a.lat.toFixed(6),a.lon.toFixed(6),s||a.code);throw new Error(`Point must be mapcode,name or latitude,longitude,name: ${t}`)}l(yt,"parseRoutePoint");function xt(t){if(!t||typeof t!="object"||Array.isArray(t))throw new Error("Invalid point");if(t.lat===void 0||t.lon===void 0)throw new Error("Point must include lat and lon");return ot(t.lat,t.lon,t.name)}l(xt,"parsePointObject");function ot(t,e,i){let n=Number(t),o=Number(e);if(typeof i!="string"||!i.trim())throw new Error("Point name is empty");let s=at(i);if(!Number.isFinite(n)||n<-90||n>90)throw new Error(`Invalid latitude: ${n}`);if(!Number.isFinite(o)||o<-180||o>180)throw new Error(`Invalid longitude: ${o}`);return{lat:String(n),lon:String(o),name:s}}l(ot,"validatePoint");var bt=new Map;function Oe(t){return t==="\u76EE\u7684\u5730"||/^[0-9]+( [0-9]{3}){0,2}\*[0-9]{2}$/.test(t)}l(Oe,"isPlaceholderName");async function Be(t){let e=[...t.from?[t.from]:[],...t.points];await Promise.all(e.map(async i=>{if(!Oe(i.name))return;let n=await $t(Number(i.lat),Number(i.lon));n&&(t.name===i.name&&(t.name=n),i.name=n)}))}l(Be,"resolvePlaceholderNames");async function $t(t,e){let i=`${t.toFixed(3)},${e.toFixed(3)}`;if(bt.has(i))return bt.get(i);let n=null;try{let o=`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${t}&lon=${e}&zoom=18&accept-language=ja`,s=await fetch(o,{headers:{"User-Agent":"go.usuiensan.dev route naming (personal)"},signal:AbortSignal.timeout(5e3),cf:{cacheTtl:86400,cacheEverything:!0}});if(s.ok){let a=await s.json();n=Ze(a.address||{})}}catch{n=null}return n&&bt.set(i,n),n}l($t,"reverseName");function Ze(t){let e=l(p=>typeof p=="string"&&/[\u3040-\u30ff\u3400-\u9fff]/.test(p)?p.trim():null,"jp"),i=e(t.city)||e(t.town)||e(t.village)||e(t.county),n=e(t.suburb),o=e(t.neighbourhood),s=e(t.quarter),a=o||s,r=e(t.road),h=r&&/(通り|街道|国道|県道|府道|都道|環七|バイパス)$/.test(r)?r:null,c=typeof t.house_number=="string"?t.house_number.trim():null,u=[];i&&u.push(i),n&&n!==i&&!(i&&i.includes(n))&&u.push(n),a&&!u.some(p=>p.includes(a))&&u.push(a);let d=u.join("");return d&&c&&(d+=c),!d&&h?d=h:d&&!a&&h&&(d+=h),d||null}l(Ze,"composeAddressName");function at(t){return String(t).trim().replaceAll("&","\uFF06").replaceAll("=","\uFF1D").replaceAll("#","\uFF03").replaceAll("?","\uFF1F").replaceAll("+","\uFF0B").replaceAll("%","\uFF05")}l(at,"cleanName");function Vt(t){let e=new TextEncoder().encode(t),i="";for(let n of e)i+=String.fromCharCode(n);return btoa(i)}l(Vt,"utf8ToBase64");function F(t){return String(t).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}l(F,"escapeHtml");function nt(t,e=200){return new Response(JSON.stringify(t),{status:e,headers:{"Content-Type":"application/json; charset=utf-8"}})}l(nt,"jsonResponse");export{Je as default};
//# sourceMappingURL=index.js.map
