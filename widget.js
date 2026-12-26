(()=>{
const names={'':'No experiment','exp-weighing':'Weighing','exp-solution':'Solution','exp-cream':'Cream','exp-suspension':'Suspension','exp-disintegration':'Disintegration','exp-dissolution':'Dissolution'};
const el=(t,p,x={})=>{const n=Object.assign(document.createElement(t),x);p.appendChild(n);return n;};
const open=el('button',document.body,{textContent:'AI Assistant',className:'btn btn-primary'});
open.style.cssText='position:fixed;right:16px;bottom:16px;z-index:10000';
const box=el('div',document.body,{hidden:true});
box.style.cssText='position:fixed;right:16px;bottom:64px;width:min(360px,92vw);max-height:75vh;overflow:auto;z-index:10000;background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:12px;padding:12px;box-shadow:0 8px 30px #0003';
const sel=el('select',box);for(const k in names)el('option',sel,{value:k,textContent:names[k]});
const bar=el('div',box),log=el('div',box),checks=el('div',box),input=el('input',box,{placeholder:'Ask in English or العربية, then press Enter',dir:'auto'});
input.style.cssText='width:100%;padding:8px';
let history=[],current='';
const engine=()=>window.PharmaLabEngine;
const say=t=>{el('div',log,{textContent:t,dir:'auto'}).style.cssText='white-space:pre-wrap;margin:8px 0;font-size:13px';box.scrollTop=box.scrollHeight;};
const setExp=id=>{if(id===current)return;current=sel.value=id;history=[];log.textContent='';checks.textContent='';};
const sync=()=>{const a=engine()?.activeExp?.id;if(a)setExp(a);};
const call=async(url,body)=>{const r=await fetch('/api/ai/'+url,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok||d.error)throw new Error(d.error||'Request failed');return d;};
async function ask(q){
  sync();say('You: '+q);
  const s=engine()?.activeExp?.id===current?engine().simState:null;
  try{const d=await call('chat',{question:q,experimentId:current,step:s?.currentStep,mistakes:s?.mistakeLog,history});
    say(d.answer+(d.source?'\n['+d.source+']':''));history.push({role:'user',content:q},{role:'assistant',content:d.answer});}
  catch(e){say(e.message);}
}
async function ready(){
  sync();checks.textContent='';
  try{const {requirements}=await call('requirements/'+(current||'none'));
    if(!requirements.length)return say('Choose an experiment first.');
    el('p',checks,{textContent:'Tick what you have prepared:'});
    const ticks=requirements.map(r=>{const l=el('label',checks);l.style.display='block';const c=el('input',l,{type:'checkbox',value:r.id});l.append(' '+r.name);return c;});
    el('button',checks,{textContent:'Check',className:'btn btn-primary',onclick:async()=>{
      try{const d=await call('readiness',{experimentId:current,available:ticks.filter(c=>c.checked).map(c=>c.value)});
        say(`${d.ready?'READY':'NOT READY'} (${d.engine})\nSatisfied: ${d.satisfied.map(x=>x.name).join(', ')||'none'}\nMissing: ${d.missing.map(x=>x.name+' ('+x.kind+')').join(', ')||'none'}\nSafety conditions: none defined per experiment in the ontology.`);}catch(e){say(e.message);}}});
  }catch(e){say(e.message);}
}
for(const [t,q] of [['Explain experiment','Explain this experiment'],['Equipment','Explain the equipment'],['Current step','Explain the current step'],['Safety','Safety advice'],['Guide me','What should I do next?'],['My mistakes','What mistakes did I make?'],['Readiness']])
  el('button',bar,{textContent:t,className:'btn',onclick:()=>q?ask(q):ready()});
sel.onchange=()=>setExp(sel.value);
input.onkeydown=e=>{if(e.key==='Enter'&&input.value.trim()){ask(input.value.trim());input.value='';}};
open.onclick=()=>{box.hidden=!box.hidden;sync();};
})();
