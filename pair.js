'use strict';
(() => {
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const c=JSON.parse($('#case').textContent),key='nihonshi-pair-1/'+location.pathname;
 const fresh=()=>({mode:'two',start:null});
 let state=fresh(), last='',canStore=true;
 try{const old=JSON.parse(sessionStorage.getItem(key));if(old&&['two','one','print'].includes(old.mode)&&(old.start===null||Number.isFinite(old.start)))state=old;}catch{canStore=false}
 function store(){
   try{sessionStorage.setItem(key,JSON.stringify(state))}catch{canStore=false}
   last=''; update();
 }
 const isPaper=()=>state.mode==='print';
 function update(){
   const t=Date.now(),begun=state.start!==null,passed=begun?Math.max(0,Math.floor((t-state.start)/1000)):0;
   const rem=Math.max(0,720-passed), index=!begun?-1:[120,300,480,600,720,Infinity].findIndex(x=>passed<x);
   const paper=isPaper(),one=state.mode==='one',half=(index===1&&passed>=210)||(index===2&&passed>=390),signature=index+'-'+state.mode+'-'+(one&&half);
   const turn=index===1?(half?1:0):(half?0:1);
   const clock=[Math.floor(rem/60),rem%60].map(n=>String(n).padStart(2,'0')).join(':');
   if($('#time').textContent!==clock)$('#time').textContent=clock;
   if(last===signature)return;
   last=signature;
   const ready=index===-1,done=index===5,exiting=index===4;
   const roles=all('#roles section'),names=c.pair.slice(),lines=c.watch.slice();
   let title,lead,cue;
   const mode=paper?'紙で観察':one?'ペアで１台':'１人１台';
   $('#overline').textContent=c.place+'　／　'+(ready?c.eyebrow:mode);
   $('#caption').textContent=done?'活動終了':ready?(paper?'ペア観察の時間':'入退室を含む活動時間'):(exiting&&!paper?'退出完了まで':'活動終了まで');
   document.body.dataset.phase=String(index);
   all('.strip li').forEach((el,i)=>{
     el.classList.toggle('past',index>i);if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
     el.lastChild.textContent=(paper?['準備','報告','交替','再確認','整理']:['入室','報告','交替','再確認','退出'])[i];
   });
   switch(index){
     case -1:
       title='隣の人とＡ・Ｂを決めよう';
       lead=c.pre+'　'+(one?'操作はＡから。Ｂは画面を見ず、予想しよう。':paper?'担当の図だけ見えるように、紙で隠そう。':'相手の画面を見ず、声や指さしで伝えよう。');
       cue=c.say;break;
     case 0:
       title=paper?'３頁を開き、目印をそろえよう':'入室して、同じ場面を開こう';
       lead=paper?c.ref:one?c.begin.replace('二人とも','Ａが'):c.begin;
       for(let i=0;i<2;i++)lines[i]=paper?c.fig[i]+'を担当。相手の図は交替まで隠す。':'まだ位置を替えず、'+c.fig[i]+'の目印を予想。';
       cue=paper?'指で目印をたどる。先に相手の図を見ない。':'２分で入れなければ３頁へ。Ａは'+c.fig[0]+'、Ｂは'+c.fig[1]+'。';break;
     case 1:
       title='「私の位置からは、ここまで見える」';
       lead=(one?'Ａ、Ｂの順に約90秒ずつ。待つ人は画面を見ずに聞く。':paper?'自分の図を見て、Ａから順に相手に説明しよう。':'見えない所も一つ伝える。入れない人は３頁の図へ。');
       for(let i=0;i<2;i++){names[i]+='　'+c.fig[i];lines[i]=(paper?'':c.pick[i])+' '+c.watch[i]}
       cue=c.say;break;
     case 2:
       title='相手の言葉を繰り返して、位置を替えよう';
       lead='「そちらからは＿＿が見えたんだね。私がそこに移ると、きっと＿＿」';
       for(let i=0;i<2;i++){names[i]=c.pair[1-i];lines[i]=(paper?c.fig[1-i]+'に交替。':c.swap[i])+' '+c.watch[1-i]}
       cue=(one?'今度はＢから約90秒ずつ。':'')+'相手の説明と合う所、まだ確かめられない所を伝えよう。';break;
     case 3:
       title='もう一度、相手に見方を案内しよう';
       lead=paper?'図の中の「'+c.key+'」を指でたどり、見落とした所を伝えよう。':c.again;
       lead='目印と向きを案内し、相手が確認して交替。'+lead;
       cue=c.challenge;break;
     case 4:
       title=paper?'図を伏せ、二人で確かめよう':'観察を止め、各自で退出しよう';
       lead=paper?'相手の説明を思い出し、自分でも確かめられた所を一つ挙げよう。':'二人ともワールドを出たら合図。プリントを開こう。';
       cue='まず問３に相手の報告と自分の確認を一言ずつ。次に問２の担当行へ。';break;
     case 5:
       title=paper&&!state.switched?'教室で問２・３に記録しよう':'全員の退出を確認。問２・３へ';
       lead=c.back;
       cue='５分で記録。問３の報告と確認 → 問２の担当行 → 問３の問い。図で補えば＊。';break;
   }
   if(state.switched&&index===0)cue='Ａは'+c.fig[0]+'、Ｂは'+c.fig[1]+'。';
   if(one&&index===0){
     lines[1]='画面を見ず、Ａの報告を待つ。';
   }
   if(one&&(index===1||index===2)){
     const report=index===1,actor='ＡＢ'[turn],other='ＢＡ'[turn];
     title=actor+'が操作　／　'+(report?'自分の位置から報告':'相手の位置で確かめる');
     const endpoint=(report?(half?'07:00':'08:30'):(half?'04:00':'05:30'));
     lead='時計が '+endpoint+' になるまで。'+(report?'「私の位置からは、ここまで見える」':'「あなたの説明では、ここから＿＿が見えるはず」');
     if(report&&half)lines[1]=c.shared+' '+c.watch[1];
     names[1-turn]=report?'聞き手':'案内役';
     lines[1-turn]=report?'画面を見ず、目印と向きを聞き取る。':'言葉で相手に目印と向きを案内する。';
     cue=report?c.say:'相手の説明と合う所、まだ確かめられない所を伝えよう。';
   }
   $('#phase').textContent=title;$('#lead').textContent=lead;$('#cue').textContent=cue;
   $('#roles').hidden=index>=3;
   $('#exitAlert').hidden=!state.switched||done;
   roles.forEach(r=>r.classList.remove('operator'));
   if(one && index>=0 && index<3)roles[index===0?0:turn].classList.add('operator');
   roles.forEach((r,i)=>{r.querySelector('h3').textContent=names[i];r.querySelector('p').textContent=lines[i]});
   all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===state.mode));
   $('.options').hidden=!ready;$('#start').hidden=!ready;$('#reset').hidden=ready;
   $('#switch').hidden=$('#leave').hidden=paper||index<0||index>3;
   $('#showPic').hidden=!ready;$('#post').hidden=$('#back').hidden=!done;
   $('#note').textContent=(canStore?'':'一時保存できません。再読み込みを避けてください。')+
     (ready?'授業開始５分でスタート。教員が１画面を投影します。':(done?'教室での授業に戻ります。':canStore?'再読み込みしても、同じタブで時間を引き継ぎます。':''))+
     (paper?'　３頁の図を使います。':'　clusterの操作・退出は各自で行います。');
 }
 all('[data-mode]').forEach(b=>b.onclick=()=>{if(state.start===null){state.mode=b.dataset.mode;store()}});
 $('#showPic').onclick=()=>$('#baseline').showModal();
 $('#start').onclick=()=>{if(state.start===null){state.start=Date.now();store();window.scrollTo(0,0)}};
 $('#switch').onclick=()=>{state.mode='print';state.switched=true;store()};
 $('#leave').onclick=()=>{state.start=Math.min(state.start,Date.now()-600000);store()};
 $('#reset').onclick=()=>{if(Date.now()-state.start>=720000||confirm('進行を終了し、開始前の画面に戻しますか？')){state=fresh();store()}};
 window.addEventListener('pageshow',update);
 document.addEventListener('visibilitychange',update);
 update();setInterval(update,250);
})();
