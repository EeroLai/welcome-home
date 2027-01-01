// 不會動的角色圖：頭像用。拍立得在 snap.js，會動的在 doll.js。
const STILL={fake:'sho_fake'};
const stillOf=(who,mood)=>`assets/doll/still_${who=='hiyo'?'ruri_calm':STILL[mood]||'sho_tired'}.webp`;
// 半身，600x900 的座標，頭部中心約在 x=300
const girl=(who,mood)=>`<svg x="-90" y="0" width="780" height="900" viewBox="-90 0 780 900"><image href="${stillOf(who,mood)}" x="-318" y="27" width="1229" height="1891"/></svg>`;
// 會動的角色放在這裡，由 Doll.mount 接手
const DOLL_OF={yuzu:'sho',hiyo:'ruri',yuan:'yuan'};
// light 是店裡的光（room、rain），x 是遠一點的時候站在畫面的哪裡
const doll=(who,mood,{light='',x='',act='',watch=0}={})=>`<div class="doll${x?' far':''}" data-who="${DOLL_OF[who]}" data-mood="${mood}" data-light="${light}" data-act="${act}"${watch?' data-watch':''}${x?` style="--x:${x}"`:''}></div>`;
