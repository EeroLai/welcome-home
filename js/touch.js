// ===== 點標題頁的人 =====
// 標題頁有人的時候（view.js 的 onTitle），點一下宵或琉璃，她就換表情、擺手勢、講一句話。
// 每個人 18 種表情都要有（simulate.js 會檢查），洗牌以後輪流出現，全部看過才重來。
// [表情, 手勢, 台詞]。台詞可以用劇情裡講過的。新的要加進 tools/voice-lines.txt（日文語音）和 js/en.js 的 EN_SAY
const TOUCH={
 // 宵，上班中
 sho:['宵',[
  ['fake','wave','「歡迎回來～」'],['smile','give','「一位嗎？這邊坐，老位子。」'],['away','wave','「小陳～今天也一樣嗎？」'],
  ['froze','rest','「……你剛剛是不是戳我？」'],['wink','point','「不告訴你～」'],['real','clasp','「哈哈，你在幹嘛。」'],
  ['soft','rest','「摺完就可以下班。」'],['calm','talk','「今天要進來嗎？」'],['tease','point','「你剛剛在看我喔？」'],
  ['shy','clasp','「我畫貓很醜喔。」'],['wow','wow','「嚇我一跳。」'],['think','pinch','「你有帶傘嗎？」'],
  ['serious','rest','「頭飾不要碰，會歪掉。」'],['tired','rest','「歡迎回來～」'],['blank','rest','「……有喔。」'],
  ['down','rest','「布丁賣完了。」'],['sorry','clasp','「啊，對不起對不起，我今天腦袋怪怪的。」'],['uneasy','rest','「我看起來很累嗎？」']]],
 // 宵，離職以後。放鬆了，不用「～」
 yuan:['宵',[
  ['fake','wave','「歡迎……啊，不用講了。」'],['smile','point','「蛋包飯跟冰紅茶，對不對。」'],['away','give','「小黑，過來。」'],
  ['froze','rest','「……你都看到了喔？」'],['wink','point','「秘密。」'],['real','cheer','「我跟你說，我昨天睡了八個小時。」'],
  ['soft','wave','「到家跟我說。」'],['calm','talk','「上班不能戴，我其實都看不清楚。」'],['tease','rest','「你還吃不膩喔。」'],
  ['shy','clasp','「臉都圓了。」'],['wow','wow','「小黑！」'],['think','pinch','「看了好不習慣。」'],
  ['serious','rest','「等一下，裡面有洋蔥。」'],['tired','rest','「我剛睡醒。」'],['blank','rest','「……我在發呆。」'],
  ['down','rest','「布丁被我吃完了。」'],['sorry','clasp','「對不起，我睡過頭了。」'],['uneasy','rest','「最後那隻狗有怎樣嗎？」']]],
 ruri:['琉璃',[
  ['fake','give','「今天要點什麼～」'],['smile','wave','「歡迎回來～欸，是你！」'],['away','wave','「那桌等一下喔～」'],
  ['froze','rest','「……盤子不是我打破的。」'],['wink','point','「不要說是我講的。」'],['real','clasp','「騙人。」'],
  ['soft','talk','「你休假也去做點別的啦，不要都在這裡。」'],['calm','pinch','「我昨天去剪頭髮，我說剪一點點，結果他真的只剪一點點。」'],['tease','point','「欸，所以你現在是推我喔？」'],
  ['shy','clasp','「不要一直看啦。」'],['wow','wow','「蛤，跟我拍喔？」'],['think','pinch','「等一下，我翻一下筆記本。」'],
  ['serious','cheer','「猜拳我是認真的。」'],['tired','rest','「今天客人好多喔。」'],['blank','rest','「……蛤？你說什麼？」'],
  ['down','rest','「我的蛋包飯掉了。」'],['sorry','clasp','「啊，冰紅茶送錯桌了。」'],['uneasy','rest','「……沒有啦。」']]],
};
const touchText=(who,mood,text)=>({ja:voiceOf(who,text,mood)?.[2],en:EN_SAY[text]})[LANG]||text;
const decks={};
// 下一句。洗好的牌發完再洗，換一輪的時候不要剛好同一句
const deal=id=>{
 const d=decks[id]||={list:[],last:null};
 if(!d.list.length){d.list=TOUCH[id][1].map(l=>[Math.random(),l]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);if(d.list.at(-1)==d.last)d.list.reverse()}
 return d;
};
const warmNext=id=>{const[who,]=TOUCH[id],[mood,,text]=deal(id).list.at(-1);Sound.warm(voiceOf(who,text,mood))};
// 她講的那句，放在她身體前面。不能蓋到臉、按鈕和標題
let bubble=null,bubbleEnd;
const closeBubble=()=>{clearTimeout(bubbleEnd);bubble?.remove();bubble=null;app.querySelector('.title .langs')?.classList.remove('away')};
const openBubble=(who,text,face)=>{
 closeBubble();const hero=app.querySelector('.hero');if(!hero)return;
 bubble=Object.assign(document.createElement('p'),{className:'heard'});bubble.dataset.who=who;bubble.setAttribute('role','status');
 const words=Object.assign(document.createElement('span'),{textContent:text});bubble.append(words);hero.append(bubble);
 const box=hero.getBoundingClientRect(),rect=q=>app.querySelector(q).getBoundingClientRect(),langs=rect('.title .langs'),guests=rect('.guests'),wide=isWide();
 const left=wide?rect('.title .go').right+14:12,right=innerWidth-(wide?16:12),mid=face?(face.left+face.right)/2:(left+right)/2;
 const chin=Math.max(0,...[Doll,partner].map(d=>d?.face()?.bottom||0))+4;
 let w,h;const fit=()=>{bubble.style.width='';bubble.style.maxWidth=Math.min(wide?380:340,right-left)+'px';
  bubble.style.width=Math.ceil(words.getBoundingClientRect().width+parseFloat(getComputedStyle(bubble).paddingLeft)*2+2)+'px';w=bubble.offsetWidth;h=bubble.offsetHeight}; // 換行以後，框跟著最長的那一行縮
 fit();
 let foot=wide?(guests.top>innerHeight/2?guests.top:innerHeight)-12:langs.top-14;
 // 小螢幕放不下：先借語言按鈕的位置，講完再還它；還是不夠就把字縮小
 if(!wide&&foot-h<chin){foot=langs.bottom;app.querySelector('.title .langs').classList.add('away')}
 if(foot-h<chin||right-left<200){bubble.classList.add('small');fit()}
 bubble.style.left=Math.max(left,Math.min(right-w,mid-w/2))-box.left+'px';bubble.style.top=foot-h-box.top+'px';
};
// 第 n 個人講一句。line 沒給就發下一張
const touchDoll=(n,line)=>{
 const slots=app.querySelectorAll('.duo .doll'),slot=slots[n];if(!slot)return;
 const id=slot.dataset.who,[who]=TOUCH[id],d=deal(id);if(!line)d.last=line=d.list.pop();
 const[mood,act,text]=line,me=n?Partner():Doll,v=voiceOf(who,text,mood);
 if(slots.length>1)(n?Doll:Partner()).settle(); // 一次只有一個人講話
 // 站得靠邊的時候，手伸出去會跑出畫面，就收在胸前
 const fits=(me.hands(act)||[]).every(h=>h.x>24&&h.x<innerWidth-24);
 const sec=me.react({mood,act:fits?act:'clasp',text,lips:Sound.speak(v)});
 openBubble(who,touchText(who,mood,text),me.face());bubbleEnd=setTimeout(closeBubble,sec*1000);warmNext(id);
};
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(b){if(b.matches('.guests *,.count')){closeBubble();Sound.speak()}return}
 if(S.ph!='start'||e.target.closest('button,a,input'))return;
 const n=[Doll,...(partner?[partner]:[])].findIndex((d,i)=>app.querySelectorAll('.duo .doll')[i]&&d.hit(e.clientX,e.clientY));
 if(n>=0)touchDoll(n);
});
