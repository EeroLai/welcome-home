// ===== 角色的動作 =====
// 手勢、講話時身體怎麼動。doll.js 只負責把它畫出來。
// 關節的位置，用 PSD 的座標。R 是畫面右邊那隻手
const JOINT={shoulder:{R:[1310,930],L:[762,930]},elbow:{R:[1391,1222],L:[678,1222]},wrist:{R:[1553,1512],L:[518,1512]}};
const WAIST=[1035,1900];
const LIFT=.9;                       // 手肘轉超過這個角度，前臂就換到身體前面
const BIG=1.2;                       // 手舉到前面離鏡頭近，手掌要放大多少。垂著是 PSD 原本的大小
const handSize=el=>1+(BIG-1)*Math.min(1,Math.max(0,(Math.abs(el)-LIFT)/.9));
const DOWN={el:0,sh:0,wr:0,len:1,top:1,hand:''}; // 手自然垂著

// 手勢。el 手肘彎多少、sh 肩膀抬多少、wr 手腕，都是負的往上；hand 是 open give pinch fist back point。
// len 前臂、top 上臂看起來剩多長：手往前伸會變短，不縮的話手會顯得太長。
// 左右手用同一組數字，程式會鏡像。sway 是做這個動作時手要怎麼晃（t 是開始後幾秒）
const UP={sh:-.08,len:.72,top:.86};
const ACTS={
  rest:{},
  wave:{R:{...UP,sh:-.14,el:-2.45,hand:'open'},lean:.01,sway:t=>t<1.9?Math.sin(t*9)*Math.min(1,1.9-t):0}, // 揮手
  give:{R:{...UP,sh:-.05,el:-2.15,wr:-.25,len:.7,hand:'give'},lean:.008},                                  // 請坐、餐來了
  talk:{L:{...UP,sh:-.05,el:-2.6,len:.7,hand:'give'},lean:-.006},                                          // 邊講邊比
  point:{R:{...UP,sh:-.1,el:-2.75,hand:'point'},lean:.008},                                                // 我跟你說
  pinch:{R:{...UP,el:-2.8,hand:'pinch'},lean:.006},                                                        // 一點點、要畫什麼
  cheer:{R:{...UP,el:-2.95,hand:'fist'},L:{...UP,el:-2.95,hand:'fist'}},                                   // 兩手握拳
  wow:{R:{...UP,el:-2.45,len:.68,hand:'open'},L:{...UP,el:-2.45,len:.68,hand:'open'}},                     // 兩手張開
  clasp:{R:{...UP,sh:.04,el:-3.3,len:.74,hand:'fist'},L:{...UP,sh:.04,el:-3.3,len:.74,hand:'fist'}},       // 手收在胸前
  heart:{R:{...UP,sh:.02,el:-3.3,len:.78,hand:'pinch'},L:{...UP,sh:.02,el:-3.3,len:.78,hand:'pinch'}},     // 比愛心
  half:{R:{...UP,sh:0,el:-3.15,len:.76,hand:'pinch'},lean:.01},                                            // 只比一半
};
// 手機直的螢幕比較窄，手往外舉會跑出畫面。這時候手肘夾緊，手收到身體前面
const tucked=limb=>limb&&{...limb,sh:limb.sh+.2,el:limb.el-.62*Math.min(1,Math.max(0,(limb.el+3.3)/1.1))};
const actOf=(act,tight)=>{const a=ACTS[act]||ACTS.rest;return tight?{...a,R:tucked(a.R),L:tucked(a.L)}:a};

// 每種表情有多少力氣動。營業的時候動作大，累的時候幾乎不動
const ENERGY={fake:1,smile:1.15,wink:1,wow:.95,real:.9,away:.8,tease:.6,calm:.6,sorry:.55,think:.5,uneasy:.5,soft:.4,shy:.4,tired:.35,serious:.2,down:.25,blank:0,froze:0};

// 從台詞挑手勢。劇本裡寫 p:'wave' 可以指定
const CUES=[[/歡迎回來|下次|明天見|掰/,'wave'],[/愛心|拍立得/,'heart'],[/久等|這邊坐|老位子|加水/,'give'],[/跟你說|不要說|記得|其實/,'point'],
  [/畫什麼|一點|哪一/,'pinch'],[/謝謝|對不起|不好意思/,'clasp'],[/真好|哈哈|好耶|加油/,'cheer']];
const HABIT={fake:['talk','clasp','pinch'],smile:['wow','point','talk'],real:['clasp','talk'],calm:['talk','rest'],wow:['wow','clasp'],wink:['point'],tease:['rest','talk'],shy:['clasp'],sorry:['clasp'],soft:['rest','clasp'],think:['rest','pinch']};
let lastLine='',lastAct='rest';
const actFor=(mood,text)=>{
  if(text==lastLine)return lastAct;
  const cue=(ENERGY[mood]||0)>.5&&CUES.find(([re])=>re.test(text))?.[1],list=HABIT[mood]||['rest'];
  const turns=list.map((_,i)=>list[(text.length+i)%list.length]); // 同一個手勢不連續做兩次
  const act=cue||turns.find(a=>a!=lastAct)||turns[0];
  lastLine=text;lastAct=act;return act;
};

// 彈簧：會追上目標，稍微過頭再回來，動作才有重量
const spring=(s,aim,k,c,dt)=>{const v=s.v+((aim-s.x)*k-s.v*c)*dt;return{x:s.x+v*dt,v}};
const Mover=()=>{
  const zero=(x=0)=>({x,v:0}),limb=()=>({el:zero(),sh:zero(),wr:zero(),len:zero(1),top:zero(1),hand:'',was:'',mix:1});
  let arms={R:limb(),L:limb()},body={turn:zero(),tilt:zero(),nod:zero(),lean:zero(),shift:zero(),hop:zero()};
  let aim={turn:0,tilt:0,nod:0,lean:0,shift:0},nextAim=0,since=0;
  const pick=power=>({turn:(Math.random()*2-1)*17*power,tilt:(Math.random()*2-1)*.04*power,nod:Math.random()*10*power,lean:(Math.random()*2-1)*.014*power,shift:(Math.random()*2-1)*9*power});
  // 換手勢：手已經舉著就淡過去，垂著的時候直接換
  const switchHand=(a,hand,dt)=>{
    const up=Math.abs(a.el.x)>1;
    if(hand&&hand!=a.hand)return up&&a.hand?{hand,was:a.hand,mix:0}:{hand,was:'',mix:1};
    if(!hand&&a.hand&&Math.abs(a.el.x)<.5)return{hand:'',was:'',mix:1};
    return{hand:a.hand,was:a.was,mix:Math.min(1,a.mix+dt*8)};
  };
  return{
    // 開始講一句新的話：先往上提一下
    begin(t,mood){since=t;nextAim=0;const e=ENERGY[mood]||0;body={...body,hop:{...body.hop,v:body.hop.v+150*e}}},
    step(t,dt,{act,mood,talking,tight}){
      const pose=actOf(act,tight),power=ENERGY[mood]||0,age=t-since;
      if(talking&&t>nextAim){aim=pick(power);nextAim=t+.65+Math.random()*.6}
      if(!talking)aim={turn:0,tilt:0,nod:0,lean:0,shift:0};
      const beat=talking?Math.sin(t*5.2)*power:0,sway=pose.sway?.(age)||0;
      const move=(side,a)=>{const to={...DOWN,...pose[side]},up=pose[side]?1:0;return{
        el:spring(a.el,to.el+up*(sway*.09+beat*.06+Math.sin(t*1.3)*.02),75,13,dt),sh:spring(a.sh,to.sh+up*beat*.03,60,12,dt),
        wr:spring(a.wr,to.wr+up*(beat*.12+sway*.3),90,12,dt),len:spring(a.len,to.len,75,15,dt),top:spring(a.top,to.top,60,14,dt),...switchHand(a,to.hand,dt)}};
      arms={R:move('R',arms.R),L:move('L',arms.L)};
      const go=(n,to,k=42,c=10)=>spring(body[n],to,k,c,dt);
      body={turn:go('turn',aim.turn),tilt:go('tilt',aim.tilt),nod:go('nod',aim.nod+Math.max(0,beat)*3),lean:go('lean',aim.lean+(pose.lean||0)),shift:go('shift',aim.shift),
        hop:go('hop',mood=='real'&&talking&&age<1.4?Math.abs(Math.sin(t*13))*7:0,130,10)};
      const flat=a=>({el:a.el.x,sh:a.sh.x,wr:a.wr.x,len:a.len.x,top:a.top.x,hand:a.hand,was:a.was,mix:a.mix});
      return{arm:{R:flat(arms.R),L:flat(arms.L)},...Object.fromEntries(Object.entries(body).map(([k,s])=>[k,s.x]))};
    },
  };
};
