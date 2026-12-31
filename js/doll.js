// ===== 會動的角色 =====
// 用 PSD 拆出來的部件（assets/doll、js/doll-parts.js）做眨眼、呼吸、頭髮晃動和講話。
// 之後換成正式的 Live2D 模型，只要改這個檔案：保留 Doll.mount 和 dollFace 就好。
// 座標都用 PSD 的座標（2048x3152），畫布只畫 VIEW 這個範圍。
const VIEW={x:320,y:20,w:1420,h:1500};

// 每個部件怎麼動。head 跟著頭轉，depth 轉頭時移動多少（前面多、後面少），
// pin 掛在哪一點，swing 晃多大，lag 慢多少，skew 用歪斜代替旋轉（髮尾動、髮根不動）
const RIG={
  armR:{pin:[1380,950],swing:.006,lag:.6},armL:{pin:[700,950],swing:-.006,lag:.6}, // 只有宵的日常服用這組，她的手臂沒有拆開
  tie:{pin:[1037,840],swing:.01,lag:.5},
  tailR:{head:1,depth:-.5,pin:[1230,290],swing:.022,lag:1.1},tailL:{head:1,depth:-.5,pin:[800,290],swing:.022,lag:1.5},
  hairB:{head:1,depth:-.4},
  hairR:{head:1,depth:-.4,pin:[1100,300],swing:.012,lag:.7,skew:1},hairL:{head:1,depth:-.4,pin:[950,300],swing:.012,lag:1,skew:1},
  neck:{head:.35},earR:{head:1,depth:-.2},earL:{head:1,depth:-.2},
  ringR:{head:1,depth:-.2,pin:[1228,500],swing:.09,lag:.9},ringL:{head:1,depth:-.2,pin:[900,536],swing:.06,lag:.9},
  face:{head:1,depth:.15},shade:{head:1,depth:.15},blush:{head:1,depth:.5},blushSad:{head:1,depth:.5},
  hair:{head:1,depth:.5,pin:[1030,330],swing:.007,lag:.4,skew:1},band:{head:1,depth:.2},pins:{head:1,depth:.55},glasses:{head:1,depth:.7},
  bowR:{head:1,depth:.1,pin:[1215,235],swing:.014,lag:.8},bowL:{head:1,depth:.1,pin:[840,235],swing:-.014,lag:.8},
  crossR:{head:1,depth:.15,swing:.08,lag:1.2},crossL:{head:1,depth:.15,swing:.08,lag:1.5},
};
// 日常服的後髮蓋到頭頂，要跟頭一起動，不然邊緣會露出來
const RIG_OF={yuan:{hairR:{head:1,depth:.45},hairL:{head:1,depth:.45}}};
const MAX_W=1200; // 部件本身的解析度大約這麼寬，畫更大不會更清楚
const FACE_DEPTH={head:1,depth:.7};
const NECK=[1040,690];
const GAZE=13; // 眼珠最多往旁邊移多少。再多就會被眼角切掉
const WHITE=['#b8a3bd','#e6d8e4','#fbf0f5']; // 眼白，從上到下
const LINE_BEND=11,LINE_HALF=33; // 閉嘴線的弧度：嘴角比中間高多少、一半多寬

const Doll=(()=>{
  const wave=(t,lag=0)=>Math.sin(t*1.25-lag)+.35*Math.sin(t*2.1-lag*1.6);
  const ease=(from,to,k)=>Object.fromEntries(Object.keys(to).map(n=>[n,from[n]+(to[n]-from[n])*k]));
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const images=new Map();
  const load=src=>{
    if(!images.has(src))images.set(src,new Promise((done,fail)=>{const i=new Image();i.onload=()=>done(i);i.onerror=()=>fail(new Error('圖片載入失敗：'+src));i.src=src}));
    return images.get(src);
  };
  const canvas=document.createElement('canvas'),screen=canvas.getContext('2d');
  let ctx=screen;
  const eye=document.createElement('canvas'),eyeCtx=eye.getContext('2d');
  let mover=Mover(),doll=null,acting='rest',mood='fake',pose=faceOf('fake'),hair={x:0,v:0},speech=SILENT,since=0,blinkAt=2,lastFrame=0,running=false,tight=false;

  // 畫一個部件。move 是額外的位移和縮放，用在眼睛和嘴巴
  const paint=(c,p,{dx=0,dy=0,sy=1,at=.5,alpha=1}={})=>{
    if(alpha<=0||sy<=0)return;
    c.globalAlpha=Math.min(1,alpha);
    c.drawImage(doll.image,p.u,p.v,p.uw,p.vh,p.x+dx,p.y+dy+p.h*at*(1-sy),p.w,p.h*sy);
    c.globalAlpha=1;
  };
  const place=(rig,p,now)=>{
    const h=rig.head||0,turn=now.turn*(rig.depth||0);
    if(h){ctx.translate(NECK[0],NECK[1]);ctx.rotate(now.tilt*h);ctx.translate(-NECK[0],-NECK[1]);ctx.translate(turn,now.nod*(h*.6+(rig.depth||0)*.5)-now.breath*3)}
    else ctx.translate(0,-now.breath*2);
    if(!rig.swing)return;
    const[x,y]=rig.pin||[p.x+p.w/2,p.y],a=rig.swing*wave(now.t,rig.lag)+now.drag*clamp(Math.abs(rig.swing)*26,.2,1)*(rig.skew?.5:1);
    ctx.translate(x,y);rig.skew?ctx.transform(1,0,-a,1,0,0):ctx.rotate(a);ctx.translate(-x,-y);
  };
  const draw1=(name,now,how)=>{
    const p=doll.parts.get(name);if(!p)return;
    ctx.save();place(RIG_OF[doll.who]?.[name]||RIG[name]||{},p,now);paint(ctx,p,how);ctx.restore();
  };
  // 手臂：肩膀 → 手肘 → 手腕，一節帶一節。左手是右手的鏡像，角度相反
  const turnAt=([x,y],a)=>{ctx.translate(x,y);ctx.rotate(a);ctx.translate(-x,-y)};
  // 手往鏡頭這邊伸，看起來會變短：沿著 from → to 的方向壓短，另外一個方向不變
  const shorten=([x,y],[x2,y2],k)=>{const a=Math.atan2(y2-y,x2-x);ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,1);ctx.rotate(-a);ctx.translate(-x,-y)};
  const follow=([x,y],[x2,y2],k)=>ctx.translate((x-x2)*(1-k),(y-y2)*(1-k)); // 接在後面的部件跟著移，本身不變形
  const isUp=arm=>Math.abs(arm.el)>LIFT;
  const shoulder=(side,now,run)=>{ctx.save();ctx.translate(0,-now.breath*2);turnAt(JOINT.shoulder[side],(side=='R'?1:-1)*(now.arm[side].sh+.006*wave(now.t,.6)));run();ctx.restore()};
  const piece=(n,alpha=1)=>{const p=doll.parts.get(n);if(p)paint(ctx,p,{alpha})};
  const forearm=(side,now)=>{
    const arm=now.arm[side],sign=side=='R'?1:-1,rest=!arm.hand;
    const elbow=JOINT.elbow[side],wrist=JOINT.wrist[side];
    // 沿著前臂縮短以後，p 這一點跑到哪裡
    const along=([x,y])=>{const dx=wrist[0]-elbow[0],dy=wrist[1]-elbow[1],s=((x-elbow[0])*dx+(y-elbow[1])*dy)/(dx*dx+dy*dy)*(arm.len-1);return[x+dx*s,y+dy*s]};
    const cuff=doll.parts.get('foreUp'+side),up=isUp(arm);
    ctx.save();follow(JOINT.shoulder[side],elbow,arm.top);turnAt(elbow,sign*arm.el);
    const sleeve=run=>{ctx.save();shorten(elbow,wrist,arm.len);run();ctx.restore()};
    // 手從袖口的正中間伸出來。舉起來離鏡頭近，要大一點
    const palm=(n,alpha)=>{
      const p=doll.parts.get(n+side),[x,y]=along(cuff.c),z=handSize(arm.el);
      ctx.save();ctx.translate(x,y);ctx.rotate(sign*arm.wr);ctx.scale(z,z);ctx.translate(-p.c[0],-p.c[1]);paint(ctx,p,{alpha});ctx.restore();
    };
    // 袖口的蝴蝶結別在布上，但是緞帶一定往下垂
    const bow=()=>{
      const p=doll.parts.get('cuff'+side),[x,y]=along(cuff.pin);
      ctx.save();ctx.translate(x,y);ctx.rotate(-sign*(arm.el+arm.sh)+.1*wave(now.t,1.1)+now.drag*.6);ctx.translate(-p.c[0],-p.c[1]);paint(ctx,p);ctx.restore();
    };
    if(up)sleeve(()=>piece('mouth'+side));
    if(!rest){if(arm.mix<1&&arm.was)palm(arm.was,1-arm.mix);palm(arm.hand,arm.mix??1)}
    sleeve(()=>{piece((up?'foreUp':'fore')+side);if(rest)piece('palm'+side);if(!up)piece('cuff'+side)});
    if(up)bow();
    ctx.restore();
  };
  const armBack=(side,now)=>{
    if(!doll.parts.has('fore'+side)){draw1('arm'+side,now);return}
    const upper=n=>{ctx.save();shorten(JOINT.shoulder[side],JOINT.elbow[side],now.arm[side].top);piece(n+side);ctx.restore()};
    shoulder(side,now,()=>{const up=isUp(now.arm[side]);upper(up?'armUp':'arm');if(!up)forearm(side,now);upper('frill');if(!up)upper('clip')});
  };
  // 手抬起來以後，前臂要畫在身體和頭髮前面
  const armFront=(side,now)=>{if(doll.parts.has('fore'+side)&&isUp(now.arm[side]))shoulder(side,now,()=>forearm(side,now))};
  const onFace=(now,run)=>{ctx.save();place(FACE_DEPTH,null,now);run();ctx.restore()};

  // 切成一點寬的直條，每一條上下移動 move(x)、從下緣往上壓扁成 squash(x)，用來彎曲眼睛和嘴巴
  const strips=(c,p,move,squash)=>{
    const k=p.uw/p.w;
    for(let u=0;u<p.uw;u++){
      const x=p.x+(u+.5)/k,sy=squash?squash(x):1;
      c.drawImage(doll.image,p.u+u,p.v,1,p.vh,p.x+u/k,p.y+move(x)+p.h*(1-sy),1/k,p.h*sy);
    }
  };
  // 先用原本的大小彎好，再整張縮放。直接在小畫面上切條，線會變淡、出現縫
  const sheet=document.createElement('canvas'),sheetCtx=sheet.getContext('2d'),PAD=60;
  const bend=(c,p,move,{alpha=1,squash}={})=>{
    if(alpha<=0)return;
    const k=p.uw/p.w;sheet.width=p.uw;sheet.height=Math.ceil(p.vh+PAD*2*k);
    sheetCtx.setTransform(k,0,0,k,-p.x*k,(PAD-p.y)*k);strips(sheetCtx,p,move,squash);
    c.globalAlpha=Math.min(1,alpha);c.drawImage(sheet,p.x,p.y-PAD,p.w,sheet.height/k);c.globalAlpha=1;
  };
  // 眼睛在 x 這個位置的開口高度
  const gapAt=(white,x)=>{
    const t=clamp((x-white.x)/white.w,0,1)*(white.up.length-1),i=Math.min(white.up.length-2,t|0),f=t-i;
    const at=l=>l[i]+(l[i+1]-l[i])*f;return{up:at(white.up),low:at(white.low)};
  };
  const isSad=now=>now.sad>.5&&doll.parts.has('mouthSad');
  const drawEye=(side,now)=>{
    const set=isSad(now)?'Sad':'',g=n=>doll.parts.get(n+side+set),white=g('white');
    const wink=side=='R'?clamp(now.wink,0,1):0,open=clamp(now.lid*(1-wink),0,1.32),shut=1-open,arc=clamp(Math.max(now.arc,wink),0,1);
    const tall=Math.max(...white.low.map((l,i)=>l-white.up[i]));
    // 上眼皮往下多少。閉起來的時候：沿著下緣（像睡著），或是維持上緣的弧度（笑到瞇起來）
    const drop=x=>{const e=gapAt(white,x);return shut*((1-arc)*.94*(e.low-e.up)+arc*.62*tall)};
    // 閉起來的時候睫毛壓細，毛尖才不會擠成一團。沿著眼睛的上緣壓
    const thin=x=>{const e=gapAt(white,x);return 1-.5*clamp(shut,0,1)*clamp((e.low-e.up)/(tall*.45),0,1)};
    const lidOf=x=>{const e=gapAt(white,x),h=e.low-e.up,up=Math.min(drop(x),h),low=clamp(now.low,0,1)*h*.6*clamp(open*2,0,1);return{e,h,up,size:h?Math.max(0,(h-up-Math.min(low,h-up))/h):1}};
    const show=clamp(open/.18,0,1),k=white.uw/white.w,room=Math.ceil(tall*.36); // room：睜大眼睛會超過原本的範圍
    if(show){
      eye.width=white.uw;eye.height=white.vh+room*k;
      eyeCtx.setTransform(k,0,0,k,-white.x*k,(room-white.y)*k);
      strips(eyeCtx,white,x=>{const{e,up,size}=lidOf(x);return e.up+up-e.up*size-white.h*(1-size)},x=>lidOf(x).size);
      eyeCtx.globalCompositeOperation='source-atop';
      // PSD 眼珠後面的眼白是自動補的，灰灰的還留著舊眼珠的輪廓，眼珠一移開就看得到。整塊重新上色：上面是眼皮的陰影，下面是白的
      const lidY=white.y+Math.max(0,shut)*tall*.8,clean=eyeCtx.createLinearGradient(0,lidY,0,lidY+tall*.8);
      WHITE.forEach((c,i)=>clean.addColorStop(i/(WHITE.length-1),c));eyeCtx.fillStyle=clean;eyeCtx.fillRect(white.x-2,white.y-room,white.w+4,white.h+room*2);
      // 眼珠平常偏內側。往旁邊看的時候要先回到眼睛正中間再移，不然一隻擠在眼角、一隻在中間，會像歪掉
      const iris=g('iris'),gaze=clamp(now.gx,-GAZE,GAZE),inset=white.x+white.w/2-iris.x-iris.w/2;
      paint(eyeCtx,iris,{dx:gaze+inset*Math.abs(gaze)/GAZE,dy:Math.max(-4,now.gy)+shut*4});
      ctx.globalAlpha=show;ctx.drawImage(eye,white.x,white.y-room,white.w,eye.height/k);ctx.globalAlpha=1;
    }
    // 下睫毛：跟著下眼皮往上，笑到瞇起來的時候被擠掉，看不到
    const under=doll.parts.get('low'+side);bend(ctx,under,x=>{const e=gapAt(white,x);return-clamp(now.low,0,1)*(e.low-e.up)*.6*clamp(open*2,0,1)},{alpha:1-arc*clamp(shut*1.5,0,1)});
    // 雙眼皮的線留在原地，睜大眼睛的時候才往上
    if(set)paint(ctx,g('low'),{alpha:show});else bend(ctx,g('lid'),x=>Math.min(0,drop(x))*.45);
    const lash=g('lash');bend(ctx,lash,x=>drop(x)+(white.y+gapAt(white,x).up-lash.y-lash.h)*(1-thin(x)),{squash:thin});
  };
  const drawBrow=(side,now)=>{
    const p=doll.parts.get('brow'+side+(isSad(now)?'Sad':'')),x=p.x+p.w/2,y=p.y+p.h/2,up=now.brow*30+now.browY*13+(side=='R'?now.cock*13:0);
    ctx.save();ctx.translate(x,y-up);ctx.rotate((side=='R'?1:-1)*now.brow-(side=='R'?now.cock*.06:0));ctx.translate(-x,-y);paint(ctx,p);paint(ctx,p,{alpha:.8});ctx.restore(); // 眉毛是半透明的，疊兩次才不會被瀏海蓋掉
  };
  // 嘴巴：mw 多寬，嘴角用彎的。中間不動，兩邊往上或往下
  const drawMouth=now=>{
    const open=clamp(now.m,0,1),sad=isSad(now),p=doll.parts.get(sad?'mouthSad':open>.12?'mouth':'line'),mid=p.x+p.w/2;
    const far=x=>((x-mid)/LINE_HALF)**2,wide=sad?.9+.25*now.mw*open:now.mw;
    const tall=sad?.75+1.1*open:open>.12?.3+.7*open:1,bow=sad?0:open>.12?-now.mc*8:(1-now.curve)*LINE_BEND;
    ctx.save();ctx.translate(mid,0);ctx.scale(wide,1);ctx.translate(-mid,0);
    bend(ctx,p,x=>bow*far(x)-p.h*.8*(1-tall),{squash:()=>tall});
    ctx.restore();
  };

  // 店裡的光：上面接近原色，越往下越暗，人才不會像貼上去的
  const LIGHT={room:['#6b3a5a12','#3a1f3a66'],rain:['#4a345838','#2a183080']};
  let light='';
  const shade=(w,h)=>{
    const colors=LIGHT[light];if(!colors)return;
    const g=ctx.createLinearGradient(0,h*.3,0,h);colors.forEach((c,i)=>g.addColorStop(i,c));
    ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
  };

  const HAIR_BACK=['tailR','tailL','hairB','back'],BODY=['torso','tie','hairR','hairL','neck','earR','earL','ringL','ringR','face'];
  const AFTER=['band','bowR','bowL','crossR','crossL','pins','glasses'];
  const render=(now,w=canvas.width,h=canvas.height,view=VIEW)=>{
    const k=w/view.w;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
    ctx.setTransform(k,0,0,k,-view.x*k,-view.y*k);
    // 整個人往旁邊靠、往上彈
    ctx.translate(now.shift,-now.hop);turnAt(WAIST,now.lean);
    HAIR_BACK.forEach(n=>draw1(n,now));['R','L'].forEach(s=>armBack(s,now));BODY.forEach(n=>draw1(n,now));
    draw1('shade',now,{alpha:now.shade});draw1('blush',now,{alpha:now.blush});draw1('blushSad',now,{alpha:now.sad*.7});
    draw1('hair',now);
    onFace(now,()=>{drawMouth(now);['R','L'].forEach(s=>drawEye(s,now));['R','L'].forEach(s=>drawBrow(s,now))});
    AFTER.forEach(n=>draw1(n,now));['L','R'].forEach(s=>armFront(s,now));shade(w,h);
  };

  // 這一刻的樣子：表情加上呼吸、眨眼、講話。換表情的時候會先眨一下，眼睛才不會突然跳掉
  const blinkShut=t=>{
    const slow=mood=='tired'||mood=='down'?.34:.18,d=t-blinkAt;
    if(d>slow&&pose.blink)blinkAt=t+pose.blink*(.6+Math.random()*.9);
    return d<0||d>slow?0:Math.sin(d/slow*Math.PI);
  };
  const nowAt=(t,go)=>({...pose,t,breath:Math.sin(t*1.65),turn:Math.sin(t*.55)*9+pose.gx*.8+go.turn,nod:pose.nod+go.nod,
    arm:go.arm,lean:go.lean+Math.sin(t*.45)*.003,shift:go.shift,hop:go.hop,
    tilt:pose.tilt+Math.sin(t*.7)*.006+go.tilt,lid:pose.lid*(1-blinkShut(t))});
  const still=(from=pose,act=actOf(acting,tight))=>({...from,t:0,breath:0,turn:0,drag:0,shift:0,hop:0,lean:act.lean||0,arm:{R:{...DOWN,...act.R},L:{...DOWN,...act.L}}});
  // 畫一張不會動的，給拍立得用。view 是要拍的範圍
  const portrait=async(target,{who='sho',mood='fake',act='rest',view=VIEW,look={}})=>{
    const image=await load(`assets/doll/${who}.webp`),keep=[doll,ctx,light];
    [doll,ctx,light]=[{who,image,parts:new Map(DOLL_PARTS[who].map(p=>[p.n,p]))},target.getContext('2d'),''];
    try{render(still({...faceOf(mood),...look},ACTS[act]),target.width,target.height,view)}finally{[doll,ctx,light]=keep}
  };

  const spot=()=>{const r=canvas.getBoundingClientRect(),k=r.width/VIEW.w;return{x:n=>r.left+(n-VIEW.x)*k,y:n=>r.top+(n-VIEW.y)*k}};
  const fit=()=>{
    // 右邊剩多少空間：手機橫放的時候，對話框在她旁邊
    const s=spot(),side=document.querySelector('.panel')?.getBoundingClientRect().left;
    tight=s.x(1560)>(side>s.x(1040)?side:innerWidth);
    const w=Math.round(Math.min(MAX_W,canvas.clientWidth*Math.min(2,devicePixelRatio||1)));
    if(!w||canvas.width==w)return;
    canvas.width=w;canvas.height=Math.round(w*VIEW.h/VIEW.w);
  };
  const frame=ms=>{
    if(!canvas.isConnected||!doll){running=false;return}
    requestAnimationFrame(frame);
    if(ms-lastFrame<30)return; // 一秒大約 30 張，省電
    const dt=Math.min(.1,(ms-lastFrame)/1000),t=ms/1000;lastFrame=ms;
    // 嘴巴動得比眼睛、眉毛快
    const{talking,...aimFace}=faceAt(mood,speech,t-since),slow=ease(pose,aimFace,1-Math.exp(-dt*11)),quick=ease(pose,aimFace,1-Math.exp(-dt*24));
    pose={...slow,m:quick.m,mw:quick.mw,blink:aimFace.blink};
    const head=nowAt(t,mover.step(t,dt,{act:acting,mood,talking,tight})),aim=head.tilt+head.turn*.0025,force=(aim-hair.x)*70-hair.v*4.5,v=hair.v+force*dt;
    hair={x:hair.x+v*dt,v};
    fit();render({...head,drag:clamp(hair.x-aim,-.12,.12)});
  };
  const start=()=>{
    if(reduced()){pose=faceOf(mood);fit();render(still());return}
    if(!running){running=true;requestAnimationFrame(frame)}
  };

  // 把角色放進畫面上的 .doll。text 是她這句台詞，空的代表不是她在講。act 是手勢，lips 是語音的嘴型
  let wanted='';
  const mount=async(slot,text='',act='rest',lips='')=>{
    if(!slot){wanted='';return}
    const{who}=slot.dataset,isNew=doll?.who!=who;
    const before=mood;mood=MOODS[slot.dataset.mood]?slot.dataset.mood:'calm';wanted=who;light=slot.dataset.light||'';
    const t=performance.now()/1000;acting=ACTS[act]?act:'rest';
    if(isNew)mover=Mover();
    speech=text?speechOf(text,mood,lips):SILENT;since=t;
    if(before!=mood)blinkAt=t;
    if(text)mover.begin(t,mood);
    if(!isNew){slot.append(canvas);start();return}
    try{
      const image=await load(`assets/doll/${who}.webp`);
      if(wanted!=who)return;
      doll={who,image,parts:new Map(DOLL_PARTS[who].map(p=>[p.n,p]))};pose=faceOf(mood);since=performance.now()/1000; // 圖載好才開始講
      const here=document.querySelector('.doll');if(!here)return;
      here.append(canvas);start();
      if(!reduced())canvas.animate([{opacity:0},{opacity:1}],{duration:180});
    }catch(error){console.error(error)}
  };
  const preload=async()=>{
    for(const n of['sho','ruri','still_sho_fake','still_sho_tired','still_ruri_calm','yuan'])await load(`assets/doll/${n}.webp`).catch(e=>console.error(e));
  };
  const face=()=>{
    if(!canvas.isConnected||!doll)return null;
    const{x,y}=spot();
    return{left:x(870),right:x(1190),top:y(330),bottom:y(640)};
  };
  // 做完這個動作以後，手掌在螢幕上的哪裡。檢查手有沒有跑出畫面用
  const hands=act=>{
    if(!canvas.isConnected||!doll)return null;
    fit();
    const{x,y}=spot(),spin=([px,py],[ox,oy],a)=>[ox+(px-ox)*Math.cos(a)-(py-oy)*Math.sin(a),oy+(px-ox)*Math.sin(a)+(py-oy)*Math.cos(a)],toward=([ax,ay],[bx,by],k)=>[ax+(bx-ax)*k,ay+(by-ay)*k];
    return['R','L'].filter(s=>actOf(act,tight)[s]).map(s=>{
      const a={...DOWN,...actOf(act,tight)[s]},g=s=='R'?1:-1,sh=JOINT.shoulder[s],el=JOINT.elbow[s],wr=JOINT.wrist[s];
      // 手掌中心大約在手腕再往前 0.33 個前臂
      const palm=toward(el,wr,a.len+.33),up=toward(sh,el,a.top),lift=[up[0]-el[0],up[1]-el[1]],p=spin(palm,el,g*a.el),q=spin([p[0]+lift[0],p[1]+lift[1]],sh,g*a.sh);
      return{x:x(q[0]),y:y(q[1])};
    });
  };
  return{mount,preload,face,portrait,hands,look:()=>({mood,...pose})};
})();
// 給 tools/check-screens.js 用
window.dollFace=Doll.face;window.dollHands=Doll.hands;window.dollReady=Doll.preload();
