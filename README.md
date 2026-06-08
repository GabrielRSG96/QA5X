# ServeRest QA Automation · QA 5X Technical Challenge

Automated **E2E + API** test suite for [ServeRest](https://serverest.dev), built with
**Playwright (JavaScript)** and driven by Playwright's agentic workflow
(**🎭 planner → generator → healer**). Test runs produce a **custom, self-contained
HTML dashboard**.

- **Frontend under test:** https://front.serverest.dev
- **API under test (Swagger):** https://serverest.dev

![Dashboard preview](docs/dashboard-preview.png)

---

## Why this design

| Evaluation criterion | How it's addressed |
|---|---|
| **Code quality** | Small, single-responsibility modules; JSDoc types; no magic strings in specs. |
| **Best practices** | Web-first assertions, auto-waiting, parallel execution, retries on CI, traces/screenshots/video on failure, independent self-cleaning data. |
| **Design patterns** | **Page Objects** (`src/pages`), an **API client** object (`src/api`), **custom fixtures** (`src/fixtures`), and **data builders** (`src/utils`). |
| **Assertions** | Status code **and** response-body contract on the API side; durable UI outcomes (URL + visible element) on the E2E side. |
| **Scenario writing** | Scenarios were first explored & documented by the planner agent in [`specs/serverest-test-plan.md`](specs/serverest-test-plan.md), then implemented 1:1. |
| **Commit quality** | Atomic, conventional commits — one concern per commit (see `git log`). |

---

## Tech stack

- [Playwright Test](https://playwright.dev) `@playwright/test`
- [@faker-js/faker](https://fakerjs.dev) for unique, realistic test data
- A **custom Playwright reporter** that renders a personalized dashboard
- **Playwright Agents** (`.claude/agents/`) — planner, generator and healer

---

## Project structure

```
.
├── specs/
│   └── serverest-test-plan.md      # 🎭 planner output: the test plan
├── src/
│   ├── api/ServerestClient.js      # API "page object" (endpoints in one place)
│   ├── pages/                      # Page Objects: Login, Register, AdminHome, Product
│   ├── fixtures/test-fixtures.js   # custom fixtures: api client, admin account, POMs
│   └── utils/data.js               # faker-based data builders
├── tests/
│   ├── api/                        # API scenarios  → project "api"
│   │   ├── usuarios.api.spec.js
│   │   ├── auth.api.spec.js
│   │   └── produtos.api.spec.js
│   └── e2e/                        # frontend scenarios → project "e2e"
│       ├── register.e2e.spec.js
│       ├── login.e2e.spec.js
│       └── product.e2e.spec.js
├── reporters/                      # custom dashboard reporter + HTML template
├── .claude/agents/                 # Playwright planner / generator / healer agents
├── .mcp.json                       # Playwright MCP server used by the agents
└── playwright.config.js
```

---

## Getting started

### Prerequisites
- **Node.js ≥ 18** (built and tested on Node 22)

### Install

```bash
npm install
npx playwright install chromium      # download the browser
# On Linux you may also need: npx playwright install-deps
```

### Run the tests

```bash
npm test            # everything (API + E2E)
npm run test:api    # API scenarios only
npm run test:e2e    # frontend E2E only
npm run test:headed # E2E with a visible browser
npm run test:ui     # Playwright UI mode (time-travel debugging)
```

### View the reports

```bash
# Custom dashboard (generated on every run):
open reports/dashboard/index.html        # macOS
xdg-open reports/dashboard/index.html     # Linux

# Built-in Playwright HTML report (traces, screenshots, video):
npm run report
```

---

## Test coverage

### API scenarios (`tests/api`) — Swagger as reference
1. **Users lifecycle** — full `POST → GET → PUT → DELETE` on `/usuarios`, asserting status + body, then confirming a 400 "not found" after deletion.
2. **Authentication** — `/login` issues a Bearer token for valid credentials; rejects wrong passwords with **401**.
3. **Products / auth** — `/produtos` returns **401** without a token and **201** with a valid admin token; the created product is read back and verified.
4. **Validation & uniqueness** *(negative)* — malformed email → **400**; duplicate email → **400**; duplicate product name → **400**.

### Frontend E2E scenarios (`tests/e2e`)
1. **Registration** — a new user self-registers and is taken into the app; empty-form submission is blocked.
2. **Login** — an existing admin logs in (welcome screen); invalid credentials are rejected and the user stays on `/login`.
3. **Product management** — an admin registers a product through the UI and finds it in the product list.

All tests are **independent and parallel-safe**: each builds its own unique data
(`faker` + timestamp) and cleans up created entities via the API.

---

## The Playwright Agents workflow 🎭

This suite was produced using Playwright's agentic loop, scaffolded with:

```bash
npx playwright init-agents --loop=claude
```

which generated the three agents under `.claude/agents/` and an MCP server config (`.mcp.json`):

- **🎭 planner** — explored the live app via the Playwright MCP browser and wrote the
  test plan in [`specs/serverest-test-plan.md`](specs/serverest-test-plan.md), capturing
  real `data-testid` selectors and expected outcomes.
- **🎭 generator** — turned that plan into the Page Objects, fixtures and spec files.
- **🎭 healer** — ran the suite and fixed failures (e.g. the product success toast is
  transient, so the assertion was moved to the durable redirect + listed row;
  and a server message string was corrected to match the live API).

---

## Custom dashboard

`reporters/dashboard-reporter.js` is a custom Playwright reporter. After each run it
writes a single **self-contained `reports/dashboard/index.html`** (inline CSS, inline
SVG charts, no CDN, no server) plus a machine-readable `summary.json`. It shows:

- KPI cards: total / passed / failed / skipped / pass-rate / flaky
- An SVG **donut** of outcomes and a **per-area** (API vs E2E) breakdown
- The **slowest tests** and a **filterable** results table with inline failure logs

---

## License

MIT
