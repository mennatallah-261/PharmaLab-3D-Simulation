const fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const OWL=process.env.PHARMALAB_OWL||path.join(__dirname,'PharmaLab_Ontology.owl');
const IDS={'exp-weighing':'PowderWeighing','exp-solution':'SolutionPreparation','exp-cream':'CreamEmulsionPreparation','exp-suspension':'SuspensionPreparation','exp-disintegration':'TabletDisintegrationTest','exp-dissolution':'DissolutionTesting'};
const dec=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&').trim();
const local=s=>s.split('#').pop();
let cache;
function load(){
  if(cache)return cache;
  const xml=fs.readFileSync(OWL,'utf8'),o={};
  for(const m of xml.matchAll(/<([\w:]+)\s+rdf:about="([^"]+)"\s*>([\s\S]*?)<\/\1>/g)){
    const n=o[local(m[2])]||={id:local(m[2]),p:{}};
    for(const c of m[3].matchAll(/<([\w:]+)([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g)){
      const r=c[2].match(/rdf:resource="([^"]+)"/);
      (n.p[c[1].split(':').pop()]||=[]).push(r?local(r[1]):dec(c[3]||''));
    }
  }
  if(!Object.keys(o).length)throw new Error('Ontology is empty or unreadable');
  return cache=o;
}
const get=(n,k)=>n?.p[k]?.[0]||'';
const list=(n,k)=>(n?.p[k]||[]).map(i=>load()[i]).filter(Boolean);
const name=n=>get(n,'label')||n.id;
const text=n=>get(n,'definition')||get(n,'description')||get(n,'comment')||get(n,'warningText');
const line=n=>`• ${name(n)}${text(n)?': '+text(n):''}`;
const exp=id=>load()['Experiment_'+IDS[id]];
const steps=e=>list(e,'hasProcedureStep').sort((a,b)=>get(a,'stepOrder')-get(b,'stepOrder'));
function requirements(id){const e=exp(id);return e?[...list(e,'requiresEquipment'),...list(e,'usesMaterial')].map(n=>({id:n.id,name:name(n),kind:n.id.startsWith('Equipment')?'equipment':'material'})):[];}

function reason(payload){return new Promise(res=>{
  const p=execFile(process.env.PYTHON_BIN||'python3',[path.join(__dirname,'reasoner.py'),OWL],{timeout:60000},(err,out,se)=>{
    try{if(err)throw err;res(JSON.parse(out));}catch(e){res({error:(se||e.message).trim().split('\n').pop()});}});
  p.stdin.on('error',()=>{});p.stdin.end(JSON.stringify(payload));
});}
async function readiness(id,available=[],run=reason){
  const req=requirements(id);if(!req.length)return null;
  const have=new Set(available),missing=req.filter(r=>!have.has(r.id));
  const h=await run({required:req.map(r=>r.id),available:[...have]});
  const ok=typeof h.ready==='boolean';
  return {ready:ok?h.ready:!missing.length,engine:ok?'HermiT':'checklist comparison (HermiT did NOT run: '+h.error+')',satisfied:req.filter(r=>have.has(r.id)),missing};
}

function answer({question='',experimentId,step,mistakes=[]}){
  const e=exp(experimentId),q=question.toLowerCase(),all=Object.values(load());
  const named=all.filter(n=>/^(Concept|Equipment|Material|Safety)_/.test(n.id)&&q.includes(name(n).toLowerCase().replace(/s$/,'')));
  const is=r=>r.test(q);
  if(is(/safe|precaution|ppe|hazard|سلام|احتياط|أمان/))return ['General laboratory safety from the ontology (it has no safety rules specific to each experiment):',...all.filter(n=>n.id.startsWith('Safety_')).map(line)].join('\n');
  if(named.length&&!is(/this step|current step/))return named.map(n=>[line(n),get(n,'educationalNote')].filter(Boolean).join('\n')).join('\n');
  if(!e)return 'Open an experiment (or pick one above), then ask again.';
  const s=steps(e),i=Math.min(Number(step)||0,s.length-1);
  if(is(/mistake|wrong|error|skip|خطأ|غلط|تخطي/))return [mistakes.length?'Recorded in your simulation:\n- '+mistakes.join('\n- '):'No simulation mistakes recorded.','Common mistakes for this experiment:',...list(e,'hasCommonMistake').map(line)].join('\n');
  if(is(/step|next|do now|خطوة|التالي|بعد/)){const c=s[i],t=is(/next|التالي|بعد/)&&step==null?s[0]:c;
    return [`Ontology step ${get(t,'stepOrder')} of ${s.length}: ${get(t,'instruction')}`,...list(t,'stepRequiresEquipment').concat(list(t,'stepUsesMaterial')).map(line)].join('\n');}
  if(is(/equipment|tool|أدوات|جهاز|أجهزة/))return ['Equipment:',...list(e,'requiresEquipment').map(line)].join('\n');
  if(is(/material|مواد|مادة/))return ['Materials:',...list(e,'usesMaterial').map(line)].join('\n');
  if(is(/evaluat|score|criteria|pass|تقييم|نتيج/))return ['Criteria and parameters:',...list(e,'hasMeasurementParameter').map(n=>`• ${name(n)}: ${get(n,'numericValue')} ${get(n,'unit')}`),...list(e,'hasSimulationOutcome').map(n=>'• '+get(n,'outcomeText'))].join('\n');
  if(is(/about|explain|why|objective|purpose|experiment|تجربة|اشرح|هدف|لماذا/))return [name(e),text(e),get(e,'educationalNote'),'Equipment: '+list(e,'requiresEquipment').map(name).join(', '),'Materials: '+list(e,'usesMaterial').map(name).join(', '),'Concepts:',...list(e,'hasLearningConcept').map(line)].filter(Boolean).join('\n');
  return 'I do not have enough verified information to answer that.';
}

async function chat(b){
  const grounded=answer(b),key=process.env.LLM_API_KEY;
  if(!key||!process.env.LLM_API_URL)return {answer:grounded,source:'ontology'};
  try{
    const r=await fetch(process.env.LLM_API_URL,{method:'POST',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({model:process.env.LLM_MODEL,messages:[{role:'system',content:'You are a pharmacy lab tutor. Answer in the language of the question using ONLY these facts. If they do not answer it, say you lack verified information. Never decide readiness.\nFACTS:\n'+grounded},...(b.history||[]).slice(-6),{role:'user',content:String(b.question)}]})});
    if(!r.ok)throw new Error(r.status);
    return {answer:(await r.json()).choices[0].message.content,source:'AI wording of ontology facts'};
  }catch{return {answer:grounded,source:'ontology (AI provider unavailable)'};}
}
function mount(app,json){
  const safe=f=>async(req,res)=>{try{res.json(await f(req));}catch(e){console.error('AI:',e.message);res.status(503).json({error:'Assistant unavailable.'});}};
  app.get('/api/ai/requirements/:id',safe(r=>({requirements:requirements(r.params.id)})));
  app.post('/api/ai/chat',safe(r=>String(r.body?.question||'').trim()?chat(r.body):{answer:'Please type a question.'}));
  app.post('/api/ai/readiness',safe(async r=>await readiness(r.body.experimentId,r.body.available)||{error:'Choose an experiment.'}));
}
module.exports={load,answer,chat,readiness,requirements,mount,IDS};
