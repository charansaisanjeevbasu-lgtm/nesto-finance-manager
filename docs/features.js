// Local, deterministic tools for the interactive prototypes. No external services.
export function mountFeatures(c,api){
 const section=document.createElement('section');section.className='panel';section.style.marginBottom='18px';
 document.querySelector('#metrics').after(section);
 const $=s=>section.querySelector(s);
 const output=()=>section.querySelector('output');
 const report=t=>{output().textContent=t};
 if(c.id==='nesto'){
  section.innerHTML='<h2>Salary savings planner</h2><p>Preview an automatic savings allocation before recording it.</p><div class="toolbar"><label>Salary ₹<input id="salary" type="number" min="0" value="48000"></label><label>Save %<input id="rate" type="number" min="0" max="100" value="20"></label><button id="apply">Record savings</button></div><output class="notice"></output>';
  const calc=()=>Math.round(Math.max(0,Number($('#salary').value)||0)*Math.min(100,Math.max(0,Number($('#rate').value)||0)))/100;
  const preview=()=>report('Savings allocation: ₹'+calc().toLocaleString());section.addEventListener('input',preview);preview();
  $('#apply').onclick=()=>{if(!calc())return;api.add({name:'Salary allocation',amount:calc(),type:'Savings',bucket:'Goals'});report('Savings allocation recorded.')};
 }else if(c.id==='shadow'){
  section.innerHTML='<h2>Resilience simulator</h2><p>Run a synthetic scenario. No network or system resources are stressed.</p><div class="toolbar"><select id="fault" aria-label="Fault type"><option>Latency</option><option>Memory pressure</option><option>CPU load</option><option>Database error</option></select><button id="run">Run simulation</button></div><output class="notice"></output>';
  $('#run').onclick=()=>{const fault=$('#fault').value;const score={'Latency':82,'Memory pressure':68,'CPU load':74,'Database error':61}[fault];const status=score>=70?'Passed':'Failed';api.add({name:fault+' simulation',fault,duration:10,status});report('Synthetic resilience score: '+score+'/100 · '+status)};
 }else if(c.id==='deep'){
  section.innerHTML='<h2>Image review desk</h2><p>Preview a local image and record a manual review. Signals are illustrative, not forensic results.</p><div class="toolbar"><input id="file" type="file" accept="image/*" aria-label="Choose local image"><button id="review">Create review case</button></div><img id="preview" alt="Local review preview" hidden style="max-width:240px;max-height:180px;margin-top:12px"><output class="notice"></output>';
  let url='',name='';$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);name=f.name;$('#preview').src=url;$('#preview').hidden=false;report('Image stays on this device.')};
  $('#review').onclick=()=>{if(!name){report('Choose an image first.');return}api.add({name,signal:'No signal',status:'Pending'});report('Manual review case created.')};
 }else if(c.id==='build'||c.id==='rare'){
  section.innerHTML='<h2>Pipeline overview</h2><p>Advance records in the list to move work through the pipeline.</p><div id="bars"></div><output class="notice"></output>';
  const draw=()=>{const [field,steps]=c.advance;const rows=api.rows();$('#bars').innerHTML=steps.map(step=>{const n=rows.filter(r=>r[field]===step).length;return '<div style="margin:10px 0"><span class="muted">'+step+' · '+n+'</span><div class="bar"><i style="width:'+100*n/Math.max(1,rows.length)+'%"></i></div></div>'}).join('')};draw();document.addEventListener('demo:updated',draw);
 }else if(c.id==='recircle'){
  section.innerHTML='<h2>EcoPoints calculator</h2><p>Estimate points by material and quantity.</p><div class="toolbar"><select id="material" aria-label="Material"><option>Plastic</option><option>Paper</option><option>Metal</option><option>Glass</option></select><label>Items<input id="qty" type="number" min="1" max="1000" value="1"></label><button id="log">Log recycling</button></div><output class="notice"></output>';
  const rate={Plastic:10,Paper:5,Metal:15,Glass:12};const points=()=>rate[$('#material').value]*Math.min(1000,Math.max(1,Math.floor(Number($('#qty').value)||1)));const draw=()=>report(points()+' EcoPoints');section.addEventListener('input',draw);draw();
  $('#log').onclick=()=>{api.add({name:$('#qty').value+' × '+$('#material').value,material:$('#material').value,points:points()});report('Recycling logged.')};
 }else if(c.id==='teach'){
  section.innerHTML='<h2>Skill gap matcher</h2><p>Enter a role’s required skills to compare against your recorded skill matches.</p><label>Required skills, comma separated<input id="skills" value="Python, SQL, JavaScript"></label><button id="match" style="margin-top:12px">Calculate match</button><output class="notice"></output>';
  const draw=()=>{const need=[...new Set($('#skills').value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean))];const have=new Set(api.rows().map(r=>r.name.toLowerCase()));const missing=need.filter(x=>!have.has(x));report((need.length-missing.length)+' / '+need.length+' skills matched. Missing: '+(missing.join(', ')||'none'))};$('#match').onclick=draw;draw();document.addEventListener('demo:updated',draw);
 }else if(c.id==='attend'){
  section.innerHTML='<h2>Session export</h2><p>Download the current register as CSV.</p><button id="export">Download CSV</button><output class="notice"></output>';
  $('#export').onclick=()=>{const quote=v=>'"'+String(v).replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"';const csv=['Student,Session,Status',...api.rows().map(r=>[r.name,r.session,r.status].map(quote).join(','))].join('\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=u;a.download='attendance.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);report('CSV prepared.')};
 }
}
