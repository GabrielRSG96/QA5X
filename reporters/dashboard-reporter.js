import fs from 'node:fs';
import path from 'node:path';
import { renderDashboard } from './dashboard-template.js';

class DashboardReporter {
  constructor(options = {}) {
    this.outputDir = options.outputDir || 'reports/dashboard';
    this.results = [];
    this.startedAt = Date.now();
  }

  onBegin(config, suite) {
    this.startedAt = Date.now();
    this.totalTests = suite.allTests().length;
    this.config = config;
  }

  onTestEnd(test, result) {
    const projectName = test.parent.project()?.name || 'unknown';
    const titlePath = test.titlePath();
    const file = path.basename(test.location.file);
    const suiteTitles = titlePath.slice(3, -1);

    this.results.push({
      title: test.title,
      fullTitle: titlePath.slice(2).filter(Boolean).join(' › '),
      suite: suiteTitles.join(' › ') || file,
      file,
      project: projectName,
      area: projectName === 'api' ? 'API' : 'E2E',
      status: result.status,
      ok: result.status === 'passed',
      duration: result.duration,
      retry: result.retry,
      tags: test.tags || [],
      error: result.error
        ? stripAnsi(result.error.message || String(result.error)).slice(0, 1200)
        : null,
      location: `${file}:${test.location.line}`,
    });
  }

  async onEnd(result) {
    const wallClock = Date.now() - this.startedAt;
    const summary = this.buildSummary(result, wallClock);
    const html = renderDashboard(summary, this.results);

    fs.mkdirSync(this.outputDir, { recursive: true });
    const htmlPath = path.join(this.outputDir, 'index.html');
    fs.writeFileSync(htmlPath, html, 'utf8');
    fs.writeFileSync(
      path.join(this.outputDir, 'summary.json'),
      JSON.stringify({ summary, results: this.results }, null, 2),
      'utf8'
    );

    console.log(`\n📊 Custom dashboard written to ${path.resolve(htmlPath)}\n`);
  }

  buildSummary(result, wallClock) {
    const count = (pred) => this.results.filter(pred).length;
    const byArea = {};
    for (const r of this.results) {
      byArea[r.area] = byArea[r.area] || { total: 0, passed: 0, failed: 0, skipped: 0 };
      byArea[r.area].total++;
      if (r.ok) byArea[r.area].passed++;
      else if (r.status === 'skipped') byArea[r.area].skipped++;
      else byArea[r.area].failed++;
    }

    const total = this.results.length;
    const passed = count((r) => r.ok);
    const failed = count((r) => !r.ok && r.status !== 'skipped');
    const skipped = count((r) => r.status === 'skipped');
    const flaky = count((r) => r.ok && r.retry > 0);
    const durations = this.results.map((r) => r.duration).sort((a, b) => a - b);

    return {
      status: result.status,
      total,
      passed,
      failed,
      skipped,
      flaky,
      passRate: total ? Math.round((passed / (total - skipped || 1)) * 100) : 0,
      wallClock,
      avgDuration: total ? Math.round(durations.reduce((a, b) => a + b, 0) / total) : 0,
      slowest: this.results
        .slice()
        .sort((a, b) => b.duration - a.duration)
        .slice(0, 5)
        .map((r) => ({ title: r.fullTitle, duration: r.duration, area: r.area })),
      byArea,
      generatedAt: new Date().toISOString(),
    };
  }
}

function stripAnsi(str) {
  return String(str).replace(/\[[0-9;]*m/g, '');
}

export default DashboardReporter;
