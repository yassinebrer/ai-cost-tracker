const $ = s => document.querySelector(s);
const money = cents => (cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const pad = n => String(n).padStart(2,'0');
const now = new Date();
const current = now.getFullYear() + '-' + pad(now.getMonth()+1);
let month = current;
const key = 'ai-cost-tracker.v1';
const blank = () => ({entries:[],budgets:{}});
const example = blank();
example.budgets[current] = 20000;
const samples = [['OpenAI','API'],['Anthropic','API'],['Google','AI Studio'],['Mistral','API']];
[615,0,275,425,0,1250,370,510,0,820,280,315,0,430,930,540,255,0,625,1450,0,320,490,788,200,0,750,290].forEach((cents,i)=>{
  if (!cents || i>=now.getDate()) return;
  const [provider,service] = samples[i%4];
  example.entries.push({date:current+'-'+pad(i+1),provider,service,cents});
});
let personal = blank(), demo = true, locked = false;
try {
  const saved = localStorage.getItem(key);
  if (saved) { personal = JSON.parse(saved); demo = false; }
} catch {
  locked = true;
  $('#warning').textContent = 'Storage unavailable. Enable browser storage to use your own ledger.';
}
const ledger = () => demo ? example : personal;
function save() {
  if (!demo) {
    try { localStorage.setItem(key, JSON.stringify(personal)); }
    catch { $('#warning').textContent = 'Changes are in memory only. Export this month before closing.'; }
  }
  render();
}
function node(parent,tag,text='') {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function render() {
  const {rows,total,days,providers} = summarize(ledger().entries,month);
  const limit = ledger().budgets[month];
  $('#context').textContent = demo ? 'DEMO · CHANGES ARE TEMPORARY' : 'MY LEDGER';
  $('#mode').textContent = demo ? 'Use my data →' : 'View demo';
  $('#mode').disabled = locked;
  $('#month').textContent = new Date(month+'-01T12:00').toLocaleDateString('en-US',{month:'long',year:'numeric'});
  $('#total').textContent = money(total);
  $('#budget').textContent = limit ? 'Edit budget' : 'Set budget';
  $('#limit').textContent = limit ? money(limit)+' budget' : 'No monthly budget';
  $('#percent').textContent = limit ? Math.round(total/limit*100)+'%' : '';
  $('progress').value = limit ? Math.min(100,total/limit*100) : 0;
  $('progress').style.setProperty('--bar',limit && total>limit ? '#ffaf8d' : '#a4f5c9');
  $('#remaining').textContent = limit ? money(Math.abs(limit-total))+(total>limit?' over budget':' left') : 'Set a target to track your spending.';
  const peak = Math.max(...days);
  const reset = () => $('#peak').textContent = 'Peak '+money(peak);
  reset();
  $('#end').textContent = days.length;
  $('#chart').replaceChildren();
  days.forEach((value,i)=>{
    const bar = node($('#chart'),'button');
    const label = month+'-'+pad(i+1)+' · '+money(value);
    bar.setAttribute('aria-label',label);
    bar.onfocus = bar.onmouseenter = bar.onclick = () => $('#peak').textContent = label;
    bar.onblur = bar.onmouseleave = reset;
    const fill = node(bar,'i');
    fill.style.height = (value ? value/peak*100 : 0)+'%';
    if (!value) fill.style.background = '#dbe9e5';
  });
  $('#providers').replaceChildren();
  if (!total) $('#providers').textContent = 'No spending this month.';
  providers.forEach(([name,value],i)=>{
    const line = node($('#providers'),'div');
    line.className = 'row';
    node(line,'span',name);
    node(line,'b',money(value));
    const p = node($('#providers'),'progress');
    p.setAttribute('aria-label',name);
    p.value = value/total;
    p.style.setProperty('--bar',['#158773','#8672d2','#ea9852','#548dde'][i%4]);
  });
  $('#count').textContent = '('+rows.length+')';
  $('tbody').replaceChildren();
  $('#empty').textContent = total ? '' : 'Add an expense to get started.';
  rows.forEach(e=>{
    const row = node($('tbody'),'tr');
    node(row,'td',e.date.slice(5));
    const cell = node(row,'td',e.provider);
    node(cell,'div',e.service);
    node(row,'td',money(e.cents));
    node(node(row,'td'),'button','Edit').onclick = () => edit(e);
  });
  $('#csv').disabled = !rows.length;
  $('#csv').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csvText(rows)],{type:'text/csv;charset=utf-8'}));
    a.download = (demo?'demo-':'')+'ai-costs-'+month+'.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  };
}
function edit(entry=null,budget=false) {
  const data = ledger();
  const dialog = $('#editor');
  const form = $('form');
  form.reset();
  $('fieldset').hidden = $('fieldset').disabled = budget;
  $('#title').textContent = (demo?'Demo · ':'')+(budget?'Budget for '+month:entry?'Edit expense':'Add expense');
  $('#provider').value = entry?.provider || '';
  $('#service').value = entry?.service || '';
  $('#date').value = entry?.date || month+'-'+(month===current?pad(now.getDate()):'01');
  $('#amountLabel').textContent = budget?'Monthly limit (USD)':'Cost (USD)';
  const cents = budget ? data.budgets[month] : entry?.cents;
  $('#amount').value = cents ? (cents/100).toFixed(2) : '';
  $('#remove').hidden = !cents;
  $('#remove').onclick = () => {
    if (!confirm(budget?'Remove this budget?':'Delete this expense?')) return;
    if (budget) delete data.budgets[month];
    else data.entries = data.entries.filter(e=>e!==entry);
    dialog.close();
    save();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const cents = Math.round($('#amount').valueAsNumber*100);
    if (budget) data.budgets[month] = cents;
    else {
      const row = {provider:$('#provider').value.trim(),service:$('#service').value.trim(),date:$('#date').value,cents};
      if (entry) Object.assign(entry,row);
      else data.entries.push(row);
      month = row.date.slice(0,7);
    }
    dialog.close();
    save();
  };
  dialog.showModal();
}
function shift(delta) {
  const date = new Date(month+'-01T12:00');
  date.setMonth(date.getMonth()+delta);
  if (date.getFullYear()<1000 || date.getFullYear()>9999) return;
  month = date.getFullYear()+'-'+pad(date.getMonth()+1);
  render();
}
$('#prev').onclick = () => shift(-1);
$('#next').onclick = () => shift(1);
$('#add').onclick = () => edit();
$('#budget').onclick = () => edit(null,true);
$('#cancel').onclick = () => $('#editor').close();
$('#mode').onclick = () => { demo = !demo; month = current; save(); };
$('#add').disabled = locked;
render();


