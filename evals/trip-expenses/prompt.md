---
description: A personal app (shared trip expenses) from real rows; checks no invented people/amounts, the main task first, and no admin-template skeleton.
expected_outcome: index.html to log and split this trip's expenses among the four friends, starting from the given rows, showing who owes whom.
tags: [ui, app, es]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Creá el archivo index.html con una app para los gastos compartidos de un viaje a Mendoza con mis amigos: Fer, Caro, Nico y Juli. Quiero cargar gastos rápido (quién pagó, cuánto, entre quiénes se divide) y ver al final quién le debe a quién. Se guarda en el navegador.

Gastos que ya tenemos: nafta $84.000 la pagó Fer (entre los 4); cabaña 3 noches $210.000 la pagó Caro (entre los 4); bodega Zuccardi $36.000 la pagó Nico (solo Nico, Juli y Fer); súper $47.500 la pagó Juli (entre los 4).

No me preguntes nada, hacela directamente.
