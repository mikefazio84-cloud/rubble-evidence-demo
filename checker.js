// A standalone portfolio example. Also embedded verbatim in the offline demo.
function checkCitation(notice, response) {
  const issues = [];
  const source = String(response.source || '').trim();
  const quote = String(response.quote || '').trim();
  if (!source) issues.push('MISSING_SOURCE');
  else if (source !== notice.id) issues.push('UNKNOWN_SOURCE');
  if (!quote) issues.push('MISSING_QUOTE');
  else if (!notice.text.includes(quote)) issues.push('QUOTE_NOT_FOUND');
  const cutoff = Date.parse(response.cutoff);
  const available = Date.parse(notice.available);
  if (!Number.isFinite(cutoff) || !Number.isFinite(available)) issues.push('INVALID_TIME');
  else if (available > cutoff) issues.push('SOURCE_TOO_LATE');
  return issues;
}
if (typeof module !== 'undefined') module.exports = { checkCitation };
