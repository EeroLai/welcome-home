// ===== 狀態 =====
// 網址有 ?test 的時候紀錄存在另一格，面板在 test.js
const TEST=/[?&]test\b/.test(globalThis.location?.search||'');
const KEY='maidlove3'+(TEST?'-test':''),get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
let P={runs:0,...get()};delete P.S;
// 看過的句子記在另一格，每句只記一個短代碼。改過的句子代碼會不一樣，所以算沒看過
const READ=KEY+'-read',codeOf=t=>{let h=5381;for(const c of t)h=(Math.imul(h,33)^c.codePointAt(0))>>>0;return h.toString(36)};
const seen=new Set((()=>{try{return(localStorage.getItem(READ)||'').split(' ').filter(Boolean)}catch{return[]}})());
// 現在停在哪裡。這幾頁只有一個按鈕，看過也可以跳
const PAGES={sched:'alarm',sail:'next',home:'end'},spot=()=>S.ph=='talk'&&S.now?S.now.join('|'):PAGES[S.ph]?'#'+S.ph+S.to:'';
const isRead=()=>{const t=spot();return!!t&&seen.has(codeOf(t))},quick=()=>!!P.skip&&isRead();
// 離開那一句才算看過，不然重新整理會漏看
const markRead=()=>{const t=spot();if(!t||isRead())return;seen.add(codeOf(t));try{localStorage.setItem(READ,[...seen].join(' '))}catch{}};
// 在標題頁換語言、換衣服的時候，上次玩到一半的地方要留著
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...P,S:S.ph=='start'?get().S:S}))}catch{}};
const fresh=()=>({ph:'start',q:[],now:null,v:'street',m:'fake',g:0,c:0,pr:0,no:0,w:{},wn:0,ev:[],ev2:[],to:'',x:1,t:'',flip:0,day:1,i:0});
let S=fresh();const ng=()=>P.runs>0,$=n=>'$'+n.toLocaleString('en-US'),el=i=>document.getElementById(i),app=el('app');
// 旁白一開頭講到時間，手機上的時鐘就跟著改。離開手機畫面就清掉
const clock=(text,o)=>{const m=/^(?:(早上|上午|中午|下午|晚上) )?(\d{1,2}:\d\d)/.exec(text);return o.t||(m?[m[1],m[2]].filter(Boolean).join(' '):o.v&&o.v!='ig'?'':S.t||'')};
const step=()=>{markRead();S.i=(S.i||0)+1;S.auto=0;const n=S.q.shift();if(!n)return;if(n.end){S.ph='fin';S.now=null;S.e=n.end;S.x=n.x;P.runs++;S.first=!(P.ends||[]).includes(n.end);P.ends=[...new Set([...(P.ends||[]),n.end])];return}if(n.go){S.ph=n.go;if(n.v)S.v=n.v;S.now=null;return}if(n.ch){S.ch=n.ch;S.ph='choose';return}
 const o=n[2]||{};S.ph='talk';S.now=[n[0],n[1]];S.t=clock(n[1],o);S.auto=o.a?1:0;S.p=o.p||'';if(o.v)S.v=o.v;if('b'in o)S.b=o.b;if(o.m)S.m=o.m;for(const k of['ig','sl','n','rd','hrt','lab','ty'])if(k in o)S[k]=o[k];if(o.d){S.dm=[...(S.dm||[]),[...o.d,S.t,o.re||'']];S.rd=0;S.hrt=0;S.ig='chat'}if(o.c)S.c+=o.c;if(o.x)S.x=o.x;if(o.k){S.km=[...(S.km||[]),[...o.k,S.t]];S.ig='kai'}if(o.w){S.nm=[...(S.nm||[]),[...o.w,S.t]];S.ig='newc'}const ev=S.to?S.ev2:S.ev;if(o.g&&!ev.includes(o.g))ev.push(o.g)};
const qs=k=>typeof Q[k]=='function'?Q[k]():Q[k];const play=k=>{S.q=[...qs(k)];step()};
// 「你陷進去了」一行一行出現，這段時間內按了不算，才不會被連按跳掉。跟 style.css 的 .slow 一致
const HOLD=3000;let holdUntil=0;const held=()=>performance.now()<holdUntil;
// 跳過：看過的一直往下走，遇到沒看過的、選項、拍立得就停
const rush=()=>{S.ph=='talk'?step():A[PAGES[S.ph]]();save();draw()};
let last='',tm;const draw=()=>{clearTimeout(tm);const fast=quick();if(fast)tm=setTimeout(rush,S.ph=='talk'?45:S.ph=='sail'?1100:400);else if(S.ph=='talk'&&S.auto)tm=setTimeout(()=>{step();save();draw()},1500+shown(S.now).length*({ja:62,en:38}[LANG]||85));const k=JSON.stringify([S.ph,S.now,S.e,S.flip,S.q.length,S.ch]);const same=k==last;if(!same)holdUntil=S.ph=='sail'&&!fast?performance.now()+HOLD:0;if(S.ch=='pose')Snap.warm(SNAP_OF_POSE);app.classList.toggle('still',same||fast);last=k;render(same);Sound.scene(S,same,fast);tools()};
// 換畫面。同一個背景不重畫，角色的畫布交給 Doll
const render=same=>{const old=new Map([...app.querySelectorAll('[data-keep]')].map(n=>[n.dataset.keep,n]));app.innerHTML=toLang(V[S.ph]());Snap.mount(app);
 app.querySelectorAll('[data-keep]').forEach(n=>{const o=old.get(n.dataset.keep);if(o)n.replaceWith(o)});
 const[slot,second]=app.querySelectorAll('.doll'),hers=S.now&&S.now[0]==({sho:Y,yuan:Y,ruri:H})[slot?.dataset.who];
 Doll.mount(slot,S.ph=='talk'&&!same&&hers?S.now[1]:'',S.p||slot?.dataset.act||(hers?actFor(slot.dataset.mood,S.now[1]):'rest'),Sound.lips(S));
 if(second||partner)Partner().mount(second)};
const A={
 new(){S=fresh();S.q=[...Q.open,{go:'where'}];step()},cont(){S={...fresh(),...get().S}},step,none(){},again(){S=fresh()},
 // 標題頁：看過的結局、換衣服、換人
 ends(){S.list=1},wear(){P.title={...P.title,wear:onTitle().wear=='casual'?'maid':'casual'}},guest(){const{all,who}=onTitle();P.title={...P.title,who:all[(all.indexOf(who)+1)%all.length]}},
 to(v){if(v=='home')return play('shore');
  const pre={eat:[[_,'你吃了一碗滷肉飯，加一顆蛋。'],[_,'吃完才七點半。'],[_,'你想說散步一下，就散步到了店門口。']],cafe:[[_,'你走得比平常快一點。']]}[v];
  const q=[...Q.off];if(v=='eat'){const i=q.findIndex(n=>n[1]=='你坐下來，點了平常點的東西。');q.splice(i,3,[_,'你其實很飽。你點了一杯冰紅茶。',{v:'shop0'}],[_,'冰塊融得很慢。你等它融完。'],[_,'四十分鐘後，你結帳了。',{c:150}]);const j=q.findIndex(n=>n[1]=='「今天比較早耶。」');q[j]=[H,'「今天只喝飲料喔？」',{v:'hiyo',m:'calm'}];q[j+1]=[U,'「剛吃飽。」'];q.splice(j+2,1,[_,'你自己也覺得有點奇怪。',{v:'street'}])}
  S.q=[...pre,...q];step()},
 alarm(){play('realize')},next(){if(S.to)return play('rRun');S.c=0;S.lab='';play('work')},
 pick(j){const c=CH[S.ch],o=opts()[j];if(o[4]){const[k,v]=o[4].split(':');S[k]=v}const say=S.ch=='stop'||/^「/.test(o[0]);S.pr=Math.max(0,S.pr+(o[2]||0));S.no+=o[3]||0;if(S.ch=='pose')S.pose=+j;S.q=[...(say?[[U,o[0].startsWith('（')?'……':o[0],HEARD[o[0]]&&{m:HEARD[o[0]]}]]:[]),...o[1],...qs((typeof o[5]=='function'?o[5]():o[5])||c.n)];step()},
 do(k){const x=W[k];S.wk=k;S.no+=x.no||0;S.q=[...x.a,Q.food[0],...x.b,...Q.food.slice(1)];step()},
 flip(){S.flip=!S.flip},keep(){S.card=note();play('bye')},end(){play('run')}};

// 跳過的時候點畫面會停下來。「明天見」「設鬧鐘」這種只有一個按鈕的頁面不算，按了就往下走，繼續跳過
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!mixer.hidden)return openMixer(false);if(!b||b.disabled)return;if(quick()&&b.dataset.a!=PAGES[S.ph])return setSkip(0);if(held())return;Sound.fx(b.dataset.a=='flip'?'flip':['alarm','end'].includes(b.dataset.a)?'beep':b.matches('.opt,.go')?'tap':'');A[b.dataset.a](b.dataset.v);save();draw();el('full')?.scrollTo(0,0)});
// ---------- 右上角：跳過、聲音 ----------
const skipBtn=el('skip'),soundBtn=el('sound'),mixer=el('mixer'),muteBtn=el('mute');const VOL={tune:70,fx:70,voice:70};
const tools=()=>{skipBtn.hidden=['start','fin'].includes(S.ph)||!seen.size||!(ng()||P.skip||isRead());skipBtn.setAttribute('aria-pressed',!!P.skip);soundBtn.setAttribute('aria-pressed',!P.mute);muteBtn.setAttribute('aria-pressed',!!P.mute);muteBtn.textContent=T(P.mute?'打開聲音':'全部靜音');mixer.classList.toggle('off',!!P.mute);for(const i of mixer.querySelectorAll('input')){const v={...VOL,...P.vol}[i.name];i.value=v;i.style.setProperty('--v',v+'%');i.nextElementSibling.textContent=v}};
// 音量的小面板。拉動的時候會自己打開聲音
const openMixer=on=>{mixer.hidden=!on;soundBtn.setAttribute('aria-expanded',on)};
const setSkip=on=>{P.skip=on?1:0;save();draw()},setMute=on=>{P.mute=on?1:0;Sound.mute(!!on);save();tools()};
skipBtn?.addEventListener('click',()=>setSkip(!P.skip));soundBtn?.addEventListener('click',()=>openMixer(mixer.hidden));muteBtn?.addEventListener('click',()=>setMute(!P.mute));
mixer?.addEventListener('input',e=>{const{name:k,value}=e.target;P.vol={...VOL,...P.vol,[k]:+value};Sound.level(k,+value);if(P.mute)setMute(0);else{save();tools()}});mixer?.addEventListener('change',e=>{if(e.target.name=='fx')Sound.fx('msg');if(e.target.name=='voice')Sound.sample(S)});
// 語言：第一次看瀏覽器，換過就記住（lang.js）。劇本、紀錄都用中文當底，所以玩到一半也可以換
const setLang=l=>{P.lang=l;LANG=l;dress();save();last='';draw()};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-lang]');if(b)setLang(b.dataset.lang)});
LANG=LANGS[P.lang]?P.lang:browserLang();dress();
// 用滑鼠按完就放開焦點，空白鍵才會回去繼續劇情
for(const b of[skipBtn,soundBtn,muteBtn])b?.addEventListener('click',e=>{if(e.detail)b.blur()});
for(const k in VOL)Sound.level(k,P.vol?.[k]??VOL[k]);
if(P.mute)Sound.mute(true);
for(const e of['click','keydown'])document.addEventListener(e,()=>Sound.wake(),true);
document.addEventListener('visibilitychange',()=>Sound.sleep());
// 電腦：空白鍵、Enter、→ 繼續，數字鍵選選項，S 跳過，M 聲音
const press=b=>{b.click();return true};
const onKey=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return false;const c=e.key.toLowerCase();if(e.key=='Escape'&&!mixer.hidden){openMixer(false);return true}if(document.activeElement?.type=='range')return false;if(c=='m')return press(muteBtn);if(c=='s'&&!skipBtn.hidden)return press(skipBtn);const n=+e.key,list=app.querySelectorAll('.picks .opt');if(n&&list[n-1])return press(list[n-1]);
 if(![' ','Enter','ArrowRight'].includes(e.key))return false;const f=document.activeElement;if(e.key!='ArrowRight'&&f?.matches?.('button:not(.tap)'))return false;
 const go=app.querySelector('.tap')||(e.key!='ArrowRight'&&!list.length&&app.querySelector('.go,.phone button'));return go?press(go):false};
document.addEventListener('keydown',e=>{if(e.repeat?[' ','Enter','ArrowRight'].includes(e.key):onKey(e))e.preventDefault()});
// 手機轉向、電腦拉視窗：店內遠景要重畫
let shape='';window.addEventListener?.('resize',()=>{const s=isWide()+'';if(s!=shape){shape=s;draw()}});
