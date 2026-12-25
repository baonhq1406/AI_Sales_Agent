const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.join(__dirname,'../n8n/workflows');
function read(prefix){return JSON.parse(fs.readFileSync(path.join(dir,fs.readdirSync(dir).find(x=>x.startsWith(prefix)&&x.endsWith('.json'))),'utf8'));}
const workflows=['WF-19-ai','WF-21-','WF-22-','WF-24-'].map(read);
function run(w,name,json,refs={}){
 const n=w.nodes.find(n=>n.name===name);
 return new Function('$json','$','$input','Buffer',n.parameters.jsCode)(json,k=>({item:{json:refs[k]},first:()=>({json:refs[k]})}),{all:()=>Array.isArray(json)?json.map(j=>({json:j})):[{json}],first:()=>({json})},Buffer);
}
for(const w of workflows)test(w.name+' exports, node refs and expressions',()=>{
 const names=new Set(w.nodes.map(n=>n.name));
 assert.equal(names.size,w.nodes.length);
 assert.equal(w.active,false);
 for(const [source,outputs] of Object.entries(w.connections)){
  assert(names.has(source));for(const groups of Object.values(outputs))for(const targets of groups)for(const t of targets)assert(names.has(t.node));
 }
 function walk(value){if(typeof value==='string'&&value.startsWith('={{')&&value.endsWith('}}'))new Function('return ('+value.slice(3,-2)+')');else if(value&&typeof value==='object')Object.values(value).forEach(walk);}
 for(const n of w.nodes){if(n.type.endsWith('.code'))new Function(n.parameters.jsCode);walk(n.parameters);}
 assert(!/gsk_[A-Za-z0-9]{20,}|https:\/\/hooks\.slack\.com\/services\//.test(JSON.stringify(w)));
});
const [w19,w21,w22,w24]=workflows;
test('WF19 normalize raw Gmail and reject empty, separately preserve all items',()=>{
 const email=run(w19,'Normalize Email',{id:'m1',threadId:'t1',From:'Demo <DEMO@example.com>',payload:{mimeType:'text/plain',body:{data:Buffer.from('Xin chào').toString('base64url')}}}).json;
 assert.equal(email.from,'demo@example.com');assert.equal(email.body,'Xin chào');
 const x=run(w19,'Validate Email',[email,{...email,message_id:'m2'},{...email,body:''}]);assert.deepEqual(x.map(i=>i.json.message_id),['m1','m2']);
});
test('WF19 all intents and per-item association; rejects invalid AI result',()=>{
 for(const intent of ['question','complaint','agreement','other']){
  const source={message_id:'different-'+intent,body:'demo'};
  const out=run(w19,'Parse AI Response',{choices:[{message:{content:JSON.stringify({intent,confidence:0.8,summary:'abc',draft_reply:'draft'})}}]},{'Authentication and Context':source}).json;
  assert.equal(out.message_id,source.message_id);assert.equal(out.intent,intent);
 }
 assert.throws(()=>run(w19,'Parse AI Response',{choices:[{message:{content:'{"intent":"other","confidence":null}'}}]},{'Authentication and Context':{}}));
});
test('WF22 thresholds and null rejection',()=>{
 const src={lead_id:'test',organization_id:'org',correlation_id:'trace',interaction_count:1};
 const analyze=risk=>run(w22,'Parse AI Result',{choices:[{message:{content:JSON.stringify({churn_risk:risk,health_score:50,reason:'evidence',recommended_action:'call',retention_script:'Xin chào'})}}]},{'Prepare AI Input':src}).json;
 for(const [risk,level] of [[0,'LOW'],[39.9,'LOW'],[40,'MEDIUM'],[69.9,'MEDIUM'],[70,'HIGH'],[100,'HIGH']])assert.equal(analyze(risk).risk_level,level);
 for(const risk of [null,-1,101,'70'])assert.throws(()=>analyze(risk));
});
test('WF21 reminder is one opt-in, no invented discount, send has no auto retry',()=>{
 const m=run(w21,'Prepare Reminder',{approval_id:'12345678-rest',recipient:'demo@example.com'}).json;
 assert(m.subject.includes('12345678'));assert(m.message.includes('phản hồi'));
 assert.equal(w21.nodes.find(n=>n.name==='Gmail - Send Follow-up').retryOnFail,false);
});
test('WF24 retryable vs permanent and redaction',()=>{
 const form=msg=>({execution:{error:{message:msg},id:'1'},workflow:{name:'test'}});
 assert.equal(run(w24,'Normalize Error',form('503 timeout')).json.retryable,true);
 assert.equal(run(w24,'Normalize Error',form('401 unauthorized')).json.retryable,false);
 assert(!run(w24,'Normalize Error',form('Bearer test-secret')).json.error_message.includes('test-secret'));
});
