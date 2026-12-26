const test=require('node:test'),assert=require('node:assert');
const ai=require('../ai/assistant');
test('all six experiments load with requirements and steps',()=>{for(const id in ai.IDS){assert.ok(ai.requirements(id).length,id);assert.match(ai.answer({experimentId:id,question:'current step',step:0}),/Ontology step 1/);}});
test('context changes the answer',()=>assert.notStrictEqual(ai.answer({experimentId:'exp-cream',question:'materials'}),ai.answer({experimentId:'exp-weighing',question:'materials'})));
test('concept, safety and unknown questions',()=>{assert.match(ai.answer({question:'what is tare?'}),/Zeroing/);assert.match(ai.answer({question:'safety'}),/laboratory safety/);assert.match(ai.answer({experimentId:'exp-cream',question:'price of gold'}),/not have enough/);});
test('fallback readiness, complete and missing',async()=>{const off=async()=>({error:'off'}),all=ai.requirements('exp-weighing').map(r=>r.id);assert.strictEqual((await ai.readiness('exp-weighing',all,off)).ready,true);const r=await ai.readiness('exp-weighing',all.slice(1),off);assert.strictEqual(r.ready,false);assert.strictEqual(r.missing.length,1);});
