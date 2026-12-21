(function(root){
"use strict";
const money=v=>v===null||v===undefined?"价格待确认":"¥"+v.toFixed(2);
function rec(data,q){
 const rules=data.rules, mode=q.entry||"intuition", seed=(q.seed==null?0:q.seed)>>>0;
 q={...q,feel:q.feel||[],exclude:q.exclude||[]};
 if(mode==="random")q={...q,state:null,size:null,feel:[]};
 const budget=q.budget_yuan==null?null:Number(q.budget_yuan);
 if(budget!==null&&(!Number.isFinite(budget)||budget<0))return {plans:[],pool_size:0,seed,notes:["预算无效"],stats:{median:0}};
 const text=c=>c.name+" "+c.tags.join(" ");
 const hit=(c,ws)=>ws.filter(w=>text(c).includes(w)).length;
 const hasSet=c=>rules.sets.some(x=>c.name.includes(x));
 const mainKey=c=>c.main_code||c.code;
 const excludes=q.exclude.flatMap(k=>rules.exclude[k]||[k]).filter(Boolean);
 const pool=data.items.filter(c=>!c.is_multi&&!c.is_nonfood&&Number.isFinite(c.price_yuan)&&c.price_yuan>=0&&(budget===null||c.price_yuan<=budget)&&!excludes.some(w=>(text(c)+c.category).includes(w)));
 const classify=c=>hasSet(c)?"set":rules.drinkCats.includes(c.category)?"drink":rules.sideCats.includes(c.category)?"side":c.category==="炸鸡"&&rules.fried.some(w=>c.name.includes(w))?"side":c.is_main?"main":"side";
 const band=v=>v<18?"light":v>35?"big":"normal";
 const pref=(table,def)=>q.feel.map(f=>table[f]).find(Boolean)||def;
 const pick=(arr,left,priority)=>{
  const ok=arr.filter(c=>left===null||c.price_yuan<=left+1e-9);
  const max=xs=>xs.reduce((a,c)=>!a||c.price_yuan>a.price_yuan?c:a,null);
  for(const w of priority){const h=ok.filter(c=>c.name.includes(w));if(h.length)return max(h)}return max(ok);
 };
 function combo(m,side,drink){
  const items=[m,side,drink].filter(Boolean),price=Math.round(items.reduce((s,c)=>s+c.price_yuan,0)*100)/100;
  const complete=items.every(c=>c.singleNutrition!=null), parts=items.map(c=>({name:c.name,price:c.price_yuan,kcal:c.singleNutrition?.kcal??null}));
  return {...m,code:"combo:"+m.code,main_code:m.code,name:items.map(c=>c.name).join(" + "),price_yuan:price,original_yuan:null,size_band:band(price),is_main:true,parts:items.map(c=>[c.name,c.price_yuan]),
  display:{...m.display,code:"combo:"+m.code,main:m.code,name:items.map(c=>c.name).join(" + "),price,was:null,parts,set:false,complete,kcal:complete?Math.round(parts.reduce((s,p)=>s+p.kcal,0)):null,protein:complete?Math.round(items.reduce((s,c)=>s+c.singleNutrition.protein,0)*10)/10:null}};
 }
 let meals;
 if(q.size==="垫一下"){
  const light=pool.filter(c=>c.size_band==="light"),m=light.filter(c=>c.is_main);
  meals=m.length?m:light.length?light:pool;
 }else{
  meals=pool.filter(c=>classify(c)==="set");
  const mains=pool.filter(c=>classify(c)==="main"),sides=pool.filter(c=>classify(c)==="side"),drinks=pool.filter(c=>classify(c)==="drink");
  for(const m of mains){
   let left=budget===null?null:budget-m.price_yuan,side=pick(sides,left,pref(rules.sidePref,rules.sideDefault));
   if(side&&left!==null)left-=side.price_yuan;
   const drink=q.size==="很饿"?pick(drinks,left,pref(rules.drinkPref,rules.drinkDefault)):null;
   if(side||drink){let c=combo(m,side,drink);if(budget!==null&&c.price_yuan>budget&&drink)c=combo(m,side,null);if(budget===null||c.price_yuan<=budget)meals.push(c);}
   else if(budget===null)meals.push(m);
  }
 }
 const med=meals.length?meals.map(c=>c.price_yuan).sort((a,b)=>a-b)[Math.floor(meals.length/2)]:0;
 const plans=[],taken=new Set();
 const push=(role,c,matched=[])=>{taken.add(mainKey(c));plans.push({role,label:({understand:"懂你款",safe:"稳妥款",surprise:"惊喜款"})[role]||"随机 "+(plans.length+1),cand:c,matched});};
 const remain=()=>meals.filter(c=>!taken.has(mainKey(c)));
 const score=c=>{
  let s=0,m=[];const state=rules.state[q.state];
  if(state){const h=hit(c,state.words);if(h){s+=3*h;m.push(q.state)}}
  for(const f of q.feel){const h=hit(c,rules.feel[f]||[]);if(h){s+=2*h;m.push(f)}}
  if(q.size&&c.size_band===({"垫一下":"light","正常":"normal","很饿":"big"})[q.size]){s+=1.5;m.push("份量·"+q.size)}
  if(hasSet(c))s+=.8;if(c.is_pop)s+=.6;if(c.is_main&&!q.feel.includes("甜一点"))s+=1.2;
  return {c,s,matched:m};
 };
 if(meals.length&&mode==="random"){
  let list=meals.slice(),state=seed;
  for(let i=list.length-1;i>0;i--){state=(Math.imul(1664525,state)+1013904223)>>>0;const j=Math.floor(state*(i+1)/4294967296);[list[i],list[j]]=[list[j],list[i]];}
  for(const c of list){if(!taken.has(mainKey(c)))push("random",c);if(plans.length===3)break}
 }else if(meals.length){
  let u=meals.map(score).sort((a,b)=>b.s-a.s)[0];if(u.s===0&&!q.state&&!q.feel.length&&!q.size){u={c:meals.find(c=>c.is_pop)||meals[0],matched:[]};}push("understand",u.c,u.matched);
  let available=remain(),tiers=[available.filter(c=>hasSet(c)&&!c.is_new&&c.is_main),available.filter(c=>hasSet(c)&&c.is_main),available.filter(c=>c.is_main&&!c.is_new),available.filter(c=>c.is_main),available];
  let ti=tiers.find(a=>a.length)||[],below=ti.filter(c=>c.price_yuan<=med);ti=(below.length?below:ti).slice().sort((a,b)=>Math.abs(a.price_yuan-med)-Math.abs(b.price_yuan-med)||Number(hasSet(b))-Number(hasSet(a))||a.price_yuan-b.price_yuan);
  if(ti.length)push("safe",ti[0]);
  available=remain();if(!q.feel.includes("甜一点")&&available.some(c=>c.is_main))available=available.filter(c=>c.is_main);
  const tried=c=>Number(!q.feel.some(f=>text(c).includes(f)));
  available.sort((a,b)=>Number(b.category!==u.c.category)-Number(a.category!==u.c.category)||Number(b.is_new)-Number(a.is_new)||tried(b)-tried(a)||Number(b.price_yuan>=med)-Number(a.price_yuan>=med)||a.price_yuan-b.price_yuan);
  if(available.length)push("surprise",available[0]);
 }
 const same=plans.length>=2&&new Set(plans.map(p=>p.cand.category)).size===1;
 for(const p of plans){
  const c=p.cand,bits=[];
  if(p.role==="random")bits.push("在你的限制里随手抽到的："+money(c.price_yuan));
  else if(p.role==="understand"){
   if(p.matched.includes(q.state))bits.push("你说「"+q.state+"」，命中了菜单词");
   for(const f of p.matched.filter(f=>q.feel.includes(f)))bits.push("命中「"+f+"」");
   if(c.parts.length)bits.push("组合："+c.parts.map(x=>x[0]).join(" + "));
   else if(hasSet(c))bits.push("官方套餐，以门店内容为准");
   bits.push(money(c.price_yuan)+(budget!==null?"，未超预算":""));
  }else if(p.role==="safe"){
   bits.push(c.parts.length?"组合："+c.parts.map(x=>x[0]).join(" + "):hasSet(c)?"官方套餐，以门店内容为准":"单品，未声称已搭配");
   bits.push(money(c.price_yuan)+(c.price_yuan<=med?"，在本次候选中位以下":""));if(!c.is_new)bits.push("菜单未标新品");
  }else{
   const ref=plans[0].cand;if(c.is_new)bits.push("菜单标注上新/限定等");if(c.category!==ref.category)bits.push("与懂你款不是一个品类（"+c.category+"）");if(!bits.length)bits.push("提供另一项候选（未读取历史订单）");bits.push(money(c.price_yuan));
  }
  p.reason=bits.join("；")+"。";p.warn=same?"三者同类，因可选范围有限":"";
  p.m=c.display;
 }
 const notes=plans.length===0?["这个条件下没有可选餐品"]:plans.length<3?["只找到 "+plans.length+" 个符合条件的方案，没有硬凑第三个"]:[];
 return {plans,pool_size:meals.length,seed,notes,stats:{median:med}};
}
if(typeof module!=="undefined")module.exports=rec;
else root.MCDRecommend=rec;
})(typeof window!=="undefined"?window:globalThis);
