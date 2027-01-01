// ===== 聲音 =====
// 音樂由劇本的 b 決定（見 docs/story-format.md），沒寫就一直放同一首。環境聲看場景，音效看句子。
// 檔案在 assets/audio/，由 tools/build-audio.py 產生。[音量, 一圈幾秒]。檔案前後各多留了一小段，所以一圈的長度要另外寫，改了曲子的速度這裡也要改
const TUNES={shop:[.34,53.3333],ruri:[.34,45.7143],late:[.44,58.1818],rain:[.42,54.8571],night:[.5,32],date:[.42,68.5714]},AMBS={rainfall:[.3,12]};
// 音效的音量
const FX={bell:.34,shutter:.75,msg:.3,send:.4,tap:.28,beep:.12,alarm:.22,plate:.45,water:.11,pen:.2,flip:.4,sink:.5};
// 哪一句要配什麼音效。開門（場景變成 door）和收發訊息不用寫，會自動有
const FX_CUES=[[/^喀嚓/,'shutter'],[/手機亮了一下/,'msg'],[/愛心。?$/,'msg','hrt'],[/鬧鐘(還是)?響了/,'alarm'],[/久等了|蛋包飯(也來了|送來)|^咖啡來了/,'plate'],[/幫你加水|加完水|把水加滿/,'water'],[/刷卡，上車/,'beep'],[/低頭寫|寫得很(快|慢)|一邊寫|寫了一行|寫了四次/,'pen']];
const tuneOf=s=>s.ph=='sail'?'':s.ph=='start'?'night':s.b||'';
const ambOf=s=>['rain','wet'].includes(s.v)&&['talk','choose'].includes(s.ph)?'rainfall':'';
// was、s 是上一個和現在的狀態，回傳這一下要放的音效
const mail=s=>['dm','km','nm'].map(k=>s[k]||[]);
const fxOf=(was,s)=>{
 if(s.ph=='sail')return was.ph=='sail'?'':'sink';
 if(s.ph!='talk')return'';
 const news=mail(s).find((l,i)=>l.length>mail(was)[i].length);if(news)return news.at(-1)[0]==U?'send':'msg';
 if(s.v=='door'&&was.v!='door')return'bell';
 return(FX_CUES.find(([re,,need])=>re.test(s.now[1])&&(!need||s[need]))||[])[1]||''};

// 語音：js/voice.js 用代碼對到檔案，由 tools/build-voice.py 產生。同一句用不同表情講，會有另一個檔案
const voiceOf=(who,text,mood)=>VOICE[codeOf(`${who}|${text}|${mood}`)]||VOICE[codeOf(`${who}|${text}`)];
const VOICE_GAIN=1.6,SAMPLE=['宵','「歡迎回來～」','fake'];// SAMPLE：調語音音量的時候放給玩家聽的

const Sound=(()=>{
 const AC=globalThis.AudioContext||globalThis.webkitAudioContext,START=.12;// 循環點放在第一拍前面一點，比較安靜的地方
 let ctx,bus,muted=false,was=null,wait;const level={tune:70,fx:70,voice:70},gainOf=v=>(v/70)**2;// 70 是原本調好的大小，可以再開大一倍
 const files=new Map(),play={tune:{},amb:{}},want={tune:'',amb:''};
 // 檔案抓不到（例如直接點開 index.html）就安靜，不影響遊戲
 const load=(n,dir='audio')=>{if(!files.has(n)){files.set(n,fetch(`assets/${dir}/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>ctx.decodeAudioData(b)).catch(()=>{files.delete(n);return null}));
   const songs=[...files.keys()].filter(k=>TUNES[k]&&k!=want.tune);if(songs.length>2)files.delete(songs[0]);const old=[...files.keys()].filter(k=>/^\w{10}$/.test(k));if(old.length>12)files.delete(old[0])}// 解開的音樂很佔記憶體，只留最近幾首
  return files.get(n)};
 const fade=(g,to,sec)=>{const t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(to,t+sec)};
 const swap=async(ch,vol)=>{const n=want[ch],now=play[ch];if(!ctx||muted||now.n==n)return;
  if(now.src){fade(now.g,0,1.2);now.src.stop(ctx.currentTime+1.3)}
  play[ch]={n};if(!n)return;const mine=play[ch],buf=await load(n);if(!buf){if(play[ch]==mine)play[ch]={};return}if(play[ch]!=mine)return;
  const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;src.loop=true;src.loopStart=START;src.loopEnd=START+vol[n][1];g.gain.value=0;src.connect(g).connect(ch=='tune'?bus.tune:bus.fx);src.start(0,START);fade(g,vol[n][0],1.6);Object.assign(mine,{src,g})};
 const both=()=>{swap('tune',TUNES);swap('amb',AMBS)};
 const fx=async n=>{if(!ctx||muted||!n)return;const at=performance.now(),buf=await load(n);if(!buf||performance.now()-at>500)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;g.gain.value=FX[n];s.connect(g).connect(bus.fx);s.start()};
 // 她講的話。換下一句就停。隔著門聽到的小聲一點
 const lineOf=s=>s.ph=='talk'&&s.now?voiceOf(s.now[0],s.now[1],s.m):null;let saying=null;
 const hush=()=>{if(saying){const{src,g}=saying;fade(g,0,.06);src.stop(ctx.currentTime+.08);saying=null}};
 const say=async(v,vol=1)=>{hush();if(!ctx||muted||!v)return;const mine=saying={src:{stop(){}},g:ctx.createGain()},at=performance.now(),buf=await load(v[0],'voice');
  if(saying!=mine)return;if(!buf||performance.now()-at>1500){saying=null;return}
  const src=ctx.createBufferSource(),{g}=mine;src.buffer=buf;g.gain.value=VOICE_GAIN*vol;src.connect(g).connect(bus.voice);src.start();mine.src=src;mine.n=v[0];src.onended=()=>{if(saying==mine)saying=null}};
 // 先載好接下來會講的幾句，點下去才會馬上出聲
 const ahead=s=>{if(!ctx||muted||!level.voice)return;for(const n of(s.q||[]).filter(n=>n[0]=='宵'||n[0]=='琉璃').slice(0,3)){const v=voiceOf(n[0],n[1],n[2]?.m);if(v)load(v[0],'voice')}};
 // 瀏覽器規定要先點一下才能出聲音
 const wake=()=>{if(!AC||muted||document.hidden)return;if(!ctx){ctx=new AC();const top=ctx.createDynamicsCompressor();top.threshold.value=-6;top.ratio.value=12;top.connect(ctx.destination);bus={};for(const k in level){bus[k]=ctx.createGain();bus[k].gain.value=gainOf(level[k]);bus[k].connect(top)}Object.keys(FX).forEach(n=>load(n))}if(ctx.state!='running')ctx.resume();both()};
 return{wake,fx,
  // quick 是正在跳過：不放音效，音樂等停下來再換
  scene(s,same,quick){want.tune=tuneOf(s);want.amb=ambOf(s);clearTimeout(wait);if(quick)wait=setTimeout(both,350);else both();
   if(!same){if(quick)hush();else{if(was)fx(fxOf(was,s));say(lineOf(s),s.v=='door'?.5:1);ahead(s)}}was={ph:s.ph,v:s.v,dm:s.dm,km:s.km,nm:s.nm}},
  // 嘴巴要照著動的嘴型。沒有開語音就是空的，嘴巴照字數動
  lips:s=>ctx&&!muted&&level.voice?lineOf(s)?.[1]||'':'',
  // 標題頁點她的時候講的話。給空的就是不要再講。回傳嘴型
  speak(v){if(saying||v)say(v);return v&&ctx&&!muted&&level.voice?v[1]:''},
  warm(v){if(v&&ctx&&!muted&&level.voice)load(v[0],'voice')},
  sample:s=>say(lineOf(s)||voiceOf(...SAMPLE)),
  mute(on){muted=on;if(on){if(ctx){hush();for(const ch of['tune','amb']){play[ch].src?.stop();play[ch]={}}ctx.suspend()}}else wake()},
  // 音量 0 到 100。環境聲（雨）跟著音效
  level(k,v){level[k]=v;if(bus)bus[k].gain.setTargetAtTime(gainOf(v),ctx.currentTime,.04)},
  sleep(){if(!ctx)return;if(document.hidden)ctx.suspend();else wake()},
  state:()=>({vol:bus&&[bus.tune.gain.value,bus.fx.gain.value,bus.voice.gain.value],voice:saying?.n||'',ctx:ctx?.state||'',tune:play.tune.src?play.tune.n:'',amb:play.amb.src?play.amb.n:'',files:[...files.keys()]})}})();
