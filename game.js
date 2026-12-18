"use strict";
const VERSION="0.2.0", KEY="ghost-seven-days-v1";
const app=document.getElementById("app"), modal=document.getElementById("modal"), mb=document.getElementById("modal-body");
const labels={i:"親密度",l:"言語理解",m:"記憶回復",a:"自我形成",e:"存在安定"};
const times=["朝","昼","夜"];
// 任意の画像を追加したらパスを指定する。空欄のときは仮の色彩背景で表示。
const ASSETS={backgrounds:{},portraits:{}};
const clamp=x=>Math.max(0,Math.min(100,x));
const fresh=()=>({version:1,run:null,archive:{runs:0,names:[],memories:[],endings:[],unlocked:1}});
let save=fresh(),view="title",storageOK=true;
try{const item=localStorage.getItem(KEY);if(item){const obj=JSON.parse(item);if(valid(obj))save=obj;}}catch(e){storageOK=false;}
function valid(obj){
 if(!obj||obj.version!==1||!obj.archive||!Array.isArray(obj.archive.names)||!Array.isArray(obj.archive.memories)||!Array.isArray(obj.archive.endings)||!Number.isInteger(obj.archive.runs)||obj.archive.runs<0||![1,2].includes(obj.archive.unlocked))return false;
 if(obj.run===null)return true;const r=obj.run;
 return r&&(r.page===undefined||(Number.isInteger(r.page)&&r.page>=0))&&(r.phase!=="day1done"||r.turn===2)&&Number.isInteger(r.turn)&&r.turn>=0&&r.turn<=20&&["prologue","story","reaction","name","nameReply","after","day1done","ending","epilogue","complete"].includes(r.phase)&&r.stats&&["i","l","m","a","e","d","p","r"].every(k=>Number.isFinite(r.stats[k])&&r.stats[k]>=0&&r.stats[k]<=100)&&typeof r.name==="string"&&r.name.length<=24&&Array.isArray(r.log)&&Array.isArray(r.memories)&&r.projects&&typeof r.projects==="object"&&Array.isArray(r.history)&&r.traits&&["珈琲","紅茶"].includes(r.traits.drink)&&["青","橙"].includes(r.traits.color)&&typeof r.reaction==="string"&&typeof r.final==="string"&&typeof r.ending==="string"&&(["ending","epilogue","complete"].includes(r.phase)?DATA.endings.some(e=>e.id===r.ending):true);
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));storageOK=true;}catch(e){storageOK=false;}}
function unique(a,v){if(!a.includes(v))a.push(v);}
const esc=x=>String(x??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const P=lines=>'<div class="paragraphs">'+lines.map(x=>'<p>'+esc(fill(x))+'</p>').join("")+'</div>';
const ghostName=()=>save.run?.name||"幽霊さん";
function fill(s){const r=save.run;return String(s).replaceAll("%NAME%",ghostName()).replaceAll("%COLOR%",r?.traits.color||"青").replaceAll("%DRINK%",r?.traits.drink||"紅茶");}
function newRun(){
 save.archive.runs++;
 save.run={turn:0,phase:"prologue",page:0,flags:[],name:"",stats:{i:0,l:0,m:0,a:0,e:30,d:0,p:0,r:0},traits:{color:Math.random()<.5?"青":"橙",drink:Math.random()<.5?"珈琲":"紅茶"},memories:[],projects:{},history:[],log:[],reaction:"",final:"",ending:""};
 view="game";persist();render();
}
function title(){
 view="title";
 const active=save.run&&save.run.phase!=="complete";
 app.innerHTML='<section class="title-screen"><div class="title-copy"><div class="eyebrow">神狩荘</div><h1>幽霊さんの<br>七日間</h1><p class="tagline">誰かのための僕じゃなくて、<br>ただの僕を覚えていてほしかった</p><div class="title-buttons">'+(active?'<button class="primary" data-act="resume">つづきから</button>':'')+'<button class="'+(active?'':'primary')+'" data-act="new">'+(save.archive.runs?'はじめから ／ もう一度':'はじめる')+'</button><button data-act="collection">記憶の欠片・結末</button><button class="plain" data-act="help">遊び方・設定</button></div><p class="small title-note">第一章　忘れられた人'+(save.archive.unlocked===2?'　／　第二章 解放済み':'')+'</p></div><div class="title-art" aria-hidden="true"><div class="orb">'+lights(7)+'</div></div></section>'+footer();
}
function footer(){return '<div class="version">幽霊さんの七日間 ・ prototype v'+VERSION+(storageOK?' ・ 自動保存':' ・ 自動保存不可（設定から書き出し）')+'</div>';}
function lights(n){return '<div class="lights" aria-label="残り'+n+'つの光">'+Array.from({length:7},(_,i)=>'<span class="light '+(i>=n?'off':'')+'"></span>').join("")+'</div>';}
function render(){
 if(view==="title"||!save.run){title();return;}
 const r=save.run, day=Math.floor(r.turn/3)+1,t=r.turn%3, scene=DATA.scenes[r.turn], isEnd=["ending","epilogue","complete"].includes(r.phase), left=isEnd?0:7-day+1-(lightGone(r,scene)?1:0), loc=r.phase==="prologue"?"外廊下":scene.location;
 const bg=ASSETS.backgrounds[loc+"_"+times[t]]||ASSETS.backgrounds[loc], portrait=ASSETS.portraits[portraitMood(r)];
 app.innerHTML='<header class="topbar"><div class="brand">幽霊さんの七日間</div><nav class="top-actions"><button data-act="log">履歴</button><button data-act="collection">記憶帳</button><button data-act="help">メニュー</button></nav></header><div class="layout"><main class="main"><section class="scene" data-time="'+t+'" data-location="'+esc(loc)+'">'+(bg?'<img class="scene-bg" src="'+esc(bg)+'" alt="">':'')+(!isEnd&&portrait?'<img class="portrait" src="'+esc(portrait)+'" alt="'+esc(ghostName())+'">':'')+'<div class="scene-top"><span class="eyebrow">第一章　忘れられた人</span><span>'+ (isEnd?'終幕':day+'日目 ・ '+times[t])+'</span></div><div class="scene-title"><span>'+esc(loc)+'</span><strong>'+esc(isEnd?"さよならの、その先":r.phase==="prologue"?"雨の日":DATA.days[day-1])+'</strong></div><div class="scene-bottom"><span>'+esc(isEnd?"残された光":ghostName())+'</span>'+lights(Math.max(0,left))+'</div></section><section class="story" id="story">'+storyHTML(r,scene)+'</section></main>'+rail(r,day)+'</div>'+footer();
}
function portraitMood(r){if(r.phase==="ending")return "sad";if(r.stats.r>35)return "anxious";if(r.stats.i>55)return "smile";return "neutral";}
function rail(r,day){
 return '<aside class="rail"><section class="panel"><h2>'+esc(ghostName())+'の成長</h2><div class="meters">'+Object.entries(labels).map(([k,v])=>'<div class="meter"><div class="meter-line"><span>'+v+'</span><span>'+r.stats[k]+'</span></div><div class="bar" role="meter" aria-label="'+v+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+r.stats[k]+'"><span style="width:'+r.stats[k]+'%"></span></div></div>').join("")+'</div></section><section class="panel"><h2>七日間</h2><div class="days">'+Array.from({length:7},(_,i)=>'<div class="day '+(i+1===day?'current':i+1<day?'past':'')+'">'+(i+1)+'</div>').join("")+'</div><p class="small" style="margin-top:9px">行動 '+r.history.length+' / 21</p><p class="small">記憶の欠片 '+r.memories.length+' / 7</p></section><section class="panel"><h2>一緒に過ごしたこと</h2><ul class="event-list">'+(Object.keys(r.projects).length?Object.entries(r.projects).map(([k,v])=>'<li>'+esc(DATA.projects[k]?.title||"")+'<br><span class="small">'+(v.count>0?'続き '+v.count+'回':'はじまり')+'</span></li>').join(""):'<li>まだ、何もない。</li>')+'</ul></section></aside>';
}
function continueBtn(label="つづける"){return '<div class="actions"><button class="primary" data-act="next">'+label+'　›</button></div>';}
function getChoices(r,scene){
 let choices=scene.choices.map((c,i)=>({...c,key:String(i)}));
 if(!scene.last){
  for(const [k,v] of Object.entries(r.projects)){
   const p=DATA.projects[k];if(!p||v.lastDay>=Math.floor(r.turn/3)+1||r.turn<4)continue;
   let day=Math.floor(r.turn/3)+1;
   let reply=k==="flower"?(day>=7?p.reply[2]:day===6?p.reply[1]:p.reply[0]):p.reply[Math.min(v.count,p.reply.length-1)];
   choices.push({key:"p:"+k,label:p.action,effect:p.effect,reply,project:k,extra:true});
  }
  if(r.stats.l>=40&&r.turn>=7&&r.turn<20)choices.push({key:"ask",label:"彼自身の気持ちを聞く",effect:{a:8,l:4,i:4},reply:"すぐに答えるのではなく、少し考えてから、自分の気持ちを伝えようとした。",extra:true});
  if(r.stats.i>=35&&r.turn>=7&&r.turn<20)choices.push({key:"decide",label:"こちらで用意してあげる",effect:{i:9,d:12,e:3},reply:"こちらの用意したものを受け入れ、少し嬉しそうな顔をする。何を選びたいかは尋ねなかった。",extra:true});
 }
 return choices;
}
// 長い原稿を文章のまとまりで区切る。原文は一文字も切り捨てない。
function afterLines(r,scene){
 if(!scene.closing)return scene.after||[];
 const first=[...scene.after];
 // 受領済みの言語差分を、仮の判定値で出し分ける。
 if(r.stats.l>=12)first.push(...scene.languageDiff);
 return first.concat(scene.closing);
}
function pageText(r,scene){
 if(r.turn>2)return null;
 if(r.phase==="prologue")return DATA.prologue;
 if(r.phase==="story")return scene.body;
 if(r.phase==="reaction")return r.reaction.split("\n");
 if(r.phase==="after")return afterLines(r,scene);
 return null;
}
function paginate(lines){
 const pages=[];let page=[],count=0;
 for(const line of lines){
  if(page.length&&(count+line.length>170||page.length>=5||line==="音もなく、その光が消えた。")){pages.push(page);page=[];count=0;}
  page.push(line);count+=line.length;
 }
 if(page.length)pages.push(page);
 return pages.length?pages:[[]];
}
function currentPage(r,scene){
 const lines=pageText(r,scene);if(!lines)return null;
 const pages=paginate(lines),index=Math.min(r.page||0,pages.length-1);
 return {pages,index,lines:pages[index],last:index===pages.length-1};
}
function lightGone(r,scene){
 if(r.phase==="day1done")return true;
 if(r.phase!=="after"||r.turn%3!==2)return false;
 if(r.turn!==2)return true;
 const p=currentPage(r,scene);
 return p.pages.slice(0,p.index+1).flat().includes("音もなく、その光が消えた。");
}
function day1Choices(r,scene){
 return '<div class="choices" aria-label="行動選択">'+getChoices(r,scene).map(c=>'<button data-act="choose" data-value="'+esc(c.key)+'">'+esc(c.label)+'</button>').join("")+'</div>';
}
function fullScenarioHTML(r,scene,p){
 let title=r.phase==="prologue"?"PROLOGUE｜雨の日の来訪者":r.phase==="story"?times[r.turn]+"　"+scene.title:r.phase==="reaction"?r.history.at(-1)?.label||ghostName():r.turn===2?"一日目・終幕　消えた光":times[r.turn]+"　"+scene.title;
 let action;
 if(!p.last)action=continueBtn("つづける");
 else if(r.phase==="story")action=day1Choices(r,scene);
 else if(r.phase==="prologue")action=continueBtn("一日目へ");
 else if(r.phase==="reaction")action=continueBtn("つづける");
 else action=continueBtn(r.turn===2?"一日目を終える":r.turn===0?"昼へ":"夜へ");
 return '<div class="speaker">'+esc(title)+'</div><div class="novel-page" aria-live="polite">'+P(p.lines)+'</div><div class="page-controls"><span class="small page-count">'+(p.index+1)+' / '+p.pages.length+'</span>'+(p.index>0?'<button class="plain page-prev" data-act="prev-page">‹ 前の文章</button>':'')+'</div>'+action;
}
function storyHTML(r,scene){
 const page=currentPage(r,scene);
 if(page)return fullScenarioHTML(r,scene,page);
 switch(r.phase){
 case "prologue":return '<div class="speaker">プロローグ</div>'+P(DATA.prologue)+(save.archive.runs>1?P(["青年はしばらくこちらを見つめた。初めて会うはずなのに、どこか懐かしむような目だった。"]):"")+continueBtn("一日目へ");
 case "story":{
  const mem=scene.memory?DATA.memories.find(x=>x.id===scene.memory):null;
  return '<div class="speaker">'+esc(scene.title)+'</div>'+P(scene.body)+(mem?'<p class="notice">記憶の欠片 '+mem.id+'「'+esc(mem.title)+'」を見つけた。</p>':'')+'<div class="choices" aria-label="行動選択">'+getChoices(r,scene).map(c=>'<button data-act="choose" data-value="'+esc(c.key)+'">'+esc(c.label)+(c.extra?'<span class="choice-note">＋</span>':'')+'</button>').join("")+'</div>';
 }
 case "reaction":return '<div class="speaker">'+esc(ghostName())+'</div>'+P(r.reaction.split("\n"))+continueBtn(scene.naming?"名前のこと":scene.last?"最後の光":scene.after?"夜の終わり":"次の時間へ");
 case "name":return '<div class="speaker">名前を贈る</div>'+P(["本にも花にも名前がある。自分にはどんな名前があるのだろう。青年は答えを待つようにこちらを見ている。"])+(save.archive.names.length?P(["ふと、以前にも何かで呼ばれたような気がして、青年は首を傾げた。"]):"")+'<form id="name-form"><label for="name" class="small">贈りたい名前（12文字まで）</label><input class="name-input" id="name" maxlength="12" autocomplete="off" placeholder="名前を入力"><div id="name-error" class="error" aria-live="polite"></div><div class="choices"><button class="primary" type="submit">名前を贈る</button><button type="button" data-act="hold-name">いつか自分で決められるように、今は待つ</button></div></form>';
 case "nameReply":return '<div class="speaker">'+esc(ghostName())+'</div>'+P(r.reaction.split("\n"))+continueBtn("夜の終わり");
 case "after":{
 let after=[...scene.after];
 return '<div class="speaker">夜の終わり</div>'+P(after)+continueBtn("翌朝へ");}
 case "day1done":return '<div class="end-label">DAY 01 ― END</div><h2 class="end-title">雨の日の来訪者</h2><p>残された光　6 / 7</p><p class="small" style="margin-top:18px">NEXT DAY</p><h2>君をなんと呼ぼう</h2><div class="notice">今回の原稿収録は一日目までです。二日目以降はv0.1.0の仮シナリオです。</div><div class="choices"><button class="primary" data-act="next">二日目へ（仮シナリオ）</button><button data-act="title">タイトルへ戻る</button></div>';
 case "ending":{
 const e=DATA.endings.find(x=>x.id===r.ending);
 return '<div class="end-label">END 1-'+e.id+'</div><h2 class="end-title">'+esc(e.title)+'</h2>'+P(e.body)+continueBtn("翌朝");}
 case "epilogue":return '<div class="speaker">エピローグ</div>'+P(DATA.epilogue)+continueBtn("第一章を終える");
 case "complete":return '<div class="speaker">第一章　完</div><h2 class="end-title">忘れられた人</h2>'+P(["七日間が終わった。思い出した記憶は、すべてだったのだろうか。","次の雨の日、あの廊下に、もう一度誰かが立つかもしれない。"])+ '<div class="notice">第二章「名前のない想いたち」が解放されました。試作版では第一章の再プレイをお楽しみください。</div><div class="choices"><button class="primary" data-act="replay">もう一度、七日間を過ごす</button><button data-act="collection">記憶帳・結末を見る</button><button data-act="title">タイトルへ</button></div>';
 }
}
function apply(effect){let st=save.run.stats;for(const [k,v] of Object.entries(effect))st[k]=clamp(st[k]+v);}
function enterStory(){
 const r=save.run,s=DATA.scenes[r.turn];r.phase="story";r.page=0;
 // 共通シナリオで覚える語彙は最低限保証する。育成による上乗せは自由。
 const min=[0,5,12,18,22,27,30,32,35,38,40,42,44,46,48,50,52,54,56,58,60][r.turn];
 if(r.turn>=3)r.stats.l=Math.max(r.stats.l,min);
 if(s.memory&&!r.memories.includes(s.memory)){r.memories.push(s.memory);unique(save.archive.memories,s.memory);apply({m:5});}
 r.log.push({turn:r.turn,title:s.title,body:s.body.join("\n")});
}
function choose(key){
 const r=save.run;if(r.phase!=="story")return;const scene=DATA.scenes[r.turn],c=getChoices(r,scene).find(x=>x.key===key);if(!c||currentPage(r,scene)?.last===false)return;
 apply(c.effect);r.history.push({turn:r.turn,label:c.label,key});const day=Math.floor(r.turn/3)+1;
 if(c.start&&!r.projects[c.start])r.projects[c.start]={count:0,lastDay:day};
 if(c.project){r.projects[c.project].count++;r.projects[c.project].lastDay=day;}
 if(c.final)r.final=c.final;if(c.flag){r.flags??=[];unique(r.flags,c.flag);}
 let reply=fill(c.reply);
 // 自発的な反応は言語理解・関係・自我によって変化する。
 if(!scene.last&&r.turn>=3&&r.stats.l>=68&&r.stats.a>=55&&r.turn%3===1)reply+="\n「……僕、は……そう、思う」 自分の言葉を探して、小さく付け加えた。";
 else if(!scene.last&&r.turn>=3&&r.stats.l>=38&&r.stats.i>=25&&r.turn%3===0)reply+="\n「……うん」 以前よりはっきりとした声が聞こえた。";
 if(r.turn===16&&r.projects.flower)reply+="\n中庭の蕾は、今朝になって花を開いた。";
 r.reaction=reply;r.phase="reaction";r.page=0;r.log.push({turn:r.turn,title:c.label,body:reply});commit();
}
function nameGhost(name){
 const r=save.run;if(r.phase!=="name")return;
 if(name){r.name=name;unique(save.archive.names,name);apply({i:6,a:5,l:4});r.reaction="「……"+name+"」\n贈られた音を何度か繰り返す。やがて自分の胸に手を当て、小さく頷いた。";}
 else{apply({a:8,i:3});r.reaction="青年は少し首を傾げたあと、頷いた。今すぐ決めなくてもいい。それだけは伝わったようだった。";}
 r.log.push({turn:r.turn,title:name?"名前を贈った":"名前を待つ",body:r.reaction});r.phase="nameReply";commit();
}
function getEnding(r){
 const s=r.stats;
 if(r.final==="stay"&&(s.d>=18||s.i>=45))return "D";
 if(r.final==="past"&&s.m>=45)return "A";
 if(r.final==="release"&&(s.a>=30||s.e>=35))return "B";
 if(r.final==="present"&&s.a>=40&&s.i>=25)return "C";
 if(s.p>=40&&s.m>=60)return "A";
 if(s.d>=45)return "D";
 if(r.final!=="silent"&&s.a>=70&&s.i>=45)return "C";
 return "E";
}
function next(){
 const r=save.run;if(!r)return;const s=DATA.scenes[r.turn];
 const page=currentPage(r,s);
 if(page&&!page.last){r.page=page.index+1;commit();return;}
 r.page=0;
 switch(r.phase){
 case "prologue":enterStory();break;
 case "reaction":
  if(s.naming){r.phase="name";break;}
  if(s.last){r.ending=getEnding(r);unique(save.archive.endings,r.ending);save.archive.unlocked=2;r.phase="ending";break;}
  if(s.after){r.phase="after";r.log.push({turn:r.turn,title:"夜の終わり",body:afterLines(r,s).join("\n")});break;}
  r.turn++;enterStory();break;
 case "nameReply":r.phase="after";r.log.push({turn:r.turn,title:"夜の終わり",body:afterLines(r,s).join("\n")});break;
 case "after":if(r.turn===2){r.phase="day1done";break;}r.turn++;enterStory();break;
 case "day1done":r.turn++;enterStory();break;
 case "ending":r.phase="epilogue";break;
 case "epilogue":r.phase="complete";break;
 }commit();
}
function commit(){persist();render();requestAnimationFrame(()=>{const box=document.getElementById("story");if(box&&window.innerWidth<=720)box.scrollIntoView({block:"start",behavior:"instant"});});}
function showModal(title,html){document.getElementById("modal-title").textContent=title;mb.innerHTML=html;if(!modal.open)modal.showModal();}
function collection(){
 const a=save.archive;
 showModal("記憶帳",'<h3>記憶の欠片　'+a.memories.length+' / 7</h3>'+DATA.memories.map(m=>'<div class="memory-card"><h3>'+m.id+'　'+(a.memories.includes(m.id)?esc(m.title):"未回収")+'</h3>'+(a.memories.includes(m.id)?P(m.body):'<p class="muted">まだ知らない記憶</p>')+'</div>').join("")+'<h3 style="margin-top:20px">第一章の結末　'+a.endings.length+' / 5</h3>'+DATA.endings.map(e=>'<div class="memory-card"><h3>END 1-'+e.id+'　'+(a.endings.includes(e.id)?esc(e.title):"未到達")+'</h3></div>').join("")+'<h3 style="margin-top:20px">章</h3><p>第一章　忘れられた人</p><p class="muted">第二章　'+(a.unlocked===2?'解放済み（未実装）':'未解放')+'</p><p class="small">周回 '+a.runs+'回　／　贈った名前 '+(a.names.length?esc(a.names.join("、")):"なし")+'</p>');
}
function help(){
 showModal("メニュー",'<p>朝・昼・夜に一度ずつ行動を選び、幽霊さんと七日間を過ごします。名前を贈るイベントは行動回数に含まれません。＋の選択肢は交流や成長によって増えたものです。選択によって成長と結末が変化します。</p><p class="small" style="margin-top:12px">進行はこのブラウザに自動保存されます。別端末へ移すときは保存データを書き出してください。</p><div class="modal-buttons"><button data-act="export">保存データを書き出す</button><button data-act="import">保存データを読み込む</button><input id="import-file" class="hidden" type="file" accept=".json,application/json">'+(view==="game"?'<button data-act="title">タイトルへ戻る</button>':'')+'<button data-act="reset">全データを初期化</button></div><p class="small" style="margin-top:14px">第一章・一日目全文収録版 / v'+VERSION+'</p>');
}
function log(){const r=save.run;showModal("これまでの会話",(r.log.length?r.log.slice().reverse().map(e=>'<div class="log-line"><span class="small">'+(Math.floor(e.turn/3)+1)+'日目 '+times[e.turn%3]+' ・ '+esc(e.title)+'</span><p>'+esc(e.body)+'</p></div>').join(""):'<p>まだ記録はありません。</p>'));}
function exportSave(){const b=new Blob([JSON.stringify(save,null,2)],{type:"application/json"}),url=URL.createObjectURL(b),a=document.createElement("a");a.href=url;a.download="ghost-seven-days-save.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-act]");if(!b)return;
 const a=b.dataset.act;
 switch(a){
 case "new":if(save.run&&save.run.phase!=="complete"&&!confirm("現在の七日間を中断して最初から始めますか？ 回収済みの記憶と結末は残ります。"))return;newRun();break;
 case "replay":newRun();break;
 case "resume":view="game";render();break;
 case "next":next();break;
 case "prev-page":{const r=save.run;if(r&&r.page>0){r.page--;commit();}break;}
 case "choose":choose(b.dataset.value);break;
 case "hold-name":nameGhost("");break;
 case "title":if(modal.open)modal.close();title();break;
 case "collection":collection();break;
 case "help":help();break;
 case "log":log();break;
 case "export":exportSave();break;
 case "import":document.getElementById("import-file")?.click();break;
 case "reset":if(confirm("全周回・記憶・結末・現在の進行を削除しますか？ 元に戻せません。")){save=fresh();persist();modal.close();title();}break;
 }
});
document.addEventListener("submit",e=>{if(e.target.id!=="name-form")return;e.preventDefault();const name=document.getElementById("name").value.trim();if(!name||Array.from(name).length>12){document.getElementById("name-error").textContent="1〜12文字で入力してください。";return;}nameGhost(name);});
document.addEventListener("change",async e=>{if(e.target.id!=="import-file"||!e.target.files[0])return;try{const f=e.target.files[0];if(f.size>2e6)throw Error();const imported=JSON.parse(await f.text());if(!valid(imported))throw Error();if(!confirm("現在の保存データを読み込んだデータで上書きしますか？"))return;save=imported;persist();modal.close();title();}catch(_){alert("対応する保存データではありません。");}finally{e.target.value="";}});
document.getElementById("close-modal").addEventListener("click",()=>modal.close());
title();
