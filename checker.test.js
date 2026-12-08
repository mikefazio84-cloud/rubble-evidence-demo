const test = require('node:test');
const assert = require('node:assert/strict');
const {checkCitation} = require('./checker');
const {notice, cases} = require('./fixtures.json');
for (const fixture of cases) {
  test(fixture.label, () => assert.deepEqual(checkCitation(notice, fixture), fixture.expected));
}
for (const [name, changed, expected] of [
  ['an invented quote', {quote:'A lender closed the plant.'}, ['QUOTE_NOT_FOUND']],
  ['an unknown document', {source:'MQ-OPS-09'}, ['UNKNOWN_SOURCE']],
  ['a filing after the cutoff', {cutoff:'2099-04-06T16:04:00Z'}, ['SOURCE_TOO_LATE']],
  ['an invalid time', {cutoff:'unavailable'}, ['INVALID_TIME']],
  ['a filing exactly at the cutoff', {cutoff:notice.available}, []]
]) {
  test(name, () => assert.deepEqual(checkCitation(notice,{...cases[0],...changed}),expected));
}
test('known limit: changing the claim alone does not change the citation check', () => {
  const changed = {...cases[0],claim:cases[2].claim};
  assert.deepEqual(checkCitation(notice,changed),[]);
  assert.equal(cases[2].human,'Unsupported conclusion');
});
