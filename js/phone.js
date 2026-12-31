// ===== 手機裡的畫面 =====
// 每個畫面都是一支手機：狀態列、內容、底下的橫條。文字不多，重點是看起來像真的在滑手機。
const pic=(name,c='')=>`<img class="${c}" src="assets/bg/${name}.webp" alt="">`;
const ava=`<svg viewBox="120 40 360 360" aria-hidden="true"><path d="M0 0h600v600H0z" fill="#e9a9bd"/>${girl('yuzu','fake')}</svg>`;
const ghost='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M0 0h40v40H0z" fill="#3a2d3e"/><circle cx="20" cy="16" r="7" fill="#64546a"/><path d="M5 40q2-15 15-15t15 15z" fill="#64546a"/></svg>';
const av=(a,c='')=>`<span class="av ${c}">${a}</span>`;

const PATHS={back:'M15 4l-8 8 8 8',dots:'M5 12h.01M12 12h.01M19 12h.01',close:'M6 6l12 12M18 6L6 18',
 heart:'M12 20.500C5 15.500 2.500 12 2.500 8.500a4.800 4.800 0 0 1 9.500-1.300 4.800 4.800 0 0 1 9.500 1.300c0 3.500-2.500 7-9.500 12z',
 send:'M21 3L10 14M21 3l-7 18-4-7-7-4z',talk:'M12 3.500a8.500 8.500 0 1 0 4.500 15.700l4 1-1-4A8.500 8.500 0 0 0 12 3.500z',save:'M6 3.500h12v17l-6-5-6 5z',
 call:'M6 3.500l3 .5 1.500 4L8.500 10a13 13 0 0 0 5.500 5.500l2-2 4 1.500.5 3c0 1.500-1 2.500-2.500 2.500C10 20.500 3.500 14 3.500 6c0-1.500 1-2.500 2.500-2.500z',
 video:'M3 7h12v10H3zM15 11l6-3.500v9L15 13z',cam:'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 10a3.300 3.300 0 1 0 .01 0z',
 photo:'M4 4.500h16v15H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 8.500h.01',grid:'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16',tag:'M4 7h4l4-3.500L16 7h4v13H4zM12 10.500a2 2 0 1 0 .01 0zM8.500 17q.5-3 3.500-3t3.500 3',
 menu:'M4 7h16M4 12h16M4 17h16',plus:'M12 5v14M5 12h14'};
const icon=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;

// 狀態列的時間跟著旁白走（見 engine.js 的 clock）。旁白沒講時間，就用這個畫面平常的時間
const CLOCK={feed0:'2:58',feed:'3:12',cafe:'3:12',type:'3:20',cat:'7:24',kai:'12:36',club:'9:47',chat:'11:40',sky:'3:08',lost:'3:18',gone:'10:16',chatgone:'10:17',newc:'8:52'};
const statusBar=k=>`<div class="bar"><b>${(S.t||CLOCK[k]||'').replace(/^\D+/,'')}</b><svg viewBox="0 0 62 14" aria-hidden="true"><path d="M1 13V9.500h3V13zM6 13V7h3v6zM11 13V4h3v9zM16 13V1h3v12z"/><path d="M33 13l-3-3.500a4.500 4.500 0 0 1 6 0zM27.800 7a8 8 0 0 1 10.400 0l1.500-1.800a10.500 10.500 0 0 0-13.400 0z"/><path d="M45 2.500h13v9H45z" fill="none" stroke="currentColor"/><path d="M46.500 4H53v6h-6.500zM59.500 5.500h1.500v3h-1.500z"/></svg></div>`;
const phone=(k,h,c='')=>`<div class="ph ${c}">${statusBar(k)}${h}<i class="home"></i></div>`;

// ---------- 個人頁 ----------
const POSTS=[['cat','50% 78%',1.35],['girl'],['coffee','50% 70%',1.25],['shop','12% 30%',2.6],['street','50% 40%',1.9],['shop','50% 0%',2.7],['street-rain','78% 62%',2.4],['door','50% 34%',1.7],['shop','96% 22%',3.4],['girl'],['street','8% 12%',2.6],['shop-wide','6% 62%',3]];
const tile=([n,at,z])=>n=='girl'?`<i><svg viewBox="90 30 420 420" aria-hidden="true"><image href="assets/bg/shop.webp" x="-240" y="-60" width="1080" height="608"/>${girl('yuzu','fake')}</svg></i>`:`<i>${`<img src="assets/bg/${n}.webp" alt="" style="object-position:${at};transform:scale(${z});transform-origin:${at}">`}</i>`;
const nav=(t,right='menu')=>`<div class="nav">${icon('back')}<b>${t}</b>${icon(right)}</div>`;
const profile=(k,fresh)=>phone(k,`${nav('宵')}<div class="pro">${av(ava,fresh?'big ring':'big seen')}<p><b>87</b>貼文</p><p><b>1,204</b>粉絲</p><p><b>31</b>追蹤中</p></div>
 <div class="bio"><b>宵</b><span>女僕咖啡廳　班表看精選 ♡</span></div><div class="acts"><i>追蹤中</i><i>發送訊息</i></div><div class="tabs">${icon('grid','on')}${icon('tag')}</div><div class="grid">${POSTS.map(tile).join('')}</div>`);

// ---------- 限時動態 ----------
const story=(k,inside,ago,foot,c='')=>phone(k,`<div class="story ${c}">${inside}</div><div class="seg"><i></i></div><div class="by">${av(ava)}<b>宵</b><span>${ago}</span>${icon('dots')}${icon('close')}</div>${foot}`,'dim');
const reply=`<div class="reply"><span>傳送訊息</span>${icon('heart')}${icon('send')}</div>`;
const KEYS=['ㄅㄉˇˋㄓˊ˙ㄚㄞㄢㄦ','ㄆㄊㄍㄐㄔㄗㄧㄛㄟㄣ','ㄇㄋㄎㄑㄕㄘㄨㄜㄠㄤ','ㄈㄌㄏㄒㄖㄙㄩㄝㄡㄥ'];
const keyboard=()=>`<div class="keys" aria-hidden="true">${(LANG!='zh'?['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']:KEYS).map(r=>`<p>${[...r].map(x=>`<i>${x}</i>`).join('')}</p>`).join('')}<p><i class="fn">123</i><i class="sp">空白</i><i class="fn">換行</i></p></div>`;

// ---------- 對話 ----------
// 回覆限動的時候，訊息上面會帶一張縮圖
const CARD={cafe:pic('coffee')+'<b>難得沒下雨</b>',sky:'<b>睡不著</b>'};
// list 的每一則是 [誰, 內容, 時間]。同一個人連續講話會黏在一起，頭像只放最後一則旁邊
const bubbles=(list,faces,foot='',mark='',names=0)=>list.map(([w,t,at,re],i)=>{const me=w==U,next=list[i+1],prev=list[i-1],end=!next||next[0]!=w||(next[2]&&next[2]!=at),start=!prev||prev[0]!=w||(at&&prev[2]!=at);
 return`${at&&at!=prev?.[2]?`<time>${at}</time>`:''}<div class="row ${me?'me':''} ${start?'first':''} ${end?'last':''}">${me?'':end?av(faces(w)):'<span class="av blank"></span>'}<div class="m ${re?'quote':''}">${names&&start&&!me?`<em>${w}</em>`:''}${re?`<small>你回覆了對方的限時動態</small><span class="card">${CARD[re]}</span>`:''}<p>${t}</p>${mark&&me&&!next?`<u>${mark}</u>`:''}</div></div>`}).join('')+foot;
const compose=`<div class="compose">${icon('cam')}<span>訊息…</span>${icon('photo')}${icon('heart')}</div>`;
const intro=(a,n,info,btn='查看個人檔案')=>`<div class="intro">${av(a,'big')}<b>${n}</b>${info.map(x=>`<span>${x}</span>`).join('')}${btn?`<i>${btn}</i>`:''}</div>`;
const dm=(k,{n,a,list,info,btn,foot='',mark='',end=compose,dead=0})=>phone(k,`<div class="nav chat">${icon('back')}${av(a)}<b>${n}</b>${dead?'':icon('call')+icon('video')}</div><div class="dms"><div>${intro(a,n,info,btn)}${bubbles(list,()=>a,foot,mark)}</div></div>${end}`);
// 朋友用的是另一個通訊軟體，顏色亮一點
const talk=(k,n,list,faces,names=0)=>phone(k,`<div class="nav chat">${icon('back')}<b>${n}</b>${icon('call')}${icon('menu')}</div><div class="dms"><div>${bubbles(list,faces,'','',names)}</div></div><div class="compose">${icon('plus')}${icon('cam')}<span>輸入訊息</span></div>`,'pal');
const dot=(t,c)=>`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M0 0h40v40H0z" fill="${c}"/><text x="20" y="27" font-size="18" font-weight="700" text-anchor="middle" fill="#fff">${t}</text></svg>`;
const PALS={阿凱:pic('kai'),小楊:dot('楊','#7d6a8c'),佩佩:dot('佩','#b0607f')};
// 以前的對話，還沒開始常去店裡的時候
const OLD=[['阿凱','欸 那間火鍋倒了','8 月 14 日'],[U,'真假','8 月 14 日'],['阿凱','改吃燒肉','8 月 14 日'],['阿凱','到家沒','9 月 20 日'],[U,'到了','9 月 20 日'],['阿凱','下次換你請','9 月 20 日'],[U,'好啦','9 月 20 日']];
const CLUB=[['小楊','所以人都齊了吼','昨天'],['阿凱','齊了','昨天'],['小楊','下禮拜露營照舊喔','晚上 9:41'],['佩佩','烤肉架我帶','晚上 9:41'],['小楊','帳篷我有兩頂','晚上 9:41'],['阿凱','車剛好坐滿','晚上 9:41'],['佩佩','好耶','晚上 9:41']];

// 她離職後用來找玩家的新帳號。先只放暱稱，就是她說過的「先睡覺。」。
// 之後要做 IG 彩蛋，把真的帳號填進 id，畫面就會改顯示帳號
const HER_NEW={name:'先睡覺',id:''};
const IG={feed:()=>profile('feed',1),feed0:()=>profile('feed0',0),
 cafe:()=>story('cafe',pic('coffee')+'<strong>難得沒下雨</strong>','剛剛',reply),
 type:()=>story('type',pic('coffee')+'<strong>難得沒下雨</strong>','8 分鐘',`<div class="reply on"><span>${S.ty||'休假去喝咖啡喔'}<i class="caret"></i></span>${icon('send')}</div>${keyboard()}`,'typing'),
 cat:()=>phone('cat',`${nav('貼文','dots')}<div class="post"><div class="who2">${av(ava,'seen')}<b>宵</b>${icon('dots')}</div><i class="postpic">${pic('cat')}</i><div class="row3">${icon('heart','liked')}${icon('talk')}${icon('send')}${icon('save','far')}</div><p>你和其他 86 人都說讚</p><span>1 天前</span></div>`),
 sky:()=>story('sky','<strong>睡不著</strong>','剛剛',reply,'black'),
 lost:()=>story('lost','<strong>這則限時動態已經不在了</strong>','','','black lost'),
 dark:()=>'<div class="ph off"></div>',
 kai:()=>talk('kai','阿凱',[...OLD,...(S.km||[])].slice(-11),w=>PALS[w]),
 club:()=>talk('club','大學同學（9）',CLUB,w=>PALS[w],1),
 newc:()=>dm('newc',{n:HER_NEW.id||HER_NEW.name,a:pic('cat','low'),list:(S.nm||[]).slice(-6),info:['0 則貼文・2 位粉絲','你們沒有互相追蹤']}),
 gone:()=>phone('gone',`${nav('','dots')}<div class="pro">${av(ghost,'big seen')}<p><b>–</b>貼文</p><p><b>–</b>粉絲</p><p><b>–</b>追蹤中</p></div><div class="nf"><b>找不到使用者</b><span>這個帳號不存在，或已經移除。</span></div><div class="grid empty">${'<i></i>'.repeat(9)}</div>`),
 chatgone:()=>dm('chatgone',{n:'使用者',a:ghost,list:(S.dm||[]).slice(-6),dead:1,info:['這個帳號不存在，或已經移除'],btn:'',end:'<div class="compose shut">你無法傳訊息給這個帳號</div>'}),
 chat:()=>{const D=S.dm||[],l=D.at(-1);return dm('chat',{n:'宵',a:ava,info:['女僕咖啡廳　班表看精選 ♡','1,204 位粉絲・87 則貼文','你追蹤了這個帳號'],list:D.slice(-6),mark:S.hrt?'♥':'',foot:l?l[0]==U?`<small>${S.rd?'已讀':'已送出'}</small>`:'':'<small class="mid">還沒有任何訊息</small>'})}};
