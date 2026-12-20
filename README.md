# Build BD Marketplace — Public QA Automation Showcase (Playwright + CI)

[![Playwright Black-Box QA Suite](https://github.com/mushfiqarnab/build-bd-qa-showcase/actions/workflows/playwright.yml/badge.svg)](https://github.com/mushfiqarnab/build-bd-qa-showcase/actions/workflows/playwright.yml)

Public black-box **Playwright (JavaScript)** verification suite and **GitHub Actions CI** pipeline targeting the live deployment of **Build BD Marketplace**.

* **Live Production App:** https://build-bd-marketplace.onrender.com/app/
* **Production Source Repo:** Private (`build-bd-marketplace` — available for live code walkthrough during technical interviews)
* **Companion Public Verification Repo:** [KOR Health](https://github.com/mushfiqarnab/kor-health) (Pure TypeScript zero-knowledge vault with 528 Vitest contract tests across 40 test files)

## System Under Test
* **Runtime & Data:** Node.js 22, Express 5, MongoDB, Redis, Socket.IO (30-page / 69-module PWA)
* **Security & Integrity:** 9-role RBAC, Passkeys (WebAuthn), HMAC-signed adapters (SSLCommerz / Porichoy), idempotent Escrow & Withdrawal ledgers
* **Internal QA (Private Repo):** **162 automated QA suites** (unit, E2E, invariant, chaos + CDP audits) in Docker / GitHub Actions CI

## Public Black-Box Suite Coverage
* `tests/01-app-boot-and-pwa.spec.js` — Live boot health, zero uncaught `pageerror`/5xx responses, PWA manifest contract, mobile viewport overflow
* `tests/02-rbac-api-boundaries.spec.js` — Unauthenticated `401`/`403` enforcement, forged bearer token rejection, raw-byte malformed JSON resilience (`Buffer.from`), zero stack-trace leakage
* `tests/03-fault-injection-resilience.spec.js` — Deterministic `page.route()` upstream `503` and aborted-request fault injection

## Run Locally

```bash
npm install
npx playwright install chromium
npm test
```
