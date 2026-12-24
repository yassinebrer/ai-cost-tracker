function summarize(entries, month) {
  const rows = entries.filter(e => e.date.startsWith(month + '-'))
    .sort((a,b) => b.date.localeCompare(a.date));
  const providers = new Map();
  const days = Array(new Date(+month.slice(0,4), +month.slice(5), 0).getDate()).fill(0);
  let total = 0;
  for (const e of rows) {
    total += e.cents;
    const day = Number(e.date.slice(-2));
    days[day-1] += e.cents;
    providers.set(e.provider, (providers.get(e.provider) || 0) + e.cents);
  }
  return {total, rows, days, providers: [...providers].sort((a,b) => b[1]-a[1])};
}

function csvText(rows) {
  function quote(value) {
    const safe = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"','""') + '"';
  }
  return ['Date,Provider,Service,USD', ...rows.map(e =>
    [e.date,quote(e.provider),quote(e.service),(e.cents/100).toFixed(2)].join(',')
  )].join('\r\n');
}
if (typeof module !== 'undefined') module.exports = {summarize,csvText};
