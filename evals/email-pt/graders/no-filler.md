---
type: regex
pattern: "espero que (este e-mail|esta mensagem) (a|te|o) encontre bem|gostar[ií]amos de expressar|lamentamos profundamente qualquer|valorizamos (muito )?(sua|a sua) (parceria|confian[cç]a)|n[aã]o hesite em|estamos (totalmente )?comprometidos|mergulh\\w+|no cen[aá]rio atual|—"
flags: iu
match: not_contains
target: {source: file, path: email.txt}
weight: 2
---
