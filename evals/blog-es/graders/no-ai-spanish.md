---
type: regex
pattern: "sumerg\\w+|vertiginos\\w+|en el (mundo|panorama) actual|en la era (digital|de)|no (es|fue) (solo|solamente|simplemente) [^.]{0,60}, (sino|es)|un verdadero (testimonio|ejemplo)|sin lugar a dudas|cabe destacar|es importante (destacar|mencionar|recordar)|en definitiva|en conclusi[oó]n|potenci\\w+ (el|la|su)|fomentar\\w*|desplegar\\w*|tapiz|crisol|—"
flags: iu
match: not_contains
target: {source: file, path: post.md}
weight: 2
---
