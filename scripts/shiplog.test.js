// node --test scripts/shiplog.test.js — the ship log's labels (site/shiplog.js).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const view = require('../site/shiplog.js');

const PR = 'https://github.com/shipvane/tidelog/pull/68';

test('SVE-180: an open PR reads "In review" in the open style', () => {
  assert.deepEqual(
    [view.chip({ pr_state: 'open', pr_url: PR }).label, view.chip({ pr_state: 'open', pr_url: PR }).cls],
    ['In review', 'slog-open'],
  );
});

test('SVE-180: an unreconciled PR reads "In review" when the run opened one', () => {
  const c = view.chip({ pr_state: null, pr_url: PR });
  assert.equal(c.label, 'In review');
  assert.equal(c.cls, 'slog-open');
});

test('SVE-180: no state and no PR is a neutral dash, never "Unknown"', () => {
  for (const p of [{ pr_state: null }, { pr_state: null, pr_url: 'javascript:alert(1)' }, {}]) {
    const c = view.chip(p);
    assert.equal(c.label, '—');
    assert.equal(c.cls, 'slog-closed');
  }
});

test('merged and closed are unchanged', () => {
  assert.equal(view.chip({ pr_state: 'merged', pr_url: PR }).label, 'Merged');
  assert.equal(view.chip({ pr_state: 'merged', pr_url: PR }).cls, 'slog-merged');
  assert.equal(view.chip({ pr_state: 'closed', pr_url: PR }).label, 'Closed');
  assert.equal(view.chip({ pr_state: 'closed', pr_url: PR }).cls, 'slog-closed');
});

test('SVE-178: an assisted merge is marked; clean and unclassified are plain "Merged"', () => {
  const a = view.chip({ pr_state: 'merged', pr_url: PR, assisted: true });
  assert.equal(a.label, 'Merged · assisted');
  assert.equal(a.cls, 'slog-merged');
  assert.ok(a.title);
  // The phone-width short form is what is left once the prefix is hidden.
  assert.equal(a.label.slice(a.prefix.length), 'assisted');
  assert.equal(view.chip({ pr_state: 'merged', assisted: false }).label, 'Merged');
  assert.equal(view.chip({ pr_state: 'merged', assisted: null }).label, 'Merged');
  assert.equal(view.chip({ pr_state: 'merged' }).label, 'Merged'); // older Bridge
});

test('SVE-178: the merged tile shows the split', () => {
  const s = { merged_runs: 13, merged_clean: 11, merged_assisted: 2 };
  assert.equal(view.mergedLabel(s, 90), 'PRs merged into TideLog, last 90 days (11 clean, 2 human-assisted)');
});

test('SVE-178: merges Bridge has not classified are named, not counted clean', () => {
  const s = { merged_runs: 13, merged_clean: 0, merged_assisted: 0 };
  assert.equal(view.mergedSplit(s), '(0 clean, 0 human-assisted, 13 not yet checked)');
});

test('SVE-178: a Bridge without the split renders the label as before', () => {
  assert.equal(view.mergedLabel({ merged_runs: 13 }, 90), 'PRs merged into TideLog, last 90 days');
  assert.equal(view.mergedLabel({ merged_runs: 13, merged_clean: 11 }, 90), 'PRs merged into TideLog, last 90 days');
  assert.equal(view.mergedLabel(undefined, 90), 'PRs merged into TideLog, last 90 days');
});
