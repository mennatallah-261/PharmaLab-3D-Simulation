const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

let server, baseUrl, dbPath;
let expressAvailable = true;
try { require.resolve('express', { paths: [path.join(__dirname, '..')] }); } catch (_) { expressAvailable = false; }
async function freePort() { return await new Promise(resolve => { const s=net.createServer(); s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolve(port));}); }); }
async function waitForServer(url) { for(let i=0;i<60;i++){ try { const r=await fetch(url+'/api/health'); if(r.ok)return; } catch(_){} await new Promise(r=>setTimeout(r,100)); } throw new Error('Test server did not start'); }
async function post(route, body) { return fetch(baseUrl+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); }

test.before(async () => {
  if (!expressAvailable) return;
  const port=await freePort(); baseUrl=`http://127.0.0.1:${port}`;
  dbPath=path.join(os.tmpdir(),`pharmalab-test-${process.pid}-${Date.now()}.json`);
  server=spawn(process.execPath,['server/server.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:String(port),PHARMALAB_DB_PATH:dbPath},stdio:'ignore'});
  await waitForServer(baseUrl);
});
test.after(() => { if(server) server.kill(); if(dbPath && fs.existsSync(dbPath)) fs.unlinkSync(dbPath); });

test('IT-01: registration creates an account that can be loaded from student state', { skip: !expressAvailable }, async () => {
  const reg=await post('/api/auth/register',{name:'Test Student',studentId:'TEST-01',email:'test1@example.com',password:'pass123',year:'3rd Year Pharmacy'});
  assert.equal(reg.status,200); const user=(await reg.json()).user;
  const state=await fetch(baseUrl+`/api/student/${user.id}/state`); assert.equal(state.status,200); assert.equal((await state.json()).user.email,'test1@example.com');
});
test('IT-02: saving an experiment attempt updates the student report state', { skip: !expressAvailable }, async () => {
  const res=await post('/api/auth/login',{email:'sara.pharm@university.edu',password:'demo'}); assert.equal(res.status,200); const user=(await res.json()).user;
  const save=await post(`/api/student/${user.id}/attempts`,{experimentId:'exp-weighing',score:95,passed:true}); assert.equal(save.status,200);
  const state=await fetch(baseUrl+`/api/student/${user.id}/state`); const data=await state.json(); assert.equal(data.attempts.length,1); assert.equal(data.attempts[0].experimentId,'exp-weighing');
});
test('IT-03: quiz, lab-time and profile updates persist together', { skip: !expressAvailable }, async () => {
  const login=await post('/api/auth/login',{email:'sara.pharm@university.edu',password:'demo'}); const user=(await login.json()).user;
  assert.equal((await post(`/api/student/${user.id}/quizzes`,{topicId:'topic-1',score:4,total:5})).status,200);
  assert.equal((await post(`/api/student/${user.id}/lab-time`,{seconds:60})).status,200);
  const profile=await fetch(baseUrl+`/api/student/${user.id}/profile`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Sara Updated',year:'4th Year Pharmacy'})}); assert.equal(profile.status,200);
  const state=await fetch(baseUrl+`/api/student/${user.id}/state`); const data=await state.json(); assert.equal(data.user.name,'Sara Updated'); assert.equal(data.labTimeSeconds,60); assert.equal(data.quizResults['topic-1'].score,4);
});
test('ST-01: complete student workflow from login to experiment, quiz and report retrieval', { skip: !expressAvailable }, async () => {
  const login=await post('/api/auth/login',{email:'sara.pharm@university.edu',password:'demo'}); assert.equal(login.status,200); const user=(await login.json()).user;
  await post(`/api/student/${user.id}/attempts`,{experimentId:'exp-solution',score:90,passed:true});
  await post(`/api/student/${user.id}/quizzes`,{topicId:'pharm-basics',score:9,total:10});
  const report=await fetch(baseUrl+`/api/student/${user.id}/state`); const data=await report.json();
  assert.equal(data.attempts.some(a=>a.experimentId==='exp-solution'),true); assert.equal(data.quizResults['pharm-basics'].score,9);
});
test('DEF-01 regression: API rejects negative lab time', { skip: !expressAvailable }, async () => {
  const login=await post('/api/auth/login',{email:'sara.pharm@university.edu',password:'demo'}); const user=(await login.json()).user;
  const response=await post(`/api/student/${user.id}/lab-time`,{seconds:-20}); assert.equal(response.status,400);
});
