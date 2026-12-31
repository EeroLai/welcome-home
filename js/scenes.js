// 場景的背景圖。圖在 assets/bg/，由 tools/build-bg.py 產生。
// 座標用 1600x900。crop 是要看的範圍 [x, y, 寬, 高]，會放大到填滿畫面。soft 是人站在前面、背景要糊一點
const FULL=[0,0,1600,900];
const scenery=(name,{crop=FULL,key=name,soft=0,side='xMid'}={})=>`<div class="bg${soft?' soft':''}" data-keep="${key}"><svg class="fill" viewBox="${crop.join(' ')}" preserveAspectRatio="${side}YMid slice" aria-hidden="true"><image href="assets/bg/${name}.webp" width="1600" height="900"/></svg></div>`;

const wideSvg=(h,inner,c='')=>`<svg class="wide ${c}" viewBox="0 0 600 ${h}" style="aspect-ratio:600/${h}" aria-hidden="true">${inner}</svg>`;
// 先載好，換場景才不會閃一下
if(typeof Image=='function')window.addEventListener('load',()=>['shop','shop-rain','shop-wide','street','street-rain','door','office','room','cafe','alley','coffee','cat','kai','player'].forEach(n=>{new Image().src=`assets/bg/${n}.webp`}));
