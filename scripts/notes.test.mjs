import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readNotes, agentView, markHighlights } from '../src/utils/notes.ts';

const body = `Scores **0.87 Dice**[^dice]. Plain **bold**. **Six of 53**[^limit-judge] fail.

[^dice]: Same split. [Code](https://x.y)
[^limit-judge]: Still fails the judge.`;

test('reads claim, note text and limit flag', () => {
  assert.deepEqual(readNotes(body), [
    { id: 'dice', claim: '0.87 Dice', text: 'Same split. Code (https://x.y)', limit: false },
    { id: 'limit-judge', claim: 'Six of 53', text: 'Still fails the judge.', limit: true },
  ]);
});

test('no body or no notes gives an empty list', () => {
  assert.deepEqual(readNotes(undefined), []);
  assert.deepEqual(readNotes('Plain **bold**.'), []);
});

test('agentView drops empty and housekeeping fields, adds claims', () => {
  const data = { title: 'T', githubUrl: '', steps: [], role: undefined, order: 1, isPublished: true };
  assert.deepEqual(agentView(data, readNotes(body)), {
    title: 'T',
    claims: [
      { says: '0.87 Dice', note: 'Same split. Code (https://x.y)' },
      { says: 'Six of 53', note: 'Still fails the judge.', limit: true },
    ],
  });
  assert.deepEqual(agentView({ title: 'T' }, []), { title: 'T' });
});

test('a footnote after plain text is a note without a claim', () => {
  const plain = 'The **LangGraph** pipeline can fail.[^Limit-x] So can **this**[^y]: often.\n\n[^Limit-x]: Sometimes.\n[^y]: Why.';
  const notes = readNotes(plain);
  assert.deepEqual(notes, [
    { id: 'limit-x', claim: '', text: 'Sometimes.', limit: true },
    { id: 'y', claim: 'this', text: 'Why.', limit: false },
  ]);
  assert.deepEqual(agentView({}, notes), {
    claims: [{ note: 'Sometimes.', limit: true }, { says: 'this', note: 'Why.' }],
  });
});

test('only bold text directly before a footnote mark is highlighted', () => {
  const mark = (id) => `<sup><a href="#user-content-fn-${id}" id="r" data-footnote-ref>1</a></sup>`;
  assert.equal(
    markHighlights(`<strong>a</strong> b${mark('x')} <strong>c <em>d</em></strong>${mark('x')} <strong>e</strong>${mark('limit-x')}`),
    `<strong>a</strong> b${mark('x')} <strong class="highlight">c <em>d</em></strong>${mark('x')} <strong class="highlight limit">e</strong>${mark('limit-x')}`,
  );
});
