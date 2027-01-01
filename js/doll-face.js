// ===== 角色的表情 =====
// 每種心情的臉、講話時的嘴型、一句話裡面表情怎麼變。doll.js 只負責把它畫出來。
//
// 眼睛：lid 上眼皮張開多少（大於 1 是睜大），low 下眼皮往上推（笑起來會），arc 閉眼的形狀（0 像睡著，1 是笑到瞇起來），
//       wink 只閉一隻，gx gy 眼睛看哪裡，blink 幾秒眨一次（0 不眨）
// 嘴巴：m 張開多少，mw 多寬，mc 張開時嘴角往上或往下，curve 閉嘴時嘴角的弧度
// 眉毛：brow 眉頭往上（擔心），browY 整條往上（驚訝），cock 只挑一邊
// 其他：tilt 歪頭，nod 低頭，blush 羞紅，shade 鄙視陰影，sad 換成 PSD 裡「委屈」那組眼睛、眉毛、嘴巴
const REST={lid:1,low:0,arc:0,wink:0,gx:0,gy:0,blink:4,m:0,mw:1,mc:0,curve:1,brow:0,browY:0,cock:0,tilt:0,nod:0,blush:0,shade:0,sad:0};

// 直接寫的是這個心情的樣子（拍立得也用這個），say 是正在講話的時候，after 是講完以後
const MOODS={
  // 營業：笑得很標準，講完嘴巴就合起來
  fake:{m:1,after:{m:0,curve:1.3,lid:.93}},
  smile:{m:1,browY:.3,tilt:.02,after:{m:.5}},
  away:{m:.85,tilt:.02,gx:11,gy:1},                       // 對著旁邊的客人笑
  froze:{m:1,lid:1.03,blink:0,after:{}},                  // 笑容停住
  wink:{m:.8,wink:1,browY:.35,tilt:.05,blink:0,after:{m:0,curve:1.5}},
  // 沒有在營業
  real:{lid:0,arc:1,m:.75,blush:.65,browY:.25,tilt:.035,nod:4,blink:0,say:{lid:.88,low:.26,blink:3},after:{lid:.9,low:.22,m:0,curve:1.5,blush:.5,blink:3.5}},
  soft:{lid:.82,low:.12,blush:.28,brow:.05,curve:1.15,mw:.85,nod:4,tilt:.02,blink:3.5,say:{m:.5,mw:.78}},
  calm:{lid:.88,mw:.85,nod:2,say:{m:.34,mw:.7,mc:.3}},
  tease:{lid:.55,shade:.9,browY:-.35,cock:1.3,curve:.75,mw:.8,gx:2,nod:3,tilt:-.02,say:{m:.45,mw:.74}},
  shy:{lid:.76,blush:1,brow:.16,gx:-13,gy:6,curve:.5,mw:.6,tilt:-.035,nod:8,blink:2.2,say:{m:.42,mw:.58,mc:-.2}},
  wow:{lid:1.3,browY:1.3,m:.8,mw:.56,mc:-.3,nod:-4,after:{lid:1.24,browY:1.1,m:.3,mw:.5,mc:-.3}},
  think:{gx:8,gy:3,lid:.9,browY:.5,cock:.5,curve:.1,mw:.62,tilt:.045,say:{m:.42,mw:.6,mc:-.55}},
  serious:{lid:.8,browY:-.5,curve:-.1,mw:.7,nod:2,blink:6,say:{m:.4,mw:.62,mc:-1}},
  // 累、低落、不安。動作要小，但是臉看得出來
  tired:{lid:.62,curve:.1,brow:.11,mw:.76,nod:7,gy:3,blink:2.6,say:{m:.34,mw:.68,mc:-.8}},
  blank:{lid:.7,curve:-.05,mw:.66,nod:9,gx:-7,gy:7,blink:0,say:{m:.3,mw:.6,mc:-.9}},
  down:{sad:1,lid:.68,curve:0,mw:.7,tilt:-.035,nod:15,gy:6,blink:5,say:{m:.35,mw:.62,mc:-.5}},
  sorry:{sad:1,lid:1,curve:-.4,mw:.7,brow:.06,nod:5,tilt:.03,blink:2.4,blush:.2,say:{m:.5,mw:.68,mc:-.5}},
  uneasy:{lid:.85,curve:-.35,brow:.24,mw:.66,nod:6,gx:13,gy:2,blink:1.8,say:{m:.4,mw:.64,mc:-1.15}},
};
// 正式的臉：把沒寫的補齊
const faceOf=(mood,when='')=>{const{say,after,...base}=MOODS[mood]||MOODS.calm;return{...REST,...base,...(when=='say'?say:when=='after'?after:null)}};

// 講到某個字的時候，臉會變一下。add 加上去，set 直接換掉，keep 維持幾秒
const LAUGH={set:{lid:0,arc:1,wink:0},add:{browY:.25},keep:.95};
const AWAY={add:{gx:-12,gy:5,lid:-.14},keep:.8};
const ASK={add:{browY:.8,lid:.1,tilt:.035},keep:1.1};
const LIT={add:{browY:1,lid:.2},keep:.55};
const ON_STAGE=['fake','smile','away'],STILL_FACE=['froze','blank','serious','down'];
const accentOf=(mood,char,rest)=>{
  if(STILL_FACE.includes(mood))return null;
  if(/^哈哈/.test(rest))return LAUGH;
  if('～♡'.includes(char))return ON_STAGE.includes(mood)?LAUGH:null;  // 「～」是營業的笑，笑到瞇起來
  if(char=='…')return AWAY;
  if(char=='？')return ASK;
  if(char=='！')return ON_STAGE.includes(mood)?LAUGH:LIT;
  return/^[欸啊]，/.test(rest)?LIT:null;
};

// 一個字一個嘴型 [寬, 高]：啊、衣、烏、欸、喔。遇到標點就把嘴巴合起來停一下
const VOWELS=[[1,1],[1.14,.5],[.66,.6],[1.06,.75],[.74,.95]],CHAR=.125,LONGEST=4.6;
const PAUSE={'…':.24,'，':.17,'。':.24,'、':.12,'？':.22,'！':.2,'～':.26,'♡':.16};
const vowel=n=>VOWELS[Math.abs(n*7+(n>>3))%VOWELS.length];
// 有語音的時候照語音的嘴型（a i u e o，_ 是合起來，後面是百分之一秒）
const LIPS={a:0,i:1,u:2,e:3,o:4};
const lipBeats=lips=>{let at=0;const beats=[...lips.matchAll(/([a-z_])(\d+)/g)].map(([,v,n])=>{const b={at,shape:VOWELS[LIPS[v]]||null};at+=n/100;return b});return{beats,end:at}};
const speechOf=(text,mood,lips='')=>{
  const chars=[...text.replace(/[「」]/g,'')],beats=[],accents=[];
  let at=.06;
  chars.forEach((c,i)=>{
    const face=accentOf(mood,c,chars.slice(i).join('')),pause=PAUSE[c];
    if(face&&accents.at(-1)?.face!=face)accents.push({at:Math.max(0,at-.1),face});
    // 「～」是把前一個字拉長，嘴巴還開著
    if(c=='～')beats.push({at,shape:beats.at(-1)?.shape||VOWELS[1]});else beats.push({at,shape:pause?null:vowel(c.codePointAt(0))});
    at+=pause||CHAR;
  });
  // 真的笑出來的時候，先笑再講
  const all=mood=='real'?[{at:0,face:LAUGH},...accents]:accents,voice=lips&&lipBeats(lips),k=voice?voice.end/at:Math.min(1,LONGEST/at);
  return{beats:voice?voice.beats:beats.map(b=>({...b,at:b.at*k})),accents:all.map(a=>({...a,at:a.at*k})),end:at*k};
};

// 這一刻的臉。t 是開始講以後幾秒
const SILENT={beats:[],accents:[],end:0};
const BABBLE=.15; // 在別桌跟客人聊天的時候，聽不到內容，嘴巴一直動
// 想事情的時候眼睛會左看右看，最後看回你，然後再想。[看哪裡, 停幾秒]
const ROAM={think:[[8,1.7],[-8,1.9],[6,1.5],[0,2.6]]};
const roamAt=(steps,t)=>{let left=Math.max(0,t)%steps.reduce((n,s)=>n+s[1],0);return steps.find(s=>(left-=s[1])<0)?.[0]??0};
// kept 是這個表情維持多久了。換下一句、跳出選項的時候，眼睛要接著看，不要重來
const faceAt=(mood,speech,t,kept=t)=>{
  const endless=mood=='away',talking=endless||t<speech.end,now=faceOf(mood,talking?'say':'after');
  if(ROAM[mood])now.gx=roamAt(ROAM[mood],kept);
  const on=speech.accents.filter(a=>t>=a.at&&t<a.at+a.face.keep).at(-1)?.face,add=on?.add||{};
  const face={...now,...Object.fromEntries(Object.entries(add).map(([k,v])=>[k,now[k]+v])),...on?.set};
  if(!talking)return{...face,talking};
  const n=Math.floor(t/BABBLE),shape=endless?(n%9>6?null:vowel(n*13)):speech.beats.filter(b=>b.at<=t).at(-1)?.shape;
  const wide=face.m||.55;
  return{...face,talking,m:shape?Math.max(.2,wide*shape[1]):0,mw:face.mw*(shape?.[0]||1),blink:face.blink};
};
