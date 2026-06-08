// @ts-check
/**
 * Renders the personalized QA dashboard as a single self-contained HTML string.
 * No external assets / CDNs — everything (styles, SVG charts, interactivity)
 * is inlined so the file can be opened directly or published as a static page.
 *
 * @param {any} summary
 * @param {Array<any>} results
 * @returns {string}
 */
export function renderDashboard(summary, results) {
  const fmtMs = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`);
  const overallOk = summary.failed === 0;

  const donut = donutChart(summary.passed, summary.failed, summary.skipped);
  const areaBars = areaBreakdown(summary.byArea);
  const slowestRows = summary.slowest
    .map(
      (s) => `<tr><td>${esc(s.title)}</td><td><span class="pill ${s.area === 'API' ? 'pill-api' : 'pill-e2e'}">${s.area}</span></td><td class="num">${fmtMs(s.duration)}</td></tr>`
    )
    .join('');

  const rows = results
    .slice()
    .sort((a, b) => (a.ok === b.ok ? 0 : a.ok ? 1 : -1))
    .map((r) => {
      const statusClass =
        r.status === 'passed' ? 'ok' : r.status === 'skipped' ? 'skip' : 'fail';
      const icon = r.status === 'passed' ? '✓' : r.status === 'skipped' ? '–' : '✕';
      const tags = (r.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join(' ');
      const err = r.error
        ? `<tr class="err-row" data-area="${r.area}" data-status="${statusClass}"><td colspan="5"><pre>${esc(r.error)}</pre></td></tr>`
        : '';
      return `<tr class="t-row ${statusClass}" data-area="${r.area}" data-status="${statusClass}">
        <td class="status-cell ${statusClass}">${icon}</td>
        <td><div class="t-title">${esc(r.title)}</div><div class="t-sub">${esc(r.suite)} · ${esc(r.location)} ${tags}</div></td>
        <td><span class="pill ${r.area === 'API' ? 'pill-api' : 'pill-e2e'}">${r.area}</span></td>
        <td class="num">${fmtMs(r.duration)}${r.retry ? ` <span class="flaky">↻${r.retry}</span>` : ''}</td>
        <td class="num">${esc(r.status)}</td>
      </tr>${err}`;
    })
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>ServeRest QA Dashboard</title>
<style>
  :root{
    --bg:#0d1117;--panel:#161b22;--panel2:#1c2129;--border:#2d333b;
    --text:#e6edf3;--muted:#8b949e;--ok:#3fb950;--fail:#f85149;--skip:#d29922;
    --api:#58a6ff;--e2e:#bc8cff;--accent:#2f81f7;
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
  .wrap{max-width:1100px;margin:0 auto;padding:32px 20px 64px}
  header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:8px}
  h1{font-size:22px;margin:0;display:flex;align-items:center;gap:10px}
  .subtitle{color:var(--muted);font-size:13px;margin:0 0 24px}
  .badge{font-size:12px;padding:4px 12px;border-radius:999px;font-weight:600}
  .badge.pass{background:rgba(63,185,80,.15);color:var(--ok);border:1px solid rgba(63,185,80,.4)}
  .badge.failbadge{background:rgba(248,81,73,.15);color:var(--fail);border:1px solid rgba(248,81,73,.4)}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:22px}
  .card{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:18px}
  .card .k{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.04em}
  .card .v{font-size:28px;font-weight:700;margin-top:6px}
  .v.ok{color:var(--ok)} .v.fail{color:var(--fail)} .v.skip{color:var(--skip)}
  .two{display:grid;grid-template-columns:300px 1fr;gap:14px;margin-bottom:22px}
  @media(max-width:760px){.two{grid-template-columns:1fr}}
  .panel{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:20px}
  .panel h2{font-size:14px;margin:0 0 16px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
  .donut-wrap{display:flex;align-items:center;gap:20px}
  .legend{display:flex;flex-direction:column;gap:8px;font-size:13px}
  .legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:8px;vertical-align:middle}
  .bar{margin-bottom:14px}
  .bar .bl{display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px}
  .track{height:8px;background:var(--panel2);border-radius:6px;overflow:hidden;display:flex}
  .track .seg-ok{background:var(--ok)} .track .seg-fail{background:var(--fail)} .track .seg-skip{background:var(--skip)}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{text-align:left;color:var(--muted);font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.03em;padding:8px 10px;border-bottom:1px solid var(--border)}
  td{padding:10px;border-bottom:1px solid var(--border);vertical-align:top}
  .num{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
  .t-title{font-weight:600}
  .t-sub{color:var(--muted);font-size:12px;margin-top:2px}
  .status-cell{font-weight:800;text-align:center;width:34px}
  .status-cell.ok{color:var(--ok)} .status-cell.fail{color:var(--fail)} .status-cell.skip{color:var(--skip)}
  .pill{font-size:11px;padding:2px 9px;border-radius:999px;font-weight:600}
  .pill-api{background:rgba(88,166,255,.15);color:var(--api)}
  .pill-e2e{background:rgba(188,140,255,.15);color:var(--e2e)}
  .tag{font-size:11px;color:var(--accent);margin-left:4px}
  .flaky{color:var(--skip);font-size:11px}
  .err-row pre{margin:0;background:#0a0c10;border:1px solid var(--border);border-left:3px solid var(--fail);border-radius:6px;padding:12px;color:#ffa198;font-size:12px;white-space:pre-wrap;overflow-x:auto}
  .filters{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}
  .filters button{background:var(--panel2);border:1px solid var(--border);color:var(--text);padding:6px 14px;border-radius:999px;cursor:pointer;font-size:12px}
  .filters button.active{background:var(--accent);border-color:var(--accent);color:#fff}
  footer{color:var(--muted);font-size:12px;text-align:center;margin-top:36px}
  a{color:var(--accent);text-decoration:none}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>🎭 ServeRest QA Dashboard</h1>
    <span class="badge ${overallOk ? 'pass' : 'failbadge'}">${overallOk ? '● ALL PASSING' : '● FAILURES DETECTED'}</span>
  </header>
  <p class="subtitle">Playwright E2E + API suite · generated ${new Date(summary.generatedAt).toLocaleString()} · wall clock ${fmtMs(summary.wallClock)}</p>

  <div class="grid">
    <div class="card"><div class="k">Total</div><div class="v">${summary.total}</div></div>
    <div class="card"><div class="k">Passed</div><div class="v ok">${summary.passed}</div></div>
    <div class="card"><div class="k">Failed</div><div class="v ${summary.failed ? 'fail' : ''}">${summary.failed}</div></div>
    <div class="card"><div class="k">Skipped</div><div class="v ${summary.skipped ? 'skip' : ''}">${summary.skipped}</div></div>
    <div class="card"><div class="k">Pass rate</div><div class="v ${summary.passRate === 100 ? 'ok' : ''}">${summary.passRate}%</div></div>
    <div class="card"><div class="k">Flaky</div><div class="v ${summary.flaky ? 'skip' : ''}">${summary.flaky}</div></div>
  </div>

  <div class="two">
    <div class="panel">
      <h2>Outcome</h2>
      <div class="donut-wrap">
        ${donut}
        <div class="legend">
          <div><i style="background:var(--ok)"></i>Passed · ${summary.passed}</div>
          <div><i style="background:var(--fail)"></i>Failed · ${summary.failed}</div>
          <div><i style="background:var(--skip)"></i>Skipped · ${summary.skipped}</div>
        </div>
      </div>
    </div>
    <div class="panel">
      <h2>By area</h2>
      ${areaBars}
      <h2 style="margin-top:24px">Slowest tests</h2>
      <table><tbody>${slowestRows || '<tr><td>No data</td></tr>'}</tbody></table>
    </div>
  </div>

  <div class="panel">
    <h2>Test results</h2>
    <div class="filters">
      <button class="active" data-f="all">All (${summary.total})</button>
      <button data-f="fail">Failed (${summary.failed})</button>
      <button data-f="ok">Passed (${summary.passed})</button>
      <button data-f="API">API</button>
      <button data-f="E2E">E2E</button>
    </div>
    <table>
      <thead><tr><th></th><th>Test</th><th>Area</th><th>Duration</th><th>Status</th></tr></thead>
      <tbody id="rows">${rows}</tbody>
    </table>
  </div>

  <footer>
    QA 5X Technical Challenge · Built with Playwright (planner → generator → healer agents).
    Raw report: <a href="../playwright-report/index.html">Playwright HTML report</a>
  </footer>
</div>
<script>
  const buttons = document.querySelectorAll('.filters button');
  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.f;
    document.querySelectorAll('.t-row, .err-row').forEach(row => {
      const area = row.dataset.area, status = row.dataset.status;
      let show = true;
      if (f === 'fail') show = status === 'fail';
      else if (f === 'ok') show = status === 'ok';
      else if (f === 'API' || f === 'E2E') show = area === f;
      row.style.display = show ? '' : 'none';
    });
  }));
</script>
</body>
</html>`;
}

function donutChart(passed, failed, skipped) {
  const total = passed + failed + skipped || 1;
  const r = 52, c = 2 * Math.PI * r;
  const segs = [
    { val: passed, color: 'var(--ok)' },
    { val: failed, color: 'var(--fail)' },
    { val: skipped, color: 'var(--skip)' },
  ];
  let offset = 0;
  const circles = segs
    .filter((s) => s.val > 0)
    .map((s) => {
      const len = (s.val / total) * c;
      const el = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${s.color}" stroke-width="16" stroke-dasharray="${len} ${c - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 70 70)"/>`;
      offset += len;
      return el;
    })
    .join('');
  const pct = Math.round((passed / total) * 100);
  return `<svg width="140" height="140" viewBox="0 0 140 140">
    <circle cx="70" cy="70" r="${r}" fill="none" stroke="var(--panel2)" stroke-width="16"/>
    ${circles}
    <text x="70" y="66" text-anchor="middle" font-size="26" font-weight="700" fill="var(--text)">${pct}%</text>
    <text x="70" y="86" text-anchor="middle" font-size="11" fill="var(--muted)">passed</text>
  </svg>`;
}

function areaBreakdown(byArea) {
  return Object.entries(byArea)
    .map(([area, d]) => {
      const t = d.total || 1;
      return `<div class="bar">
        <div class="bl"><span><strong>${esc(area)}</strong></span><span>${d.passed}/${d.total} passed</span></div>
        <div class="track">
          <div class="seg-ok" style="width:${(d.passed / t) * 100}%"></div>
          <div class="seg-fail" style="width:${(d.failed / t) * 100}%"></div>
          <div class="seg-skip" style="width:${(d.skipped / t) * 100}%"></div>
        </div>
      </div>`;
    })
    .join('');
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
