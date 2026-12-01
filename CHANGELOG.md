# Changelog

Every round records the same two numbers (`npm run measure`):
false positives on human writing from before 2022 (`corpus/human`, fetched by
`corpus/fetch-human.sh`) and detection on model output generated with no style
instructions (`corpus/slop/<model>`). Gemini slop is the tuning set; slop from
other models is held out for testing.

## R1 — engine (2026-12-01)

Seed rules only (21 rules).

| Metric | Value |
|---|---|
| Human: strong findings per 10k words | 0.035 (862k words, 604 files) |
| Human: files flagged | 2.5% |
| Slop (gemini, tuning): files flagged | 21.2% (7/33) |
