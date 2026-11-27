/* Token Radar's page: no framework, no network. All data comes from
   data.js (window.RADAR), written by main.ts from the same board the
   gate scores. The farm plan below is generated in the page from the
   row's own record (category, chains, TVL, age) by the same rules the
   program uses for board.json, so the steps a detail view shows are the
   steps the board carries. */
(function () {
  'use strict';
  var R = window.RADAR;
  if (!R) { document.body.textContent = 'Token Radar: data.js did not load.'; return; }

  var rows = R.rows; // [rank, slug, name, category, chains, tvl, change, age, implied, growthMult, ageMult, catMult, watch]
  var watchSet = {};
  rows.forEach(function (r) { if (r[12]) watchSet[r[1]] = true; });
  var bySlug = {};
  rows.forEach(function (r) { bySlug[r[1]] = r; });

  function money(n) {
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + Math.round(n);
  }
  function pct(n) {
    if (n === null || n === undefined) return '—';
    var s = (n > 0 ? '+' : '') + n.toFixed(1) + '%';
    return s;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---- the farm plan, same rules as the program's model ---- */
  function chainOf(chains) { return chains.length > 0 ? chains[0] : 'its main chain'; }
  function capitalFor(tvl) {
    if (tvl >= 5e9) return 250;
    if (tvl >= 1e9) return 150;
    if (tvl >= 1e8) return 100;
    return 50;
  }
  function holdDaysFor(age) {
    if (age === null || age === undefined) return 30;
    if (age < 180) return 60;
    if (age < 365) return 45;
    return 30;
  }
  function actionFor(name, cat, capital, chain) {
    var c = (cat || '').toLowerCase();
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) return 'Supply $' + capital + ' of USDC to ' + name + ' on ' + chain + ' and borrow a small amount against it to count as an active user.';
    if (c.indexOf('dex') >= 0 || c.indexOf('leveraged farm') >= 0) return 'Provide $' + capital + ' of liquidity to ' + name + '\'s largest pool on ' + chain + ' and keep the position in range.';
    if (c.indexOf('bridge') >= 0 || c.indexOf('cross chain') >= 0) return 'Bridge $' + capital + ' of USDC to ' + chain + ' through ' + name + ', then use the bridged funds once inside its app.';
    if (c.indexOf('staking') >= 0 || c.indexOf('restak') >= 0) return 'Stake $' + capital + ' of the chain\'s staking asset through ' + name + ' and hold the receipt token.';
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('basis') >= 0) return 'Deposit $' + capital + ' of USDC as margin on ' + name + ' and open one small hedged trade.';
    if (c.indexOf('prediction') >= 0) return 'Fund $' + capital + ' and place one position on a live market on ' + name + '.';
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0 || c.indexOf('yield aggregator') >= 0) return 'Deposit $' + capital + ' into a ' + name + ' vault on ' + chain + ' and hold the vault shares.';
    if (c.indexOf('yield') >= 0) return 'Deposit $' + capital + ' into ' + name + '\'s highest-TVL vault on ' + chain + ' and let the yield compound.';
    if (c.indexOf('stable') >= 0) return 'Mint or deposit $' + capital + ' of the stable asset through ' + name + ' on ' + chain + ' and hold it.';
    if (c.indexOf('rwa') >= 0) return 'Mint $' + capital + ' of the yield-bearing asset ' + name + ' issues on ' + chain + ' and hold it.';
    if (c.indexOf('insurance') >= 0) return 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy active.';
    if (c.indexOf('payment') >= 0) return 'Send one payment of $' + capital + ' through ' + name + ' on ' + chain + ' and keep the receipt.';
    if (c.indexOf('governance') >= 0) return 'Lock $' + capital + ' of assets in ' + name + '\'s governance vault on ' + chain + ' and vote once.';
    if (c.indexOf('chain') >= 0) return 'Bridge $' + capital + ' to ' + name + '\'s chain and use one of its native apps.';
    if (c.indexOf('index') >= 0) return 'Buy $' + capital + ' of the ' + name + ' index on ' + chain + ' and hold the shares.';
    if (c.indexOf('locker') >= 0) return 'Lock $' + capital + ' of tokens in ' + name + ' on ' + chain + ' for the shortest term it offers.';
    if (c.indexOf('privacy') >= 0) return 'Run one private transaction of $' + capital + ' through ' + name + ' on ' + chain + '.';
    return 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
  }
  function farmSteps(row) {
    var name = row[2], cat = row[3], chains = row[4], tvl = row[5], age = row[7];
    var chain = chainOf(chains);
    var capital = capitalFor(tvl);
    var hold = holdDaysFor(age);
    var action = actionFor(name, cat, capital, chain);
    var steps = [
      { text: 'Use a fresh wallet that holds only the funds you plan to farm, and keep its seed phrase offline.', cost: 'under $3 of gas for the first transaction', time: '5 minutes' },
      { text: action, cost: '$' + capital + ' of capital and about $' + (capital >= 150 ? 8 : 4) + ' of gas', time: '15 minutes to set up' },
      { text: 'Do one qualifying action each week, such as a deposit, a borrow, a swap or a vote.', cost: 'about $2 of gas a week', time: '10 minutes a week' },
      { text: 'Hold the position for at least ' + hold + ' days so the activity is counted in more than one snapshot.', cost: 'the $' + capital + ' stays in the position', time: hold + ' days' },
      { text: 'Before you withdraw, open the protocol\'s own points or rewards page and claim only from the link it publishes.', cost: 'no fee to check, and never pay to claim', time: '10 minutes' },
      { text: 'Write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.', cost: 'nothing but the log', time: '5 minutes' }
    ];
    return steps.map(function (s) {
      var out = s.text + ' Cost: ' + s.cost + '. Time: ' + s.time + '.';
      if (out.length > 600) out = out.slice(0, 596) + '...';
      if (out.length < 20) out += ' Hold the position and check the protocol\'s own page.';
      return out;
    });
  }

  /* ---- header ---- */
  document.getElementById('meta').innerHTML =
    'Snapshot <b>' + esc(R.as_of) + '</b> · ' + R.board_size + ' ranked · ' +
    R.watchlist_size + ' watchlist · ' + R.early_size + ' early finds · model <b>' + esc(R.model_version) + '</b>';
  document.getElementById('asof').textContent = R.as_of;
  var mults = Object.keys(R.multiples).map(function (k) { return [k || '(no category)', R.multiples[k]]; });
  mults.sort(function (a, b) { return b[1] - a[1]; });
  document.getElementById('mults').innerHTML =
    '<span class="chip">market median <b>×' + R.global_multiple.toFixed(3) + '</b></span>' +
    mults.map(function (m) { return '<span class="chip">' + esc(m[0]) + ' <b>×' + m[1].toFixed(3) + '</b></span>'; }).join('');

  /* ---- filters ---- */
  var cats = {}, chains = {};
  rows.forEach(function (r) {
    if (r[3]) cats[r[3]] = true;
    r[4].forEach(function (c) { chains[c] = true; });
  });
  var catSel = document.getElementById('cat');
  Object.keys(cats).sort().forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o);
  });
  var chainSel = document.getElementById('chain');
  Object.keys(chains).sort().forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = c; chainSel.appendChild(o);
  });

  var maxImplied = rows.length ? rows[0][8] : 1;
  var tbody = document.getElementById('rows');
  var countEl = document.getElementById('count');
  var detail = document.getElementById('detail');

  function visibleRows() {
    var q = document.getElementById('q').value.trim().toLowerCase();
    var cat = catSel.value, chain = chainSel.value, scope = document.getElementById('scope').value;
    var sort = document.getElementById('sort').value;
    var list = rows.filter(function (r) {
      if (q && r[2].toLowerCase().indexOf(q) < 0 && r[1].toLowerCase().indexOf(q) < 0) return false;
      if (cat && r[3] !== cat) return false;
      if (chain && r[4].indexOf(chain) < 0) return false;
      if (scope === 'watchlist' && !r[12]) return false;
      if (scope === 'early' && r[12]) return false;
      return true;
    });
    var by = {
      rank: function (a, b) { return a[0] - b[0]; },
      implied: function (a, b) { return b[8] - a[8]; },
      tvl: function (a, b) { return b[5] - a[5]; },
      growth: function (a, b) { return (b[6] === null ? -1e9 : b[6]) - (a[6] === null ? -1e9 : a[6]); },
      age: function (a, b) { return (b[7] === null ? -1 : b[7]) - (a[7] === null ? -1 : a[7]); }
    }[sort] || function (a, b) { return a[0] - b[0]; };
    return list.sort(by);
  }

  function renderBoard() {
    var list = visibleRows();
    countEl.textContent = list.length + ' of ' + rows.length + ' ranked protocols shown';
    tbody.innerHTML = list.map(function (r) {
      var chg = r[6];
      var chgCls = chg === null ? '' : (chg >= 0 ? 'up' : 'down');
      var chgTxt = chg === null ? '—' : pct(chg);
      var chainTxt = r[4].slice(0, 2).join(', ') + (r[4].length > 2 ? ' +' + (r[4].length - 2) : '');
      var w = Math.max(2, Math.round((r[8] / maxImplied) * 100));
      return '<tr data-slug="' + esc(r[1]) + '">' +
        '<td class="rank">' + r[0] + '</td>' +
        '<td><span class="name">' + esc(r[2]) + '</span>' + (r[12] ? '<span class="tag-watch">WATCHLIST</span>' : '') + '<br><span class="slug">' + esc(r[1]) + '</span></td>' +
        '<td class="cat">' + esc(r[3] || '—') + '</td>' +
        '<td class="chains">' + esc(chainTxt) + '</td>' +
        '<td class="num">' + money(r[5]) + '</td>' +
        '<td class="num ' + chgCls + '">' + chgTxt + '</td>' +
        '<td class="num">' + (r[7] === null ? '—' : r[7] + 'd') + '</td>' +
        '<td class="num">' + money(r[8]) + '<div class="bar"><i style="width:' + w + '%"></i></div></td>' +
        '<td>6 steps</td></tr>';
    }).join('');
  }

  function openDetail(slug) {
    var r = bySlug[slug];
    if (!r) return;
    document.querySelectorAll('#rows tr').forEach(function (tr) { tr.classList.toggle('sel', tr.getAttribute('data-slug') === slug); });
    document.getElementById('d-name').textContent = '#' + r[0] + ' ' + r[2];
    document.getElementById('d-sub').textContent = r[1] + ' · ' + (r[3] || 'no category') + ' · ' + (r[4].join(', ') || 'no chain') + (r[12] ? ' · on the watchlist' : ' · early find');
    var factors = [
      ['TVL', money(r[5]), 'the snapshot\'s figure'],
      ['Category multiple', '×' + r[11].toFixed(3), R.multiples[r[3] || ''] !== undefined ? (r[3] + ' median, winsorised and shrunk') : 'market median — fewer than 3 live comparables'],
      ['Growth ×', '×' + r[9].toFixed(2), r[6] === null ? 'no 7-day change reported' : pct(r[6]) + ' over 7 days'],
      ['Age ×', '×' + r[10].toFixed(2), r[7] === null ? 'age unknown, counted as 365 days' : r[7] + ' days since listing'],
      ['Implied value', money(r[8]), 'TVL × multiple × growth × age']
    ];
    document.getElementById('d-break').innerHTML = factors.map(function (f) {
      return '<div class="factor"><div class="k">' + esc(f[0]) + '</div><div class="v">' + esc(f[1]) + '</div><div class="n">' + esc(f[2]) + '</div></div>';
    }).join('');
    document.getElementById('d-steps').innerHTML = farmSteps(r).map(function (s) {
      var i = s.indexOf(' Cost: ');
      var main = i >= 0 ? s.slice(0, i) : s;
      var tail = i >= 0 ? s.slice(i + 1) : '';
      return '<li>' + esc(main) + (tail ? ' <span class="cost">' + esc(tail) + '</span>' : '') + '</li>';
    }).join('');
    detail.hidden = false;
    if (location.hash !== '#' + slug) history.replaceState(null, '', '#' + slug);
    detail.scrollIntoView({ behavior: 'auto', block: 'nearest' });
  }

  function closeDetail() {
    detail.hidden = true;
    document.querySelectorAll('#rows tr').forEach(function (tr) { tr.classList.remove('sel'); });
    history.replaceState(null, '', location.pathname + location.search);
  }

  tbody.addEventListener('click', function (e) {
    var tr = e.target.closest('tr');
    if (tr) openDetail(tr.getAttribute('data-slug'));
  });
  document.getElementById('detail-close').addEventListener('click', closeDetail);
  ['q', 'cat', 'chain', 'scope', 'sort'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', renderBoard);
    document.getElementById(id).addEventListener('change', renderBoard);
  });

  /* ---- views ---- */
  var boardTable = document.getElementById('board');
  var liveTable = document.getElementById('live');
  var controls = document.getElementById('controls');
  function showView(v) {
    document.querySelectorAll('.view-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === v); });
    var isLive = v === 'live';
    boardTable.hidden = isLive;
    controls.hidden = isLive;
    countEl.hidden = isLive;
    detail.hidden = true;
    liveTable.hidden = !isLive;
    if (isLive) renderLive();
  }
  document.querySelectorAll('.view-btn').forEach(function (b) {
    b.addEventListener('click', function () { showView(b.getAttribute('data-view')); });
  });

  function renderLive() {
    document.getElementById('live-rows').innerHTML = R.live.map(function (r) {
      var mult = (r[5] && r[4]) ? (r[5] / r[4]) : null;
      var chg = r[6];
      return '<tr><td><span class="name">' + esc(r[1]) + '</span><br><span class="slug">' + esc(r[0]) + '</span></td>' +
        '<td class="cat">' + esc(r[2] || '—') + '</td>' +
        '<td class="chains">' + esc(r[3].slice(0, 2).join(', ')) + '</td>' +
        '<td class="num">' + money(r[4]) + '</td>' +
        '<td class="num">' + (r[5] === null ? '—' : money(r[5])) + '</td>' +
        '<td class="num ' + (chg === null ? '' : (chg >= 0 ? 'up' : 'down')) + '">' + (chg === null ? '—' : pct(chg)) + '</td>' +
        '<td class="num">' + (mult === null ? '—' : '×' + mult.toFixed(2)) + '</td></tr>';
    }).join('');
  }

  renderBoard();
  var hash = location.hash.slice(1);
  if (hash && bySlug[hash]) openDetail(hash);
})();
