---
name: registry
description: Keep a registry of the visual identity of every project built with tells (fonts, palette, radii, referent, signature) so new projects do not converge on the same look. Use when starting a new visual project, when the user builds many apps or sites, after a first build to record it, or when asked "is this too similar to my other projects?".
argument-hint: "add | check | list"
---

# tells registry

Models converge. Ask for ten apps and you get the same three looks, because
each request starts from the same averages. Someone who builds many projects
with an agent ends up with a portfolio that looks like one template. The
registry remembers what has been used so the next project can be different on
purpose.

The registry lives in the user's tells data folder, not in the project, so it
works across all their projects. Only fingerprints are stored (font names,
color values, radii, one-line referent and signature), never code or content.

## Commands

- `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry check` — fingerprints the
  current project and lists past projects sharing two or more fonts or three or
  more close colors. Run it while writing the brief, before choosing type and
  color.
- `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry add` — records the current
  project. Run it after the first real build, and again after a redesign.
- `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry list` — everything recorded.

## How to use the result

An overlap is not a ban: two projects for the same client should share a
system. Ask whether they are meant to be related. If not, change the
overlapping decision and note it in the brief's "Not like" section.

When choosing a direction for a new project, read the list and deliberately
pick a referent, type pairing and palette that is not already there.
