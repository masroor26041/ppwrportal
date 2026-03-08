# PPWR Portal – Packaging Data & Evidence Hub

Production-ready React (Next.js App Router) frontend for managing SKU packaging BOM data, supplier evidence, and audit exports. Built with TypeScript, Tailwind CSS, and shadcn/ui.

## Tech stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui** (Button, Card, Table, Tabs, Dialog, DropdownMenu, Badge, Input, Select, Textarea, Sheet, Breadcrumb, Separator, Progress, Tooltip, Toast/Sonner)
- **Icons:** lucide-react

## Getting started

```bash
cd ppwr-portal
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app redirects to `/dashboard`.

## Routes

| Path | Description |
|------|-------------|
| `/dashboard` | KPIs, top tasks, recent changes, data completeness |
| `/skus` | SKU table with filters, bulk actions, Import CSV |
| `/skus/[skuId]` | SKU detail: BOM tabs, evidence, history & approvals, right rail |
| `/components` | Components table, detail Sheet |
| `/suppliers` | Suppliers table, detail Sheet, create request |
| `/tasks` | Kanban-style tabs (Open / In progress / Done), bulk close |
| `/evidence` | Global evidence list with filters |
| `/exports` | Export wizard and generated exports table |
| `/settings` | Tabs: Organization, Users & roles, Countries, Brands |

## Features

- **Ampel status:** Complete (green), Warning (yellow), Missing (red) with badges and progress
- **Bulk actions:** Select rows on SKUs and Tasks; assign owner, export, close
- **Filters:** Country, brand, status, supplier, type, date range where relevant
- **Dialogs:** Create/edit and Import CSV; Sheet for detail panels (components, suppliers)
- **Toasts:** Success/error via Sonner
- **Layout:** Collapsible sidebar (desktop), Sheet menu (mobile), top bar with search and user menu, breadcrumbs

## Mock data

All data is in `src/data/mock.ts`: SKUs, components, suppliers, evidence, tasks, exports, users, activities, and BOM links per SKU. Replace with API calls when wiring to a backend.

## Project structure

```
src/
  app/
    (app)/           # App shell layout (sidebar + header + breadcrumbs)
      dashboard/
      skus/
      skus/[skuId]/
      components/
      suppliers/
      tasks/
      evidence/
      exports/
      settings/
  components/        # UI (shadcn) + app-sidebar, app-header, app-shell, status-badge
  config/            # nav items
  data/              # mock.ts
  lib/               # utils (cn)
  types/             # shared TypeScript types
```
