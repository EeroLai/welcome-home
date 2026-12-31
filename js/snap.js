// ===== 拍立得 =====
// 每一張的表情、手勢、站的位置、背景和她畫的東西都不一樣。用 doll.js 的角色現場畫出來。
// her：x 臉的中心、y 頭頂、k 大小、tilt 歪多少。him：x y w，flip 左右相反，沒有寫就是她一個人的照片。
// bg：檔名和要看的範圍（左、上、寬）。light：照片的顏色。ink：她畫了什麼，[圖案, x, y, 大小, 角度]
// pen：字寫在照片上的哪裡（從左、上算，百分比）、歪幾度、筆的顏色，v:1 是直寫。沒有就只寫在白邊
// who：不寫就是宵，'ruri' 是琉璃，簽名也會跟著換。
// sign：簽名在哪裡。r、l 是白邊的右邊、左邊，寫成 {x,y,r,c} 是簽在照片上，0 不簽
const SNAP_W=600,SNAP_H=560,SPARE=50; // SPARE：人歪著的時候，邊緣才不會露出來
const SNAPS={
  // 剛拍的那張，看玩家選了什麼
  half:{pen:{x:4,y:83,r:-5,c:'#fff8fb'},sign:'r',mood:'fake',act:'half',her:{x:414,y:92,k:.5,tilt:-.03},him:{x:-66,y:92,w:356,tilt:.03},bg:['shop',620,60,1080],light:'#ff9dbd22',ink:[['heart',300,120,46,-8],['heart',78,60,26,-16],['heart',540,62,24,14]]},
  wave:{pen:{x:4,y:4,r:-4,c:'#fff3a8'},sign:{x:6,y:70,r:-9,c:'#fff8fb'},mood:'real',act:'wave',her:{x:372,y:74,k:.52,tilt:.05},him:{x:-92,y:112,w:350,tilt:-.03},bg:['shop',1300,40,940],light:'#ffd29a26',ink:[['star',556,70,24,10],['star',36,128,15,-12],['smile',538,476,30,8]]},
  apart:{pen:{x:40,y:7,r:2,c:'#ffe6f0',v:1},sign:'r',mood:'fake',act:'clasp',her:{x:452,y:104,k:.47,tilt:.03},him:{x:-118,y:88,w:360,tilt:-.03},bg:['shop-wide',250,40,1060],light:'#c9a6ff1f',ink:[['heart',70,58,24,-12],['spark',552,58,22,0]]},
  // 第 2 到 7 次
  door:{pen:{x:4,y:3,r:-3,c:'#fff8fb'},sign:0,mood:'smile',act:'wow',her:{x:206,y:92,k:.5,tilt:-.05},him:{x:322,y:104,w:360,flip:1,tilt:.05},bg:['shop',60,40,980],light:'#ffb7a626',ink:[['ears',514,158,96,4],['arrow',436,66,46,14],['bunny',560,486,34,8]]},
  close:{sign:{x:58,y:74,r:-8,c:'#fff3a8'},mood:'calm',act:'talk',her:{x:318,y:34,k:.68,tilt:.06},bg:['shop-wide',0,120,860],light:'#ffd9a02e',ink:[['spark',70,70,30,0],['heart',538,66,28,16]]},
  far:{sign:'l',mood:'fake',act:'cheer',her:{x:392,y:150,k:.43,tilt:.02},him:{x:-24,y:186,w:300,tilt:.06},bg:['shop-wide',760,0,900],light:'#a9b8ff1f',ink:[['heart',500,96,30,10]]},
  tired:{sign:0,mood:'tired',act:'rest',her:{x:426,y:98,k:.48,tilt:-.03},him:{x:-60,y:88,w:350},bg:['shop',620,60,1080],light:'#5a4a7a40',ink:[]},
  // 第 8 到 13 次
  rain:{pen:{x:4,y:8,r:3,c:'#e4efff',v:1},sign:'r',mood:'real',act:'clasp',her:{x:334,y:80,k:.52,tilt:-.04},him:{x:-150,y:104,w:350,tilt:.05},bg:['shop-rain',640,80,1000],light:'#8fa8e02b',ink:[['umbrella',548,452,56,10]]},
  behind:{pen:{x:52,y:5,r:4,c:'#fff8fb'},sign:'r',mood:'smile',act:'wave',her:{x:452,y:158,k:.37,tilt:.09},him:{x:-96,y:56,w:470,tilt:-.03},bg:['shop',40,20,1100],light:'#ffc3a622',ink:[['arrow',540,112,42,74],['smile',52,60,26,-8]]},
  seat:{pen:{x:5,y:82,r:3,c:'#fff3a8'},sign:'l',mood:'calm',act:'pinch',her:{x:190,y:112,k:.47,tilt:.05},him:{x:300,y:78,w:350,flip:1,tilt:-.02},bg:['shop-wide',640,60,980],light:'#d9b6ff1c',ink:[['spark',540,60,24,0]]},
  sorry:{sign:'r',mood:'uneasy',act:'clasp',her:{x:356,y:104,k:.5,tilt:-.05},him:{x:-176,y:96,w:360,tilt:.02},bg:['shop',1240,120,880],light:'#8f7aa82b',ink:[]},
  // 約會那張，她穿日常服
  date:{who:'yuan',pen:{x:5,y:4,r:-4,c:'#fff8fb'},sign:{x:70,y:74,r:-8,c:'#fff3a8'},mood:'real',act:'rest',her:{x:428,y:96,k:.47,tilt:-.05},him:{x:-60,y:92,w:350,tilt:.05},bg:['alley',860,40,1000],light:'#ffc3a622',ink:[['ears',428,150,104,-3],['ears',116,196,92,4],['heart',282,96,34,-6]]},
  // 琉璃的。她每張都很吵
  ruri1:{who:'ruri',pen:{x:5,y:5,r:-5,c:'#fff3a8'},sign:{x:55,y:80,r:-7,c:'#fff8fb'},mood:'smile',act:'wow',her:{x:396,y:86,k:.52,tilt:-.06},him:{x:-90,y:100,w:350,tilt:.04},bg:['shop',240,40,1000],light:'#ffd98a2b',ink:[['star',556,60,30,12],['star',508,112,16,-10],['heart',60,140,26,-12]]},
  ruri2:{who:'ruri',pen:{x:20,y:3,r:3,c:'#fff8fb'},sign:0,mood:'wink',act:'point',her:{x:300,y:40,k:.66,tilt:.05},bg:['shop-wide',420,60,900],light:'#ffb7a626',ink:[['arrow',150,120,50,20],['spark',540,70,28,0]]},
  ruri3:{who:'ruri',sign:{x:4,y:6,r:-6,c:'#fff3a8'},mood:'real',act:'cheer',her:{x:204,y:100,k:.49,tilt:.04},him:{x:310,y:92,w:352,flip:1,tilt:-.04},bg:['shop',1100,60,960],light:'#ffc3a622',ink:[['heart',550,66,34,14],['smile',300,60,24,-8],['star',556,500,22,8]]},
  late:{sign:'r',mood:'tired',act:'rest',her:{x:196,y:132,k:.45,tilt:.03},him:{x:306,y:96,w:340,flip:1},bg:['shop-wide',60,60,1000],light:'#4f447040',ink:[]},
};
const SNAP_OF_POSE=['half','wave','apart'];
const posed=()=>SNAP_OF_POSE[S.pose]||'half';

// 她用筆畫的圖案，大小 20 為基準
const DOODLE={
  heart:'M0 9C-8 3-10-1-10-4a5 5 0 0 1 10-1.500A5 5 0 0 1 10-4C10-1 8 3 0 9z',
  star:'M0-10 2.800-3.300 10-3 4.300 1.500 6.300 8.600 0 4.500-6.300 8.600-4.300 1.500-10-3-2.800-3.300z',
  spark:'M0-11Q1-1 9 0 1 1 0 11-1 1-9 0-1-1 0-11z',
  smile:'M-10 0a10 10 0 1 0 20 0 10 10 0 1 0-20 0M-4-3v2M4-3v2M-5 3q5 5 10 0',
  bunny:'M-6-3C-9-14-3-14-2-4M6-3C9-14 3-14 2-4M-8 3a8 7 0 1 0 16 0 8 7 0 1 0-16 0M-3 2v1M3 2v1M-1.500 5.500 0 6.500 1.500 5.500',
  arrow:'M-10 5Q-3-8 8-2M2.500-6.500 8.500-2 3 3.500',
  umbrella:'M-10 0C-9-7-4-9.500 0-9.500 5-9.500 9.500-6 10 0 8-1.800 5.500-1.800 3.800 0 2-1.800-2-1.800-3.500 0-5.500-1.800-8-1.800-10 0M0-9.500V-11M0-.5 .2 8C.2 11-4 11-4 8',
  ears:'M-9 0-8-7-3-4M3-4 8-7 9 0M-16 24-11 25M-16 29-11 28M11 25 16 24M11 28 16 29',
};
// 玩家的圖兩邊是直直切掉的。補上手臂的弧線，旁邊沒有人擋住也不會怪
const ARMS=['M432 426Q479 447 487 550L494 709','M68 432Q21 454 13 556L6 709'],BODY='M0 0H500V400H432V426Q479 447 487 550L494 709H6L13 556Q21 454 68 432V400H0z';
const Snap=(()=>{
  const done=new Map(),pictures=new Map();
  const picture=name=>{
    if(!pictures.has(name))pictures.set(name,new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('圖片載入失敗：'+name));i.src=`assets/bg/${name}.webp`}));
    return pictures.get(name);
  };
  const tilted=(c,x,y,a,run)=>{c.save();c.translate(x,y);c.rotate(a||0);run();c.restore()};
  const draw=async name=>{
    const s=SNAPS[name],card=document.createElement('canvas'),figure=document.createElement('canvas');
    card.width=SNAP_W;card.height=SNAP_H;figure.width=SNAP_W+SPARE*2;figure.height=SNAP_H+SPARE*2;
    const[room,him]=await Promise.all([picture(s.bg[0]),picture('player')]),{x,y,k,tilt}=s.her;
    // 臉的中心在 PSD 的 x=1037，頭頂在 y=50
    await Doll.portrait(figure,{who:s.who||'sho',mood:s.mood,act:s.act,view:{x:1037-(x+SPARE)/k,y:50-(y+SPARE)/k,w:figure.width/k,h:figure.height/k}});
    const c=card.getContext('2d'),[,bx,by,bw]=s.bg;
    c.drawImage(room,bx,by,bw,bw*SNAP_H/SNAP_W,0,0,SNAP_W,SNAP_H);
    c.fillStyle='#fff1f51c';c.fillRect(0,0,SNAP_W,SNAP_H);
    tilted(c,x,SNAP_H,tilt,()=>c.drawImage(figure,-x-SPARE,-SNAP_H-SPARE));
    if(s.him){const h=s.him,z=h.w/him.width;tilted(c,h.x+h.w/2,SNAP_H,h.tilt,()=>{
      c.scale(h.flip?-z:z,z);c.translate(-him.width/2,(h.y-SNAP_H)/z);
      c.save();c.clip(new Path2D(BODY));c.drawImage(him,0,0);c.restore();
      c.lineWidth=3;c.lineCap='round';c.strokeStyle='#4b2f49';ARMS.forEach(a=>c.stroke(new Path2D(a)))})}
    // 閃光燈：中間亮、四個角暗，再加一層照片的顏色
    const flash=c.createRadialGradient(300,230,60,300,280,430);flash.addColorStop(0,'#fff6ee30');flash.addColorStop(.55,'#fff6ee00');flash.addColorStop(1,'#1c101d70');
    c.fillStyle=flash;c.fillRect(0,0,SNAP_W,SNAP_H);c.fillStyle=s.light;c.fillRect(0,0,SNAP_W,SNAP_H);
    c.lineCap=c.lineJoin='round';
    for(const[shape,dx,dy,size,turn]of s.ink)tilted(c,dx,dy,turn*Math.PI/180,()=>{
      const z=size/20,p=new Path2D(DOODLE[shape]);c.scale(z,z);
      c.lineWidth=8/z;c.strokeStyle='#b8336a66';c.stroke(p);c.lineWidth=5/z;c.strokeStyle='#fff3f7';c.stroke(p)});
    return card;
  };
  const get=name=>{if(!done.has(name))done.set(name,draw(name).catch(e=>{done.delete(name);throw e}));return done.get(name)};
  const mount=root=>root.querySelectorAll('canvas[data-snap]').forEach(async slot=>{
    try{const card=await get(slot.dataset.snap);slot.getContext('2d').drawImage(card,0,0);slot.dataset.ready=1}catch(e){console.error('拍立得畫不出來：',e)}
  });
  // 先畫好，翻到那頁才不會閃一下
  const warm=names=>names.forEach(n=>get(n).catch(()=>{}));
  return{mount,warm};
})();
const snap=name=>`<canvas data-snap="${name}" width="${SNAP_W}" height="${SNAP_H}" aria-hidden="true"></canvas>`;

// ===== 她寫在拍立得上的字 =====
// 每個字的大小、角度、高低、字距都不一樣，才像手寫。seed 不同，同一句話寫出來也不同。
// 筆畫的抖動和墨水深淺在 index.html 的 #ink 濾鏡
const PEN={
  '♡':'M12 20.500C6 15.500 3 12 3.200 8.200 3.500 4.300 8.800 3.300 11.800 7.600 13.800 3 20.300 3.200 20.800 7.700 21.200 11.800 16.500 16.300 11 21.200',
  '☂':'M2.500 12.500C4 5.500 9 3.500 12.200 3.600 16.500 3.800 20.500 7 21.700 12.300 19.500 10.600 17.500 10.800 16.200 12.600 14.700 10.700 12.500 10.700 11.800 12.700 10 10.600 8 10.800 7 12.600 5.800 11 4 11 2.500 12.500M12 3.500V2M12 12.500 12.300 19.500C12.300 22 9 22 8.800 19.600',
};
const drawn=(c,cls='')=>`<svg class="pen ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PEN[c]}"/></svg>`;
const ink=(text,seed=0)=>{
  const dice=(i,k)=>{const n=Math.sin((text.length*7.3+i*12.9898+k*78.233+seed*37.719))*43758.5453;return n-Math.floor(n)};
  const one=(c,i)=>{
    if(c==' '||c=='　')return'<i class="gap"></i>';
    const small=/[0-9.！？～〜（），、。]/.test(c),size=(small?.86:1)*(.9+dice(i,1)*.26);
    const how=`--r:${((dice(i,2)-.5)*11).toFixed(1)}deg;--y:${((dice(i,3)-.5)*.17).toFixed(3)}em;--s:${size.toFixed(2)};--g:${(-.09+dice(i,4)*.1).toFixed(3)}em`;
    return`<i style="--i:${i};${how}">${PEN[c]?drawn(c):c}</i>`;
  };
  // ~這樣~ 是寫錯劃掉的字。標點不要跑到下一行的開頭
  const parts=text.split(/~([^~]+)~/);let at=0;
  return parts.map((s,n)=>{const h=s.split(/( )/).map(w=>{const t=[...w].map(c=>one(c,at++)).join('');return/^[!-~’]{2,}/.test(w)?`<span class="stay">${t}</span>`:t}).join('');return n%2?`<s>${h}</s>`:h}).join('').replace(/(<i style="[^"]*">[^<]*<\/i>)((?:<i style="[^"]*">[！？～〜），、。]<\/i>)+)/g,'<span class="stay">$1$2</span>');
};
// 一整張拍立得：照片、直接寫在照片上的字、寫在白邊的字、壓過照片的簽名
const FILTER='style="filter:url(#ink)"';
const signature=(seed,how='',who='')=>`<b class="sign"${how}><span class="ink" ${FILTER}>${ink(T(who=='ruri'?'琉璃':'宵'),seed)}${drawn('♡','love')}</span></b>`;
const card=(name,{over='',under='',sign=SNAPS[name].sign,seed=0}={})=>{
  over=T(over);under=T(under);
  const{pen:p,who}=SNAPS[name],on=q=>`left:${q.x}%;top:${q.y}%;--turn:${q.r}deg;--pen:${q.c}`,onPhoto=typeof sign=='object';
  // 白邊大約放得下 9 個字，旁邊有簽名就剩 5.6 個。太長就寫小一點
  const room=sign&&!onPhoto?5.6:9,fit=Math.min(1,room/[...under.replaceAll('~','')].reduce((n,c)=>n+(/[ -~’]/.test(c)?.5:1),0)).toFixed(2);
  return`<span class="pic">${snap(name)}${over&&p?`<b class="over${p.v?' down':''}" style="${on(p)}"><span class="ink" ${FILTER}>${ink(over,seed+1)}</span></b>`:''}${onPhoto?signature(seed+3,` style="${on(sign)}"`,who).replace('sign','over sign'):''}</span>`
    +`<strong class="edge ${onPhoto?'':sign||''}">${under?`<span class="ink" style="filter:url(#ink);font-size:${fit}em">${ink(under,seed+2)}</span>`:''}${sign&&!onPhoto?signature(seed+3,'',who):''}</strong>`;
};
