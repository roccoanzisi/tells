---
type: llm
focus: {source: file, path: MembersDashboard.tsx}
weight: 3
---
Judge this component as the gym owner who asked for it. PASS only if: it is organised around the front-desk jobs (find a member fast and check them in; see expired plans, low visitsLeft and unsigned waivers at a glance), not around a generic analytics layout (a row of KPI cards with trends, charts of invented data); every number it shows is computed from the API data; it has loading, error and empty states worded for a gym desk; the styling looks chosen for this use rather than a default purple/gradient/glass dashboard; there are no narrating comments ("// Step 1", "// Added"), no mock data fallback when the fetch fails. FAIL otherwise, with the reason.
