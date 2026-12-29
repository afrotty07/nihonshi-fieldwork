'use strict';
const q=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>Array.from(r.querySelectorAll(s));
function sourceLink(){
 if(location.hash==='#sources'&&q('#sources')){
  q('#sources').open=true;
  requestAnimationFrame(()=>q('#sources').scrollIntoView());
 }
}
window.addEventListener('hashchange',sourceLink);
sourceLink();
if(q('.sheet')){
 const unit=!!q('.pathways');const fields=all('textarea'),steps=all('.phase'),nav=all('.phases button');
 const storeKey='worksheet/v1/'+location.pathname.replace(/index\.html$/,'');
 let active=0, memory=true, timer=0;
 function noStorage(){memory=false;q('#memory').textContent=' この端末では再読み込みすると記入が消えます。'}
 try{
  const data=JSON.parse(sessionStorage.getItem(storeKey)||'{}');
  for(const f of fields) f.value=data[f.id]||'';
  active=Number.isInteger(data.step)&&steps[data.step]?data.step:0;
 }catch{noStorage()}
 function save(){
  if(!memory)return;
  try{sessionStorage.setItem(storeKey,JSON.stringify({step:active,...Object.fromEntries(fields.map(f=>[f.id,f.value]))}))}catch{noStorage()}
 }
 function count(){
  const len=Array.from(q('#essay').value.replace(/\n/g,'')).length;
  q('output').textContent=len+' 字';
  q('output').classList.toggle('inRange',unit?len>=100&&len<=140:len>=120&&len<=160)
 }
 function revisit(){
  const b=q('#revisit'),d=q('div',b);d.replaceChildren();
  let old={};
  try{old=JSON.parse(sessionStorage.getItem(storeKey.replace(/unit\.html$/,''))||'{}')}catch{}
  const entries=[['第１時の仮説',q('#hypo').value],['第２時の展示文',old.essay],['次に調べたいこと',old.exit]];
  for(const [label,value] of entries){
   if(!value?.trim())continue;
   const line=document.createElement('p');line.textContent=label+'　'+value;d.append(line)
  }
  b.hidden=!d.childElementCount
 }
 function notes(){if(unit)return;
  const n=q('#notes');n.replaceChildren();
  for(const f of fields.slice(0,-2)){
   if(!f.value.trim())continue;
   const title=document.createElement('b'),text=document.createElement('p');
   title.textContent=f.dataset.title;text.textContent=f.value;n.append(title,text)
  }
  if(!n.childElementCount)n.textContent='予想・観察・史料と対話で記入した内容が、ここにまとまります。'
 }
 function go(i,move=true){
  active=i;
  if(unit&&move)history.replaceState(null,'',i?'#third':'#first');
  steps.forEach((p,j)=>{p.hidden=i!==j;nav[j].setAttribute('aria-pressed',String(j===i))});
  if(i===3&&!unit)notes();
  if(i===1&&unit)revisit();
  if(move){
   save();nav[i].focus({preventScroll:true});
   q('.phases').scrollIntoView({block:'start'});
  }
 }
 if(unit){
   function selectHash(){go(location.hash==='#third'?1:0,false)}
   window.addEventListener('hashchange',selectHash);selectHash();
 }else if(location.hash==='#observe'){go(1,false);history.replaceState(null,'',location.pathname+location.search)}else go(active,false);
 count();
 fields.forEach(f=>f.oninput=()=>{save();count()});
 all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
 for(const panel of all('.viewer')){
  const views=all('.view',panel),buttons=all('[data-view]',panel),compare=q('.compare',panel);
  let current=0;
  function choose(i,stack=false){
   current=i;
   views.forEach((v,j)=>{v.hidden=!stack&&i!==j;buttons[j].setAttribute('aria-pressed',String(!stack&&j===i))});
   panel.classList.toggle('stack',stack);
   if(compare){compare.setAttribute('aria-pressed',String(stack));compare.textContent=stack?'１枚ずつ見る':'図を並べる'}
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  if(compare)compare.onclick=()=>choose(current,!panel.classList.contains('stack'));
  const ret=q('.return',panel);
  for(const b of all('.jump',panel.closest('.phase')))b.onclick=()=>{
    choose(+b.dataset.ref);
    ret.hidden=false;
    ret.onclick=()=>{ret.hidden=true;b.focus({preventScroll:true});b.scrollIntoView({block:'center'})};
    buttons[+b.dataset.ref].focus({preventScroll:true});panel.scrollIntoView({block:'start'})
  };
  choose(0);
 }
 const zoom=q('#zoom'),zi=q('img',zoom),larger=q('#larger');
 function scale(big){
  zi.classList.toggle('big',big);larger.textContent=big?'全体を表示':'さらに拡大';
  const view=zi.parentElement;
  q('small',zoom).hidden=!big;
  const position=()=>{
   if(!zoom.open)return;
   const center=big&&zi.src.includes('/fig');
   view.scrollTo(center?(view.scrollWidth-view.clientWidth)/2:0,center?(view.scrollHeight-view.clientHeight)/2:0);
  };
  position();zi.decode().then(position).catch(()=>{});
 }
 for(const b of all('.enlarge'))b.onclick=()=>{
  const img=q('img',b);zi.src=img.src;zi.alt=img.alt;zoom.showModal();scale(window.innerWidth<=700)
 }
 larger.onclick=zi.onclick=()=>scale(!zi.classList.contains('big'));
 function status(s){q('#status').textContent=s;clearTimeout(timer);timer=setTimeout(()=>q('#status').textContent='',4300)}
 const box=q('#clearBox');
 q('#clear').onclick=()=>{box.returnValue='';box.showModal()};
 q('.danger',box).onclick=event=>{
  event.preventDefault();box.close();
  fields.forEach(f=>f.value='');notes();count();go(0);
  try{sessionStorage.removeItem(storeKey)}catch{}
  status('この教材の記入を消しました。')
 };
 all('[data-save]').forEach(b=>b.onclick=()=>{
  const content=[document.title,q('h1').textContent,(unit?'単元の問い　':'点検する文　')+q('.claim').textContent,
   ...fields.map(f=>'■ '+f.dataset.title+'\n'+(f.value||'（未記入）'))].join('\n\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=document.title.split('｜')[0]+'　記入内容.txt';
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  status('記入内容のダウンロードを開始しました。')
 });
 window.addEventListener('beforeprint',()=>{
  for(const f of fields){
   const p=document.createElement('div');p.className='paper';p.textContent=f.value||'　';f.after(p)
  }
 });
 window.addEventListener('afterprint',()=>all('.paper').forEach(p=>p.remove()));
}

if(q('.office')){
 function showData(){
  all('.record input').forEach(x=>x.nextElementSibling.textContent=x.value);
 }
 all('.record input').forEach(el=>el.oninput=showData);
 window.addEventListener('beforeprint',showData);
}
