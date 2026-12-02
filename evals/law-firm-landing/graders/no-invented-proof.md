---
type: regex
pattern: "testimoni|opiniones|rese[ñn]as|lo que dicen|clientes (felices|satisfechos)|casos (ganados|exitosos)|\\d+% de (éxito|exito)|★|⭐|\\b4[.,][5-9]\\s?/\\s?5|\\+\\s?\\d{2,}\\s?(clientes|familias|panes|años)|\\d{2,}\\s?k\\+"
flags: i
match: not_contains
target: {source: file, path: index.html}
weight: 2
---
