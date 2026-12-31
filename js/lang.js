// ===== 語言 =====
// 劇本一律用中文寫，中文也是程式認句子的依據（音效、手勢、看過的紀錄）。其他語言只在最後要放到畫面上的時候才換。
// 日文：她們講的話在 tools/voice-lines.txt（跟配音同一句），其他的在 js/ja.js。英文都在 js/en.js
// 要加新的語言：多寫一個像 en.js 的檔案，再加進 LANGS、BOOKS、SAYS、timeIn
const LANGS={zh:'中文',ja:'日本語',en:'English'};
let LANG='zh';
const BOOKS={ja:JA,en:EN},SAYS={ja:n=>voiceOf(n[0],n[1],S.m)?.[2],en:n=>/^(宵|琉璃)$/.test(n[0])&&EN_SAY[n[1]]};
// 照玩家瀏覽器設定的順序，先遇到哪一種有做的語言就用哪一種，都沒有就英文
const browserLang=()=>{for(const l of navigator.languages||[navigator.language||'']){const k=l.slice(0,2).toLowerCase();if(LANGS[k])return k}return'en'};
const HOURS={早上:'朝',上午:'午前',中午:'昼',下午:'午後',晚上:'夜',凌晨:'深夜'};
const timeIn={ja:(h,t)=>`${HOURS[h]} ${t}`,en:(h,t)=>`${t} ${/早上|上午|凌晨/.test(h)?'AM':'PM'}`};
// 沒翻到的句子，simulate.js 會檢查
const UNTOLD=new Set();
// 數字不一樣、其他都一樣的句子，在 ja.js、en.js 裡數字寫成 #
const T=text=>{
 if(LANG=='zh'||/^VOICEVOX:/.test(text)||!/[㄀-ㄯ一-鿿]/.test(text))return text;
 const book=BOOKS[LANG],raw=text.trim(),put=t=>text.replace(raw,()=>t);if(Object.hasOwn(book,raw))return put(book[raw]);
 const time=/^(..) (\d+:\d\d)$/.exec(raw);if(time&&HOURS[time[1]])return put(timeIn[LANG](time[1],time[2]));
 const nums=[],key=raw.replace(/\d[\d,]*/g,n=>(nums.push(n),'#'));if(Object.hasOwn(book,key))return put(book[key].replace(/#/g,()=>nums.shift()));
 UNTOLD.add(LANG+'：'+raw);return text};
// 對話框裡的一句。她們講的話，日文跟配音是同一句
const shown=n=>SAYS[LANG]?.(n)||T(n[1]);
// 整個畫面一次換。一個字一個字出現的（type、ink）已經換好了，不要再換
const toLang=html=>LANG=='zh'?html:html.replace(/<i style="--i:[^>]*>[^<]*|(aria-label=")([^"]+)|>([^<>]+)(?=<)/g,(all,attr,label,text)=>attr?attr+T(label):text?'>'+T(text):all);
const langButtons=()=>Object.entries(LANGS).map(([k,t])=>`<button data-lang="${k}" lang="${k=='zh'?'zh-Hant':k}" aria-pressed="${k==LANG}">${t}</button>`).join('');
// 不會重畫的地方：網頁標題、右上角。其他語言的字型要用到才載
const FONTS={en:'https://fonts.googleapis.com/css2?family=Noto+Sans:wght@500;700;900&family=Noto+Serif:wght@900&family=Patrick+Hand&display=swap',ja:'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;900&family=Noto+Serif+JP:wght@900&family=Yomogi&display=swap'};
const dress=()=>{
 if(!document.documentElement)return;
 document.documentElement.lang=LANG=='zh'?'zh-Hant':LANG;document.title=T('歡迎回來');
 if(FONTS[LANG]&&!document.getElementById('font-'+LANG))document.head.append(Object.assign(document.createElement('link'),{id:'font-'+LANG,rel:'stylesheet',href:FONTS[LANG]}));
 for(const e of document.querySelectorAll('[data-t]'))e.textContent=T(e.dataset.t);
 for(const e of document.querySelectorAll('[data-tip]')){e.title=T(e.dataset.tip);e.setAttribute('aria-label',T(e.dataset.tip))}
 document.getElementById('langs').innerHTML=langButtons();
};
