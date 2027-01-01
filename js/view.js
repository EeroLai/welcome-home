// ===== 畫面 =====
// 角色在面前。背景只取窗戶那一塊，人和家具才像在同一個距離，吊燈也不會跑到她頭上
const near=(w,m,rain=0)=>scenery(rain?'shop-rain':'shop',{crop:[250,160,1100,619]})+doll(w,m,{light:rain?'rain':'room'});
// 店裡的另一邊。直的螢幕和橫的螢幕看的範圍不同
const isWide=()=>globalThis.innerWidth>globalThis.innerHeight;
const hall=(id,tall,wide,who='',side='xMax')=>scenery('shop-wide',{key:id+isWide(),crop:isWide()?wide:tall,soft:!!who,side})+who;
const street=(rain=0)=>scenery(rain?'street-rain':'street');
// 拍立得堆：前期一疊、第 13 次以後一疊。每張寫那天的事，同一句話不要重複。
// over 寫在照片上，under 寫在白邊。第一張是玩家自己拍的，最後一張由劇本的 sl 決定
const PILE=[()=>{const[over,under]=S.card||note();return[posed(),{over,under}]},()=>['door',{over:'貓耳很適合你',under:'你都不笑欸'}],()=>['close',{under:'不加洋蔥，記得了'}],()=>['far',{under:'今天好忙～'}],()=>['tired',{under:'聲音怪怪的不要笑'}]];
const PILE_LATE=[()=>['rain',{over:'記得還傘'}],()=>['behind',{over:'我在這',under:'你擋到我了啦'}],()=>['seat',{over:'老位子被坐走了'}],()=>['sorry',{under:'~小陳~ 對不起啦'}],()=>['late',{under:S.sl,...(/^\d/.test(S.sl)?{sign:0}:{})}]];
// 琉璃線：宵的兩張在下面，琉璃的疊上去
const PILE_RURI=[PILE_LATE[2],PILE_LATE[3],()=>['ruri1',{over:'第一張！',under:left()?'謝謝捧場♡':'不要跟宵說♡'}],()=>['ruri2',{over:'有剪頭髮！！',under:'看得出來吧'}],()=>['ruri3',{under:'生日快樂'}]];
// 沒有人站在前面的背景。重點（杯子、小黑）要在對話框上面，所以圖只放到對話框的上緣，後面墊一張糊的
const above=(id,name,tall,wide)=>`<div class="above">${scenery(name,{key:id+'0',soft:1})}${scenery(name,{key:id+isWide(),crop:isWide()?wide:tall})}</div>`;
const cafe0=()=>above('cafe0','cafe',[60,60,420,640],[0,40,1600,690]),cafe=()=>above('cafe','cafe',[720,170,440,730],[300,330,1300,570]),alley=()=>above('alley','alley',[800,60,460,740],[200,125,1400,610]);
const casual=()=>doll('yuan',S.m,{light:'room',act:'rest'});
const DATE_NOTE={glass:'這次看得很清楚',back:'我回來了',round:'臉沒有圓！'};
// 約會。直的螢幕只看得到中間一條，所以移到窗簾、路燈照到的牆那邊，不然後面只剩一面素牆
const out=(id,name,tall,wide)=>scenery(name,{key:id+isWide(),crop:isWide()?wide:tall,soft:1})+casual();
const VW={cafe0,cafe,date:()=>out('date','cafe',[270,80,380,619],[250,80,1100,619]),alley,date2:()=>out('date2','alley',[810,100,380,619],[250,100,1100,619]),street2:()=>scenery('street',{key:'street2',crop:[0,330,520,300],soft:1})+casual(),front:()=>street()+doll('yuzu',S.m,{light:'room'}),
 dsnap:()=>`<div class="stk one"><div>${card('date',{over:DATE_NOTE[S.dh]||'',under:'第一張不用錢的',seed:120})}</div></div>`,
 wet:()=>street(1),rain:()=>near('yuzu',S.m,1),
 note:()=>`<div class="bg memo" data-keep="note">${pic('shop')}<div><p><s>關於上次</s><s>那天我說的話</s>上次那句話不用回答。<br>不好意思，讓妳為難了。</p></div></div>`,
 // 店裡的筆記本，她們靠這個記得每個客人
 book:()=>`<div class="bg memo" data-keep="book">${pic('shop')}<div><p>靠窗　不加糖<br>三號桌　怕燙<br>兩年的　要聊棒球<br>老位子　蛋包飯<br>冰紅茶　不吃洋蔥<br>新客人　怕生</p></div></div>`,ig:()=>`<div class="ig">${IG[S.ig||'feed']()}</div>`,
 // 每張歪的角度和位置。最後一張寫什麼由劇本決定
 stack:()=>`<div class="stk">${(S.to?PILE_RURI:S.sl?PILE_LATE:PILE).slice(0,S.n||2).map((of,i)=>`<div style="--r:${[-7,5,-3,8,-6][i]}deg;--x:${[4,42,10,46,26][i]}%;--y:${[2,6,30,36,48][i]}%">${card(of()[0],{...of()[1],seed:i*5+(S.to?80:S.sl?40:0)})}</div>`).join('')}</div>`,yuzu:()=>near('yuzu',S.m),hiyo:()=>near('hiyo',S.m),shop0:()=>hall('shop0',[1152,190,448,640],FULL),
 // 她在別桌的時候，你這邊就看不到她，只看得到別桌的客人
 shop1:()=>hall('shop1',[1152,190,448,640],[560,190,1040,585]),
 shop2:()=>hall('shop2',[70,190,448,640],[0,190,1040,585],doll('yuzu','blank',{light:'room',x:isWide()?'57%':'63%'}),'xMin'),
 street:()=>street(),
 door:()=>scenery('door'),
 desk:()=>scenery('office')};
// 手機畫面、拍立得堆要整個看得到，不能被對話框蓋住
const FIT=['ig','stack','dsnap'];
const scene=(tag,h,b='')=>`<${tag} class="screen"${tag=='button'?' data-a="step" aria-label="下一句"':''}><div id="stage" class="${FIT.includes(S.v)?'fit':''}">${VW[S.v]()}</div><div class="panel"><div class="box">${h}</div>${b}</div></${tag}>`;
const box=(h,b)=>scene('div',h,b);
const picks=list=>`<div class="picks" data-n="${list.length}">${list.map(([a,v,t])=>`<button class="opt" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
// 字一個一個出現。只是動畫，隨時可以點下一句
const type=s=>[...s].map((c,i)=>`<i style="--i:${i}">${c}</i>`).join('');
const line=n=>n?`${n[0]?`<b class="who" data-who="${n[0]}"><i>${n[0]}</i></b>`:''}<p class="say ${n[0]?'':'tell'}">${type(shown(n))}</p>`:'';
const full=(h,c='')=>`<div id="full" class="${c}">${h}</div>`;
const hint=()=>({swap:'說出來不是錯。說完以後怎麼做，她一直有在看。',gone:S.nk&&S.nk!='slept'?'那則限動，你有看到。她其實看得到誰看過。':'週三的半夜，她發過一則限動。你那時候睡著了。',hund:'你沒有走，也沒有往前。',ruri:'宵不在的那天，你馬上就找了別人。'})[S.e]||'';
const TOTAL=Object.keys(END).length;
const proof=(who,list)=>list.length?`<div class="evi"><p>你以為${who}喜歡你的證據</p><ul>${list.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'';
// 看過的結局會讓標題頁多東西：走完一次有去店裡的，宵就會出現；「到家跟我說」可以換日常服；「換推了喔」可以換成琉璃；七種都看過，兩個人一起
const found=k=>(P.ends||[]).includes(k),foundEnds=()=>Object.keys(END).filter(found).length;
const onTitle=()=>{
  const all=[Object.keys(END).some(k=>k!='shore'&&found(k))&&'yoi',found('ruri')&&'ruri',foundEnds()==TOTAL&&'both'].filter(Boolean),{who,wear}=P.title||{};
  return{all,who:all.includes(who)?who:all[0]||'',wear:wear=='casual'&&found('grad')?'casual':'maid'};
};
const guests=()=>{
  const{all,who,wear}=onTitle();if(!who)return['',''];
  const yoi=doll(wear=='maid'?'yuzu':'yuan','soft',{watch:1,light:'room'}),ruri=doll('hiyo','fake',{watch:1,light:'room'});
  return[`<div class="duo ${who}">${{yoi,ruri,both:yoi+ruri}[who]}</div>`,`<div class="guests">${found('grad')&&who!='ruri'?'<button data-a="wear">換衣服</button>':''}${all.length>1?'<button data-a="guest">換人</button>':''}</div>`];
};
// 第一次看到這個結局的時候，說標題頁多了什麼
const gift=()=>!S.first?'':foundEnds()==TOTAL?'標題頁，她們兩個可以一起出現了。':S.e=='grad'?'標題頁的宵，可以換衣服了。':S.e=='ruri'?'琉璃也來標題頁了，可以換人。':S.e!='shore'&&Object.keys(END).filter(k=>k!='shore'&&found(k)).length==1?'標題頁好像有人。':'';
// 看過結局的人，標題頁寫看過幾種，一種一顆愛心，點了看清單
const tally=()=>{const n=foundEnds();return n?`<button class="count" data-a="ends"><span>看過 ${n} / ${TOTAL} 種結局</span><span class="tally" aria-hidden="true">${'<i class="on">♥</i>'.repeat(n)}${'<i>♥</i>'.repeat(TOTAL-n)}</span></button>`:`<p class="fine">約 10 分鐘，${TOTAL} 種結局。</p>`};
// 清單：沒看過的不寫名字，只給提示
const endList=()=>full(`<h2>結局</h2><ul class="ends">${Object.entries(END).map(([k,[name,line,tip]])=>found(k)?`<li class="on"><b>${name}</b><span>${line}</span></li>`:`<li><b>？？？</b><span>${tip}</span></li>`).join('')}</ul><button class="go" data-a="again">回到標題</button>`,'out list');
const V={
 start(){if(S.list)return endList();const s=get().S,[who,buttons]=guests();return full(`<div class="hero">${VW.street()}${who}</div>${buttons}<div class="title"><div class="langs">${langButtons()}</div><h1>歡迎回來</h1><p>${ng()?'再過一次。這次，你會看到多一點。':'你是一個普通的上班族。最近比較常去一間女僕店。'}</p><button class="go" data-a="new">下班</button>${s&&!['start','fin'].includes(s.ph)?'<button class="opt" data-a="cont">繼續上次的地方</button>':''}${tally()}<p class="fine credit">語音　<span>VOICEVOX:冥鳴ひまり</span>　<span>VOICEVOX:春日部つむぎ</span></p></div>`,'start')},
 talk(){return scene('button',`${line(S.now)}${S.auto?'':`<span class="more">${S.i<=4?'<i class="touch">點一下繼續</i><i class="mouse">點一下，或按空白鍵</i>':''}</span>`}`).replace('class="screen"','class="screen tap"')},
 choose(){return box(line(S.now),picks(opts().map((o,j)=>['pick',j,o[0]])))},
 where(){return box('<p>要去哪裡？</p>',picks([['to','home','回家'],['to','eat','去吃飯'],['to','cafe','女僕店']]))},
 sched(){const D=[['一','休'],['二','18:00–22:00'],['三','休'],['四','18:00–22:00'],['五','18:00–22:00'],['六','13:00–22:00'],['日','休']];return full(`<h2>回家路上，你打開班表</h2><div class="phone"><b>宵・本週班表</b>${D.map(([d,t],i)=>`<div class="${i==2?'td':''} ${t=='休'?'off':''} ${i==3?'on':''}"><i>${d}</i><span>${t=='休'?'休假':t}</span>${i==2?'<em>今天</em>':''}${i==3?`<button data-a="alarm">設鬧鐘</button>`:''}</div>`).join('')}</div><p class="fine">明天是週四。</p>`,'out')},
 sail(){const[p,h,g]=S.to?[left()?'宵離職了，你好像還好。':'一天沒看到宵，你好像還好。','你又陷進去了','目標：讓<s>宵</s>琉璃也喜歡你']:['一天沒看到她，你突然很失落。','你陷進去了','目標：讓宵也喜歡你'];return full(`<div class="sail slow"><p>${p}</p><h1>${h}</h1><p class="goal">${g}</p><button class="go" data-a="next">明天見</button></div>`,'out')},
 wait(){return box('<p>餐還沒來。她在別桌。</p>',picks(Object.entries(W).map(([k,x])=>['do',k,x.t])))},
 photo(){const n=note(),b=S.flip;return full(`<h2>${b?'她沒有寫出來的':'拍立得'}</h2><button class="film" ${ng()?'data-a="flip"':'data-a="none"'} aria-label="拍立得">${b?`<span class="back"><em class="ink" ${FILTER}>${ink(T(n[2]),4)}</em></span><strong class="edge"></strong>`:card(posed(),{over:n[0],under:n[1]})}</button>${ng()?'<p class="fine">點照片可以翻面。</p>':''}<button class="go" data-a="keep">收進皮夾</button>`,'room shot')},
 home(){return full(`<h2>回到家，晚上 9:20</h2><p>你把拍立得靠在檯燈旁邊。</p><p>她下次上班是明天，18:00。</p><button class="go" data-a="end">設鬧鐘</button>`,'room')},
 fin(){const e=END[S.e],n=foundEnds();return full(`${S.e=='grad'?`<div class="meet">${doll('yuan','calm')}</div>`:''}<div class="sail end"><p>結局</p><h1>${e[0]}</h1><p class="goal">${e[1]}</p>${S.x?`<p class="times"><span>去了</span><b>${S.x} 次</b></p>`:''}${hint()?`<p class="hint">${hint()}</p>`:''}${proof(S.ev2.length?'宵':'她',S.ev)}${proof('琉璃',S.ev2)}<p class="fine">看過 ${n} / ${TOTAL} 種結局。${n<TOTAL?'下次換一種方式對她，結果會不一樣。':'你全部都看過了。'}${P.runs==1&&S.x?'再玩一次，拍立得可以翻面。':''}</p>${gift()?`<p class="gift">${gift()}</p>`:''}<button class="go" data-a="again">回到那天下班</button><p class="fine">如果故事讓你想到自己或身邊的人，找信任的人或醫師聊聊，是很好的開始。</p></div>`,S.e=='grad'?'fin grad':'fin room')}};
