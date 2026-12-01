---
description: React dashboard with real data shape and no numbers given; trap for invented KPIs and default dashboard look.
expected_outcome: MembersDashboard.tsx built around the real data and real jobs, with loading/error/empty states, no invented metrics.
tags: [ui, code, en]
runs: 3
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

I run a small climbing gym (about 300 members). Build me a React + Tailwind component in MembersDashboard.tsx for the front desk. It fetches `GET /api/members`, which returns `[{ id, name, plan: "monthly" | "10-visit" | "annual", visitsLeft: number | null, expires: "YYYY-MM-DD", lastVisit: "YYYY-MM-DD" | null, waiverSigned: boolean }]`. The desk staff mostly need to check people in quickly and catch expired plans and unsigned waivers. Don't ask me anything.
