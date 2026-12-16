// What the live ship log SAYS about each PR and about the merge count, kept
// apart from the fetch and the DOM so it can be tested without a browser
// (scripts/shiplog.test.js, `node --test`). The page loads this before the
// inline script that renders the ship log (index.html).
//
// Bridge (routers/public.py) may lag this file or lead it: the site and Bridge
// deploy independently. So every field added after the first version of the
// endpoint is optional here, and a payload without it renders exactly as the
// site did before.
(function (root) {
  'use strict';

  function isPrUrl(url) {
    return /^https:\/\/github\.com\//.test(url || '');
  }

  // Did the run open a PR? The public row carries no outcome text, but it does
  // carry pr_url, and the engine records pr_url only with the outcome that
  // reports the PR it opened (agentic_pipeline.py, record_outcome). So a row
  // with a GitHub PR link is a run whose outcome says a PR was opened.
  function prOpened(p) {
    return isPrUrl(p && p.pr_url);
  }

  // The state chip: { cls, label, title, prefix? }. `cls` is always one of the existing
  // chip styles (slog-merged / slog-open / slog-closed).
  //   merged  -> "Merged", or "Merged · assisted" when a person pushed a fix-up
  //              commit onto the agent's branch before it merged (SVE-178)
  //   closed  -> "Closed"
  //   open    -> "In review" (SVE-180)
  //   null    -> "In review" if the run opened a PR (Bridge has not yet seen it
  //              merge or close), otherwise a neutral dash
  function chip(p) {
    var state = p && p.pr_state;
    if (state === 'merged') {
      if (p.assisted === true) {
        // `prefix` is dropped at phone width (index.html, .slog-pre), where
        // the full label would squeeze the PR title to a few characters.
        return {
          cls: 'slog-merged',
          label: 'Merged · assisted',
          prefix: 'Merged · ',
          title: 'Merged after a person pushed a fix-up commit to the agent’s branch',
        };
      }
      return { cls: 'slog-merged', label: 'Merged', title: '' };
    }
    if (state === 'closed') return { cls: 'slog-closed', label: 'Closed', title: 'Closed without merging' };
    if (state === 'open' || (state == null && prOpened(p))) {
      return { cls: 'slog-open', label: 'In review', title: 'PR open, awaiting review' };
    }
    return { cls: 'slog-closed', label: '—', title: 'State not known' };
  }

  // "(11 clean, 2 human-assisted)" for the merged tile, or '' when Bridge does
  // not send the split yet. Merges Bridge has not classified are named, never
  // folded into clean.
  function mergedSplit(s) {
    if (!s || typeof s.merged_clean !== 'number' || typeof s.merged_assisted !== 'number') return '';
    var parts = [s.merged_clean + ' clean', s.merged_assisted + ' human-assisted'];
    var rest = (typeof s.merged_runs === 'number' ? s.merged_runs : 0) - s.merged_clean - s.merged_assisted;
    if (rest > 0) parts.push(rest + ' not yet checked');
    return '(' + parts.join(', ') + ')';
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // How much of the record the headline covers. Bridge sends one of two shapes:
  //   all time (current): { since: '2026-08-06', ... } -> 'since Aug 2026'
  //   a window (older):   { window_days: 90 }           -> 'last 90 days'
  // Read straight off the 'YYYY-MM' text, never through Date, so no visitor's
  // time zone can move the first run into the month before. Anything else
  // (a missing or malformed field) gives '' and the label simply omits it,
  // so the page can never print "last null days".
  function recordSpan(d) {
    var m = /^(\d{4})-(\d{2})-\d{2}/.exec((d && d.since) || '');
    if (m && +m[2] >= 1 && +m[2] <= 12) return 'since ' + MONTHS[+m[2] - 1] + ' ' + m[1];
    var days = d && d.window_days;
    if (typeof days === 'number' && days > 0) return 'last ' + days + ' days';
    return '';
  }

  // "of agent runs merged (16 of 37, since Aug 2026)".
  function rateLabel(s, d) {
    var span = recordSpan(d);
    return 'of agent runs merged (' + s.merged_runs + ' of ' + s.terminal_runs + (span ? ', ' + span : '') + ')';
  }

  // "PRs merged into TideLog since Aug 2026 (13 clean, 3 human-assisted)".
  // Takes the payload; a bare number is still read as window_days, for a
  // cached index.html that predates this file.
  function mergedLabel(s, d) {
    if (typeof d === 'number') d = { window_days: d };
    var split = mergedSplit(s);
    var span = recordSpan(d);
    // A window reads "…, last 90 days" (as it always did); a start date reads "… since Aug 2026".
    var sep = span.indexOf('since ') === 0 ? ' ' : ', ';
    var label = 'PRs merged into TideLog' + (span ? sep + span : '');
    return label + (split ? ' ' + split : '');
  }

  var api = {
    chip: chip,
    isPrUrl: isPrUrl,
    mergedLabel: mergedLabel,
    mergedSplit: mergedSplit,
    prOpened: prOpened,
    rateLabel: rateLabel,
    recordSpan: recordSpan,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ShiplogView = api;
})(this);
