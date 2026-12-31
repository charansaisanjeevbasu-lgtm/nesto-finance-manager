export function mountFeatures(c, api) {
 const section = document.createElement('section');
 section.className = 'panel feature';
 document.querySelector('#metrics').after(section);
 section.innerHTML = `<div class="section-label">Planning tool</div><h2>Salary savings planner</h2>
 <p>Adjust your salary and savings rate to preview an allocation.</p>
 <div class="toolbar"><label>Monthly salary ₹<input id="salary" type="number" min="0" value="48000"></label>
 <label>Savings rate %<input id="rate" type="number" min="0" max="100" value="20"></label></div>
 <div class="allocation"><span class="section-label">Savings allocation</span><output id="allocation"></output>
 <div class="allocation-track"><i></i></div></div>
 <button id="apply">Record savings</button><output class="notice" aria-live="polite"></output>`;
 const $ = s => section.querySelector(s);
 const amount = () => Math.round(Math.max(0,Number($('#salary').value)||0) * Math.min(100,Math.max(0,Number($('#rate').value)||0)))/100;
 function preview() {
  const n = amount(), rate = Math.min(100,Math.max(0,Number($('#rate').value)||0));
  $('#allocation').textContent = '₹' + n.toLocaleString('en-IN');
  $('.allocation-track i').style.width = rate + '%';
  $('#apply').disabled = !n;
 }
 section.addEventListener('input', preview); preview();
 $('#apply').onclick = () => {
  api.add({name:'Salary allocation',amount:amount(),type:'Savings',bucket:'Goals'});
  $('output.notice').textContent = 'Savings allocation recorded.';
 };
}
