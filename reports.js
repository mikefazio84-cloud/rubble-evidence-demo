// Render company filings independently of any Rubble paper decision.
const reportFiles = new Map();
function readReportFile(file) {
  if (!reportFiles.has(file)) {
    const pending = fetch('reports/' + file + '.json?v=dec07-filings-2').then(response => {
      if (!response.ok) throw new Error('Report unavailable');
      return response.json();
    }).catch(error => {
      reportFiles.delete(file);
      throw error;
    });
    reportFiles.set(file, pending);
  }
  return reportFiles.get(file);
}
const shortNames = {NVDA:'NVIDIA', NKE:'Nike', AAPL:'Apple', MSFT:'Microsoft', TSLA:'Tesla'};
const displayName = (ticker, official) => shortNames[ticker] || names.get(ticker) || official || ticker;
function filingStory(cik, filing) {
  const companyURL = 'https://www.sec.gov/edgar/browse/?CIK=' + cik;
  if (!filing) return '<p>This company is in the SEC directory. Its sales and profit figures are unavailable in this edition.</p><a href="'+companyURL+'">See the company’s filings ↗</a>';
  const [end, filed, form, acc, unit, facts] = filing;
  const period = form === '10-Q' || form === '8-K earnings release' ? 'quarter' : 'year';
  const money = v => new Intl.NumberFormat('en-US',{style:'currency',currency:unit,currencyDisplay:unit==='USD'?'narrowSymbol':'code',notation:'compact',maximumSignificantDigits:3}).format(v);
  const direction = pair => !pair || pair[1] === null ? null : Math.sign(pair[0]-pair[1]);
  function change(pair) {
    if (!pair || pair[1] === null || pair[1]<=0 || pair[0]<0) return '';
    const delta = 100*(pair[0]-pair[1])/pair[1];
    if (!delta) return 'held steady';
    const amount=Math.abs(delta)<1?'less than 1%':Math.round(Math.abs(delta)).toLocaleString('en-US')+'%';
    return (delta>0?'rose ':'fell ')+amount;
  }
  function profitChange(pair) {
    if (!pair || pair[1] === null) return '';
    const [now,prior]=pair;
    if (now<0 && prior<0) return now>prior?'losses narrowed':now<prior?'losses grew':'losses held steady';
    if (now<0) return 'the company reported a loss';
    if (now>0 && prior<=0) return 'the company turned a profit';
    if (now===0) return 'the company broke even';
    return 'profit '+change(pair);
  }
  const sales=change(facts.sales), profit=profitChange(facts.profit);
  const roughlyTwice=pair=>pair && pair[1]>0 && pair[0]/pair[1]>2 && pair[0]/pair[1]<=2.1;
  let headline='What the company reported';
  if (roughlyTwice(facts.sales) && roughlyTwice(facts.profit)) headline='Sales and profit both more than doubled from a year earlier';
  else if (sales && profit) headline='Sales '+sales+(direction(facts.sales)*direction(facts.profit)<0?', but ':' and ')+profit;
  else if (profit) headline=profit;
  else if (sales) headline='Sales '+sales;
  const labels={sales:'Sales',profit:'Net profit or loss',cash:'Cash from operations'};
  const evidence = Object.keys(labels).filter(key=>facts[key]).map(key=>{
    const [current, prior] = facts[key];
    return '<tr><th scope="row">'+labels[key]+'</th><td>'+money(current)+'</td><td>'+(prior===null?'Unavailable':money(prior))+'</td></tr>';
  }).join('');
  const factsText=[];
  if (facts.sales) {
    const [value,prior]=facts.sales;
    factsText.push('Sales totaled '+money(value)+(prior===null?'':' compared with '+money(prior)+' a year earlier')+'.');
  }
  if (facts.profit) {
    const [value,prior]=facts.profit;
    factsText.push('The company '+(value>=0?'earned ':'lost ')+money(Math.abs(value))+
      (prior===null?'':', compared with '+(prior>=0?'a profit of ':'a loss of ')+money(Math.abs(prior))+' a year earlier')+'.');
  }
  if (facts.cash) {
    const [now,prior]=facts.cash;
    const cashAmount=value=>(value<0?'used ':'generated ')+money(Math.abs(value));
    const compare=prior===null?'':Math.sign(now)===Math.sign(prior)
      ? ', compared with '+money(Math.abs(prior))+' a year earlier'
      : ', after the business '+cashAmount(prior)+' a year earlier';
    factsText.push('The business '+cashAmount(now)+' in cash from operations'+compare+'.');
  }
  const isRelease=form==='8-K earnings release';
  const url='https://www.sec.gov/Archives/edgar/data/'+cik+'/'+acc.replaceAll('-','')+'/'+(filing[6] || acc+'-index.htm');
  const sourceLabel=isRelease?'Read the earnings release':'Read the company filing';
  const edition=(cik===1045810 || cik===320187) ? '' : ' Figures come from the Aug 7, 2026 filing archive.';
  const proofDate=(isRelease?'Earnings release · ':'Filed ')+dayTitle(filed);
  return '<p class="report-period">'+period[0].toUpperCase()+period.slice(1)+' ended '+dayTitle(end)+' · '+proofDate+'</p><h3 class="report-headline">'+headline[0].toUpperCase()+headline.slice(1)+'.</h3><p class="report-lead">'+factsText.join(' ')+'</p>'+
    '<p><a href="'+url+'" target="_blank" rel="noopener">'+sourceLabel+' ↗</a></p><details class="report-proof"><summary>Compare the figures</summary><table><thead><tr><th>Reported figure</th><th>This '+period+'</th><th>A year earlier</th></tr></thead><tbody>'+evidence+'</tbody></table>'+
    '<p>Amounts rounded.'+edition+' '+esc(form)+' · <a href="'+companyURL+'" target="_blank" rel="noopener">Check for newer filings ↗</a></p></details>';

}
