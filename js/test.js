// ===== 測試用的面板 =====
// 網址後面加 ?test 才會載入。紀錄存在另一格（engine.js 的 KEY），不會動到真的進度。
{
const jump=(k,v,more={})=>()=>{S={...fresh(),v,m:'calm',n:5,...more};play(k)};
const title=ends=>()=>{P={...P,ends,runs:ends.length};S=fresh()};
const GROUPS=[
 ['標題頁',[['沒玩過',()=>{P={lang:P.lang,vol:P.vol,runs:0};seen.clear();try{localStorage.removeItem(READ);localStorage.removeItem(KEY)}catch{}S=fresh()}],['只看過直接回家',title(['shore'])],['走完第一輪（宵出現）',title(['gone'])],['到家跟我說（換衣服）',title(['gone','grad'])],['換推了喔（琉璃）',title(['gone','grad','ruri'])],['全部看過（兩個人）',title(Object.keys(END))]]],
 ['直接看結局',Object.entries(END).map(([k,e])=>[e[0],()=>{S={...fresh(),ph:'fin',e:k,x:k=='shore'?0:16,to:k=='ruri'?'ruri':'',ev:k=='shore'?[]:['她記得我的位子','她記得我都點什麼'],ev2:k=='ruri'?['她記得我的位子']:[]};S.first=!(P.ends||[]).includes(k);P.ends=[...new Set([...(P.ends||[]),k])];P.runs++}])],
 ['跳到這一段',[['第 1 次去',jump('work','desk')],['等餐、畫蛋包飯',jump('order','yuzu')],['拍拍立得',jump('cheki','yuzu')],['半夜的限動',jump('night','ig',{ig:'chat'})],['第 8 次，下雨',jump('v8','street')],['第 10 次以後',jump('mid','shop0')],
  ['她問你為什麼來',jump('v15','street')],['告白以後',jump('conf','yuzu',{love:1})],['她說要離職',jump('eGrad','yuzu')],['約會',jump('date2','date')],['買琉璃的拍立得',jump('rCheki','hiyo',{to:'ruri'})]]],
];
const style=document.createElement('style');
style.textContent=`#test{position:fixed;z-index:60;right:0;top:30%;font:700 14px/1.4 var(--sans,sans-serif);color:#fff}
#test>button{padding:12px 9px;border-radius:10px 0 0 10px;background:#b8336a;color:#fff;writing-mode:vertical-rl;letter-spacing:.2em}
#test>div{position:fixed;left:8px;right:8px;bottom:8px;max-width:440px;max-height:72vh;overflow:auto;padding:14px;border-radius:12px;background:#1c141df7;box-shadow:0 0 0 1px #b8336a,0 10px 40px #000}
#test>div[hidden]{display:none}#test h3{margin:12px 0 6px;font-size:13px;color:#f7b6cb}#test h3:first-child{margin-top:0}#test p{margin:12px 0 0;font-size:12px;font-weight:500;color:#cbb8c6}
#test div button{margin:0 6px 6px 0;min-height:40px;padding:0 12px;border-radius:8px;background:#3a2a3d;color:#fff;font:inherit}`;
const box=document.createElement('div'),panel=document.createElement('div'),tab=document.createElement('button');
box.id='test';tab.textContent='測試';panel.hidden=true;tab.onclick=()=>{panel.hidden=!panel.hidden};
for(const[name,list]of GROUPS){
 panel.append(Object.assign(document.createElement('h3'),{textContent:name}));
 for(const[label,run]of list)panel.append(Object.assign(document.createElement('button'),{textContent:label,onclick(){P.skip=0;run();last='';save();draw();panel.hidden=true;this.blur()}}));
}
panel.append(Object.assign(document.createElement('p'),{textContent:'這裡的紀錄是分開存的，不會動到真的進度。拿掉網址的 ?test 就回到平常的遊戲。'}));
box.append(tab,panel);document.head.append(style);document.body.append(box);
}
