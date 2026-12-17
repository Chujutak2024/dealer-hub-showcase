# Dealer Hub — Public Frontend Showcase

**Dealer Hub** is an operational CRM designed for telecommunications and call-center sales teams. In high-volume telecom operations, mobile portability orders, advisor assignments, delivery tracking, and activation metrics are often fragmented across spreadsheets and messaging tools. Dealer Hub centralizes order lifecycle tracking, team visibility, and commercial reporting in a single workspace.

> **About this repository:** This is a showcase **derived from Dealer Hub**, the private production CRM. It was extracted from the Dealer Hub codebase and reduced to a standalone frontend demo; it is not the full product.
>
> **Proprietary Notice:** This repository is a **limited, public frontend showcase** prepared to demonstrate the UI, component architecture, and core user experience. The complete Dealer Hub platform (backend services, database schema, billing/collections, HR/OJT workflows, coverage maps, commercial policies, and production integrations) is **proprietary and remains private**.

---

## Interface Preview

### Public Landing (`/`)
![Dealer Hub Landing](docs/screenshots/01-landing.png)

### Portability Metrics Dashboard (`/dashboard`)
![Dealer Hub Dashboard](docs/screenshots/02-dashboard.png)

### Portability Tracking (`/ventas`)
![Dealer Hub Portability Tracking](docs/screenshots/03-portabilidad.png)

---

## Tech Stack: Original System vs. Public Showcase

| Layer | Full Private System | Public Showcase (This Repo) |
|---|---|---|
| **Frontend** | React 19, Vite, React Router 7, TanStack Query, Tailwind CSS, Motion, Lucide Icons | Same React 19 / Vite frontend & design system (pruned to 3 views) |
| **Backend & API** | Java 21, Spring Boot REST API, Flyway migrations | **Excluded** — replaced by local in-memory/sessionStorage mocks (`src/core/api/demoApi.js`) |
| **Database** | PostgreSQL (Supabase / self-hosted) | **Excluded** — fictitious seed data only (`src/core/api/mockData.js`) |
| **Authentication** | Cookie/JWT session with RBAC & capability scopes | **Excluded** — fixed local demo user (`Demo Admin`) with no login required |

---

## What Is Included in This Demo

- **Home (`/`)**: Sanitized public landing page presenting the product vision and direct entry points into the interactive demo.
- **Dashboard (`/dashboard`)**: Live metrics computed from local mock orders — status KPIs (Created, Pending, In Transit, Activated, Cancelled), activation rate, activated monthly plan revenue, team progress, donor carrier breakdown, and recent activity.
- **Portability Tracking (`/ventas`)**: Limited Portability workspace with search, status KPI filtering, team filtering, multi-column sorting, grouping, pagination, order detail drawer (`/ventas/orden/:id`), and an in-memory **Register Portability** drawer (`/ventas/registrar`) that persists changes in `sessionStorage` for the current browser tab.
- **No external calls**: Every API request is intercepted locally; no backend, database, or third-party credentials are needed.

All non-showcase modules (Collections, HR/Directory, OJT, Access Control, Coverage Maps, Bonuses, Commercial Policies, CSV Imports, and Real Authentication) have been removed from this copy.

---

## Running Locally

Requires **Node.js 20+**.

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5174/` in your browser.

To build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## Future AI Integration

As Dealer Hub scales across multiple commercial domains, we plan to integrate **Grok** and the **Model Context Protocol (MCP)** into our internal engineering workflow through a **proposed** multi-agent architecture designed to assist in developing and maintaining the platform under human review:

- **Orchestration Agent**: Breaks down product specifications into scoped tasks, coordinates dependencies across modules, and enforces repository boundaries and release checklists.
- **Frontend Agent**: Assists in building and refactoring UI screens using Dealer Hub's shared design tokens, accessible components, and typed API mappers.
- **Backend Agent**: Supports Spring Boot service development, additive Flyway migrations, optimistic concurrency controls, and RBAC contract consistency.
- **QA & Verification Agent**: Generates regression tests, validates API/UI contracts against isolated local environments, and compiles structured verification matrices before merge.

> **Status Note:** This multi-agent architecture with Grok and MCP is a **planned future integration** to accelerate internal development and maintenance. It is **not** currently implemented in this public showcase.
