import test from 'node:test';
import assert from 'node:assert/strict';
import { decide, probeX402, checkPayee } from '../lib/index.mjs';

const ACC = '3okVZTaSqFtzNMZfbst1pyweWMQZBkgTWSp5fqnJTkDtxRLMYJ';
const reply = (status, json) => async () => ({ ok: status < 400, status, text: async () => JSON.stringify(json) });

test('decide: only MATCH pays; anything unknown is "not possible", never a pay', () => {
  assert.deepEqual(['MATCH', 'CLOSE_MATCH', 'NO_MATCH', 'UNVERIFIED'].map((v) => decide(v).action), ['pay', 'ask_human', 'refuse', 'ask_human']);
  assert.equal(decide('WAT').action, 'ask_human'); assert.equal(decide(undefined).outcome, 'not_possible');
});
test('checkPayee maps the API verdict', async () => {
  const r = await checkPayee({ payee: ACC, name: 'Acme ApS', api: 'http://api.test', fetchImpl: reply(200, { verdict: 'NO_MATCH', reasons: [] }) });
  assert.equal(r.outcome, 'no_match'); assert.equal(r.action, 'refuse');
});
test('probeX402 reads the 402 without paying and maps the decision', async () => {
  const r = await probeX402({ url: 'https://seller.test/x', name: 'Seller', api: 'http://api.test', fetchImpl: reply(200, { requires_payment: true, selected: { amount_ccd: '2', pay_to: ACC }, check: { verdict: 'UNVERIFIED', reasons: [] }, decision: { outcome: 'not_possible', action: 'ask_human' } }) });
  assert.equal(r.outcome, 'not_possible');
});
