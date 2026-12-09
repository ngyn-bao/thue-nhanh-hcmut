---
name: "Thuê nhanh - Web Design System"
description: "Design system for Thuê nhanh, a Vietnamese C2C student equipment rental marketplace serving VNU-HCMC (ĐHQG-HCM) students."
---

## Overview

Thuê nhanh is a trustworthy, fast, and practical peer-to-peer (C2C) equipment rental marketplace built for VNU-HCMC (ĐHQG-HCM) university students across Thủ Đức and District 1 campuses. Students rent lab coats (áo blouse), course textbooks, and electronics/Arduino kits directly from verified peers.

The visual language follows a **Modern Utility Marketplace** style: crisp white and soft slate surfaces, clear 1px borders (`#E2E8F0`), high-legibility Inter typography with full Vietnamese diacritic support, and semantic trust signals (`.edu.vn` student verification in green, 5.000đ micro-insurance in amber).

## Colors

The palette pairs **Cobalt Blue** (`#1E40AF`) for institutional trust and academic reliability with **Vibrant Orange** (`#F97316`) for high-visibility marketplace actions like posting a listing. Semantic status colors are reserved strictly for verification, insurance, and risk states.

- **Primary (`#1E40AF`):** Brand identity, active links, verified campus accents, and primary focus rings.
- **Accent (`#F97316`):** Primary marketplace CTAs (`+ Đăng tin cho thuê`) and lightning bolt brand mark.
- **Success (`#16A34A`):** Verified `.edu.vn` student badges (`Đã xác thực SV`) and deposit refund confirmations.
- **Warning (`#D97706`):** 5.000đ Micro-Insurance (`Bảo hiểm 5k`) protection pills and deposit notices.
- **Danger (`#DC2626`):** Overdue return alerts, destructive actions, and the official Ministry of Industry & Trade (`ĐÃ ĐĂNG KÝ BỘ CÔNG THƯƠNG`) registration badge.

```yaml
colors:
  primary: "#1E40AF"
  on-primary: "#FFFFFF"
  primary-container: "#EFEFFF"
  on-primary-container: "#001453"
  accent: "#F97316"
  on-accent: "#0F172A"
  accent-container: "#FFEDE6"
  on-accent-container: "#341100"
  success: "#16A34A"
  on-success: "#002109"
  success-container: "#C5FFC8"
  on-success-container: "#003914"
  warning: "#D97706"
  on-warning: "#2F1500"
  warning-container: "#FFEDE3"
  on-warning-container: "#4D2600"
  danger: "#DC2626"
  on-danger: "#FFFFFF"
  danger-container: "#FFEDEA"
  on-danger-container: "#410002"
  surface: "#FFFFFF"
  surface-soft: "#F8FAFC"
  surface-container: "#F1F5F9"
  on-surface: "#0F172A"
  on-surface-variant: "#475569"
  outline: "#E2E8F0"
  outline-strong: "#CBD5E1"
```

## Typography

**Inter** is used across all UI roles for its crisp geometric proportions, tabular numerals for Vietnamese Dong (`25.000đ`) pricing, and complete Vietnamese diacritic rendering.

```yaml
typography:
  h1:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  h2:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  price-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.3px
  price:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.2px
  card-title:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.1px
  body:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-medium:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  caption:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Desktop web screens use a **1440px frame width** with a **12-column grid** inside a **1200px centered container** (`24px` column gutters, `120px` outer page margins at 1440px). A strict **4px/8px spacing scale** governs all component internals and section rhythm.

```yaml
spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-6: 24px
  space-8: 32px
  space-12: 48px
  space-16: 64px
  navbar-h: 72px
  card-w: 282px
```

## Elevation & Depth

Thuê nhanh relies on **crisp 1px borders (`#E2E8F0`) and surface contrast** (`#FFFFFF` cards on `#F8FAFC` page backgrounds) rather than heavy drop shadows. Interactive product cards gain a subtle lift on hover (`0 4px 12px rgba(15, 23, 42, 0.06)`) while keeping their 1px border.

## Shapes

Corners are friendly and structured: cards and containers use `12px`, buttons and inputs use `8px`, and trust/status pills use `9999px` (full pill) or `6px` for campus tags.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hover transitions on cards, buttons, and filter pills complete in `150ms` using `ease-out`, animating only `transform`, `opacity`, `border-color`, and `background-color`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, helpful, student-to-student Vietnamese (e.g., *"Thuê nhanh tại ĐHQG-HCM"*, *"Đã xác thực SV"*). Avoid corporate jargon.
- **Numbers & currency:** Format VND with dot thousand separators and lowercase `đ` suffix, followed by `/ngày` or `/tuần` (e.g., `25.000đ/tuần`, `15.000đ/ngày`) using `tabular-nums`.
- **Course codes & locations:** Always pair academic items with their VNU-HCMC course code (e.g., `CH1003`, `EE2013`, `MT1003`) and campus/dorm pickup point (e.g., `KTX Khu B • ĐH Bách Khoa`, `KTX Khu A • ĐH KHTN`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
