// These views use only the records delivered to the public site.
const names = new Map(Object.entries({
  DAR:'Darling Ingredients', TFIN:'Triumph Financial', AAL:'American Airlines', NVDA:'NVIDIA', NKE:'Nike'
}));
for (const item of companyNews) names.set(item.ticker, item.company);
const lookupBox = document.getElementById('lookup-result');
const symbolBox = document.getElementById('symbol');
const dateFormat = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'});
const dayTitle = day => dateFormat.format(new Date(day + 'T12:00:00Z'));
const pct = number => number.toFixed(2) + '%';
const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const stockLink = ticker => '#today/' + encodeURIComponent(ticker);
const paperActions = {
  purchased:'Rubble made a paper purchase.', passed:'Rubble reviewed the stock and passed.',
  missed:'Rubble missed the decision deadline.', selected:'Rubble selected the stock. A purchase has yet to appear in the public record.',
  alreadyHeld:'Rubble already held the stock and skipped a second purchase.'
};
const recordsFor = ticker => paperExamples.filter(row => row.ticker === ticker);
const newsFor = ticker => companyNews.filter(item => item.ticker === ticker).sort((a,b) => b.day.localeCompare(a.day));
function articleLink(item) {
  const url = new URL(item.source);
  return url.protocol === 'https:' ? '<a href="' + esc(url.href) + '" target="_blank" rel="noopener">Read the company announcement ↗</a>' : '';
}
function eventCard(item, includeRecord) {
  const record = includeRecord && recordsFor(item.ticker)[0];
  let status = '', link = '';
  if (includeRecord) {
    status = record
      ? 'Example decision · ' + dayTitle(record.reviewed) + '. ' + decisionSummary(record)
      : '';
    if (record) link = '<a href="' + stockLink(item.ticker) + '">See the stock record →</a>';
  }
  return '<article class="market-item"><div class="meta">' + esc(item.ticker) + ' · ' + dayTitle(item.day) +
    '</div><h3>' + esc(item.headline) + '</h3><p>' + esc(item.detail) + '</p>' +
    (status ? '<p class="news-status">' + status + '</p>' : '') +
    '<div class="item-links">' + articleLink(item) + link + '</div></article>';
}
function decisionSummary(row) {
  if (row.state === 'purchased') return 'Paper purchase on ' + dayTitle(row.entry) + '.';
  return paperActions[row.state];
}
function decisionReport(row) {
  const headings = {
    purchased: 'Rubble made a simulated purchase.',
    passed: 'Rubble reviewed the stock and passed.',
    selected: 'Rubble selected the stock for a simulated purchase.',
    alreadyHeld: 'Rubble kept its existing paper position.',
    missed: 'Rubble missed the decision deadline.'
  };
  let timing = 'Decision recorded ' + dayTitle(row.reviewed);
  if (row.state === 'purchased') timing += ' · Paper purchase on ' + dayTitle(row.entry);
  if (row.state === 'missed') timing = 'Missed deadline recorded ' + dayTitle(row.reviewed);
  let html = '<h3 class="decision-title">' + (headings[row.state] || 'Rubble recorded an update.') + '</h3><p class="meta">' + timing + '</p>';
  if (row.state === 'selected') html += '<p>The public record has no purchase date yet.</p>';
  if (row.state !== 'purchased') return html;
  if (!row.mark || !Number.isFinite(row.stock) || !Number.isFinite(row.spy)) {
    return html + '<p>A return comparison is not yet available for this purchase.</p>';
  }
  const gap = row.stock - row.spy;
  const signed = value => (value > 0 ? '+' : '') + pct(value);
  const difference = Math.abs(gap).toFixed(2);
  const comparison = difference === '0.00' ? 'Even with the S&amp;P 500 to two decimal places.'
    : difference + ' percentage points ' + (gap > 0 ? 'ahead of' : 'behind') + ' the S&amp;P 500.';
  return html + '<div class="decision-result"><p class="meta">Since paper purchase · through ' + dayTitle(row.mark) + '</p>' +
    '<dl><div><dt>' + esc(row.ticker) + ' paper return</dt><dd>' + signed(row.stock) + '</dd></div>' +
    '<div><dt>S&amp;P 500 (SPY)</dt><dd>' + signed(row.spy) + '</dd></div></dl><p>' + comparison + '</p></div>';
}
function relatedDecisionReports(directory, query) {
  const examples = paperExamples.filter(row => row.ticker !== query);
  const links = examples.map(row => {
    const name = displayName(row.ticker, directory[row.ticker]);
    const label = name === row.ticker ? name : name + ' (' + row.ticker + ')';
    const outcome = row.state === 'purchased' ? 'Paper purchase' : 'Passed';
    return '<p><a href="' + stockLink(row.ticker) + '">' + esc(label) + ' →</a> · ' + outcome + '</p>';
  });
  return '<div class="case-line"><h3>Explore the three example decisions</h3>' + links.join('') + '</div>';
}
function showSearch(raw) {
  const query = raw.trim().replace(/^\$/, '').trim();
  if (!query) { symbolBox.focus(); return; }
  const known = [...names].find(([t,n]) => t === query.toUpperCase() || n.toLowerCase() === query.toLowerCase());
  const hash = stockLink(known ? known[0] : query.toUpperCase());
  if (location.hash === hash) renderLookup(hash.slice(7)); else location.hash = hash;
}
document.getElementById('lookup').addEventListener('submit', e => { e.preventDefault(); showSearch(symbolBox.value); });
let lookupVersion = 0;
async function renderLookup(arg) {
  const request = ++lookupVersion;
  if (!arg) { lookupBox.hidden = true; symbolBox.value=''; return; }
  let query;
  try { query=decodeURIComponent(arg).trim().replace(/^\$/, '').toUpperCase().slice(0,80); } catch { query=''; }
  symbolBox.value=query;
  lookupBox.hidden=false;
  lookupBox.innerHTML='<p role="status">Opening the stock report…</p>';
  lookupBox.scrollIntoView({block:'start'});
  let directory={}, filing, directoryFailed=false;
  try { directory=await readReportFile('directory'); } catch { directoryFailed=true; }
  if (request!==lookupVersion) return;
  const direct = Object.hasOwn(directory,query);
  const matching = direct || !query ? [] : Object.entries(directory).filter(([t,n])=>n.toUpperCase().includes(query) || t.startsWith(query));
  const exactName = matching.find(([,n])=>n.toUpperCase()===query);
  const resolved = exactName || (matching.length===1?matching[0]:null);
  if (resolved && !names.has(query) && !recordsFor(query).length) { location.replace(stockLink(resolved[0])); return; }
  const listed=Object.hasOwn(directory,query);
  if (listed && /^[A-Z0-9]/.test(query)) {
    try { filing=(await readReportFile(query[0]))[query]; } catch { directoryFailed=true; }
  }
  if (request!==lookupVersion) return;
  const records=recordsFor(query), items=newsFor(query);
  const known=listed || records.length || items.length;
  const name=displayName(query,directory[query]);
  let content='<div class="report-brand"><svg viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><use href="#rubble-mark"></use></svg>' +
    '<span>RUBBLE<span class="brand-dot">.</span></span><span class="report-kind">Stock report</span></div>' +
    '<h2 tabindex="-1">'+esc(known && name!==query?name+' ('+query+')':query || 'Find a company')+'</h2>';
  if(known) {
    if(records.length) {
      content += decisionReport(records[0]);
    } else {
      content += '<p class="meta">This demo shows three example decisions. Other stock reports cover company filings and news.</p>';
    }
    if(filing) content+='<section class="filing-context"><h3>Company filing</h3>'+filingStory(filing[0],filing[1])+'</section>';
    if(items.length) content+='<h3 class="sectiontitle">Company news</h3>'+items.slice(0,2).map(item=>eventCard(item,false)).join('');
  } else if(matching.length) {
    content+='<p>Choose a company.</p>'+matching.slice(0,8).map(([t,n])=>'<p><a href="'+stockLink(t)+'">'+esc(displayName(t,n))+' ('+esc(t)+') →</a></p>').join('');
  } else if(!directoryFailed) {
    content+='<p>No matching company in this edition. Try a U.S. stock symbol or company name.</p>';
  }
  if(directoryFailed) content+='<p>The filing data could not load. <button type="button" class="subtle" id="retry-report">Try again</button></p>';

  if ((known || (!matching.length && !directoryFailed)) && !records.length) {
    content += relatedDecisionReports(directory, query);
  }
  lookupBox.innerHTML=content;
  lookupBox.querySelector('#retry-report')?.addEventListener('click',()=>renderLookup(arg));
  lookupBox.querySelector('h2').focus({preventScroll:true});
}
function replayGraph(points) {
  const values = points.flatMap(p => [p.stock, p.spy]);
  const step = Math.max(1, Math.ceil((Math.max(...values, 0) - Math.min(...values, 0)) / 5));
  const low = Math.floor(Math.min(...values, 0) / step) * step;
  const high = Math.max(low + step, Math.ceil(Math.max(...values, 0) / step) * step);
  const start = Date.parse(points[0].day);
  const duration = Math.max(1, Date.parse(points[points.length - 1].day) - start);
  const x = p => 2 + 96 * (Date.parse(p.day) - start) / duration;
  const y = value => 97 - 94 * (value - low) / (high - low);
  const coords = key => points.map(p => x(p).toFixed(3) + ',' + y(p[key]).toFixed(3)).join(' ');
  const stock = coords('stock');
  let grid = '', labels = '';
  for (let tick = low; tick <= high; tick += step) {
    const top = y(tick).toFixed(2) + '%';
    grid += '<line x1="2%" x2="98%" y1="' + top + '" y2="' + top + '" stroke="#363633" stroke-dasharray="2 6"/>';
    labels += '<span style="top:' + top + '">' + tick + '%</span>';
  }
  const shortDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'UTC'});
  const dates = [points[0], points[Math.floor(points.length / 2)], points[points.length - 1]].map(p =>
    '<span style="left:' + x(p) + '%">' + shortDate.format(new Date(p.day)) + '</span>').join('');
  return '<div class="chartplot"><svg width="100%" height="100%" role="img" aria-label="Collected replay and SPY returns over time. Daily percentages follow in the table.">' +
    grid + '<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">' +
    '<polygon points="2,97 ' + stock + ' 98,97" fill="var(--orange)" opacity=".075"/>' +
    '<polyline points="' + coords('spy') + '" vector-effect="non-scaling-stroke" fill="none" stroke="#b8b9b6" stroke-width="1.8" stroke-dasharray="5 6" stroke-linejoin="round"/>' +
    '<polyline points="' + stock + '" vector-effect="non-scaling-stroke" fill="none" stroke="var(--orange)" stroke-width="2.9" stroke-linejoin="round"/></svg></svg>' +
    '<div class="chartlabels">' + labels + '</div><div class="chartyears">' + dates + '</div></div>';
}
function featuredReplayCard(replay) {
  const points = replay.closes.map(([day, stock, spy]) => ({day, stock, spy}));
  const last = points[points.length - 1];
  const signed = value => (value > 0 ? '+' : '') + pct(value);
  const spread = last.stock - last.spy;
  const daily = points.map(p => '<tr><td>' + dayTitle(p.day) + '</td><td>' +
    signed(p.stock) + '</td><td>' + signed(p.spy) + '</td></tr>').join('');
  return '<article class="record-box"><h2>Highest return above SPY in the replay tests</h2><p>' + esc(replay.method) + ' · ' +
    'Original purchase dates · ' + replay.purchases + ' simulated purchases</p><div class="portfolio-card v1-card">' +
    '<div class="score-head"><div><div class="score-label"><i class="swatch"></i>Rubble replay return</div>' +
    '<div class="score-main ' + (last.stock < 0 ? 'loss' : 'gain') + '">' + signed(last.stock) + '</div>' +
    '<div class="score-date">' + dayTitle(points[0].day) + ' – ' + dayTitle(last.day) + '</div></div>' +
    '<div class="score-peer"><div class="score-label"><i class="swatch benchmark"></i>S&amp;P 500 (SPY)</div><div class="score-small">' + signed(last.spy) + '</div></div>' +
    '<div class="score-peer"><div class="score-label">Lead over SPY</div><div class="score-small">' + spread.toFixed(2) + ' points</div></div></div>' +
    replayGraph(points) + '<p class="panel-note">Rubble compared ' + replayComparison.count + ' versions using saved data, including tests with later purchases. R20 had the largest lead. Results ranged from ' + Math.abs(replayComparison.low).toFixed(2) + ' points behind SPY to ' + replayComparison.high.toFixed(2) + ' ahead. The middle result was ' + Math.abs(replayComparison.median).toFixed(2) + ' points ' + (replayComparison.median < 0 ? 'behind' : 'ahead of') + ' SPY. The tests cover different periods.</p></div>' +
    '<details><summary>See the replay’s daily returns</summary><div class="tablewrap"><table><thead><tr><th>Close</th><th>Rubble replay</th><th>SPY</th></tr></thead><tbody>' + daily + '</tbody></table></div></details></article>';
}
function pickReturn(value) {
  return (value > 0 ? '+' : '') + pct(value);
}
function replayTable() {
  const rows = replaySummaries.map(book => '<tr><th scope="row">' + esc(book.method) + '</th><td>' +
    book.count + '</td><td>' + book.beatSpy + '</td><td>' + pickReturn(book.stock) + '</td><td>' +
    pickReturn(book.spy) + '</td><td>' + dayTitle(book.end) + '</td></tr>').join('');
  return '<article class="record-box"><h2 id="replay-picks" tabindex="-1">Replay results by method</h2>' +
    '<p>These three tests cover 82 simulated purchases across 79 stocks. Each stock and its benchmark use the same holding period.</p>' +
    '<div class="tablewrap"><table><thead><tr><th>Method</th><th>Purchases</th><th>Beat SPY</th><th>Rubble return</th><th>SPY return</th><th>Through</th></tr></thead><tbody>' +
    rows + '</tbody></table></div></article>';
}
function renderDesk(){
  document.getElementById('examples').innerHTML='Example reports '+paperExamples.map(r =>
    '<a href="'+stockLink(r.ticker)+'">'+esc(r.ticker)+'</a>').join(' ');
  const latestNews=companyNews.slice().sort((a,b)=>b.day.localeCompare(a.day));
  const withDecision = latestNews.find(item => recordsFor(item.ticker).some(r => r.state === 'purchased'));
  const stories = withDecision ? [withDecision, ...latestNews.filter(item => item !== withDecision).slice(0,3)] : latestNews.slice(0,3);
  document.getElementById('market-list').innerHTML=stories.map(item=>eventCard(item,true)).join('');
  const marks=paperRecord.marks, latest=marks[marks.length-1];
  const complete = latest && latest.day === paperRecord.through && Number.isFinite(latest.stock) && Number.isFinite(latest.spy);
  const comparison = complete
    ? 'Since paper purchase, R40 returned ' + pickReturn(latest.stock) + ' on ' + paperRecord.funded +
      ' simulated ' + (paperRecord.funded === 1 ? 'purchase' : 'purchases') + '. The S&amp;P 500 fund returned ' + pickReturn(latest.spy) + ' over the same holding periods. ' + dayTitle(marks[0].day) + ' – ' + dayTitle(latest.day) + '.'
    : 'The tracker is waiting for closing prices to compare Rubble with the S&amp;P 500 fund.';
  const tr=(cells)=>'<tr>'+cells.map(s=>'<td>'+s+'</td>').join('')+'</tr>';
  const exampleRows = paperExamples.map(row => {
    const link = '<a href="' + stockLink(row.ticker) + '">' + esc(row.ticker) + '</a>';
    if (row.state === 'passed') return tr([link, 'Passed', dayTitle(row.reviewed), '—', '—']);
    return tr([link, 'Paper purchase', dayTitle(row.reviewed), pickReturn(row.priceMove.pct), pickReturn(row.stock)]);
  }).join('');
  const rows=marks.map(m=>tr([dayTitle(m.day),m.stock===null?'Unavailable':pct(m.stock),m.spy===null?'Unavailable':pct(m.spy)])).join('');
  const completeMarks=marks.filter(m=>m.stock!==null && m.spy!==null);
  let downside='';
  if(completeMarks.length && new Set(completeMarks.map(p=>p.capital)).size===1){
    let peak=1,fall=0;
    for(const m of completeMarks){const value=1+m.stock/100;peak=Math.max(peak,value);fall=Math.max(fall,100*(1-value/peak));}
    downside='<p>Largest drop from an earlier high across the recorded closes: '+pct(fall)+'.</p>';
  }
  document.getElementById('record-content').innerHTML=
    '<p><a href="#record/replays">Compare three replay methods →</a></p>' +
    '<article class="record-box"><h2>Forward paper results · R40</h2><p>' + comparison + '</p>' +
    '<h3>Three example decisions</h3><p>The account total includes every paper purchase. These examples show two purchases and a pass, with returns through Dec 4, 2026.</p>' +
    '<div class="tablewrap"><table><thead><tr><th>Report</th><th>Decision</th><th>Recorded</th><th>Since selection</th><th>Since paper purchase</th></tr></thead><tbody>'+exampleRows+'</tbody></table></div>' +
    '<p class="meta">R40 recorded its first public paper picks on Nov 28 and posted them on Dec 7 with results through Dec 4, 2026.</p>' +
    '<details><summary>See the daily figures and assumptions</summary><p>The three named examples were published after a delay of at least five days. The “Since selection” figures start at the decision day’s close, or the previous close if the market was closed. Tracking began '+dayTitle(paperRecord.firstTracked)+'. Each purchase puts $10,000 into the stock and $10,000 into SPY at their opening prices on the entry date. The first day’s result runs from the open to the close. Both returns are before fees and taxes.</p>'+
    downside+'<p>'+paperRecord.closed+' purchases have reached the end of their planned holding period. The tracker missed '+paperRecord.missed+' decision deadlines. This is an account-wide count.</p><p>Since tracking began, the market report missed '+paperRecord.gaps+' sessions'+(paperRecord.gapDays?.length?' ('+paperRecord.gapDays.map(dayTitle).join(' and ')+')':'')+'.</p>'+
    '<div class="tablewrap"><table><thead><tr><th>Close</th><th>Rubble</th><th>SPY</th></tr></thead><tbody>'+rows+'</tbody></table></div></details></article>' +
    featuredReplayCard(featuredReplay) + replayTable();
}
renderDesk();
