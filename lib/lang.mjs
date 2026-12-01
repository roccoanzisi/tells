// Language detection via stopword ratio for en, es, pt, and other.

const STOPWORDS = {
  en: new Set([
    'a', 'about', 'after', 'all', 'also', 'am', 'an', 'and', 'any', 'are',
    'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being',
    'between', 'both', 'but', 'by', 'can', 'can\'t', 'cannot', 'could',
    'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing',
    'don\'t', 'down', 'during', 'each', 'even', 'every', 'few', 'for',
    'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have',
    'haven\'t', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him',
    'himself', 'his', 'how', 'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if',
    'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'just',
    'like', 'many', 'may', 'me', 'might', 'more', 'most', 'much', 'must',
    'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once',
    'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out', 'over',
    'own', 'same', 'she', 'should', 'shouldn\'t', 'so', 'some', 'still',
    'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them',
    'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d',
    'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to',
    'too', 'under', 'until', 'up', 'us', 'very', 'was', 'wasn\'t', 'we',
    'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what',
    'what\'s', 'when', 'where', 'which', 'while', 'who', 'who\'s', 'whom',
    'why', 'will', 'with', 'within', 'without', 'won\'t', 'would',
    'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your',
    'yours', 'yourself', 'yourselves'
  ]),
  es: new Set([
    'a', 'además', 'al', 'algo', 'algunas', 'algunos', 'ante', 'antes',
    'aquí', 'así', 'aún', 'aunque', 'bajo', 'bien', 'cada', 'casi', 'como',
    'cómo', 'con', 'contra', 'cual', 'cuales', 'cuando', 'cuándo', 'cuyo',
    'cuya', 'de', 'del', 'desde', 'donde', 'dónde', 'dos', 'durante', 'e',
    'el', 'él', 'ella', 'ellas', 'ellos', 'en', 'entonces', 'entre', 'era',
    'eran', 'es', 'esa', 'esas', 'ese', 'eso', 'esos', 'esta', 'está',
    'estaban', 'estado', 'estamos', 'están', 'estar', 'estas', 'este',
    'esto', 'estos', 'estoy', 'fue', 'fueron', 'gran', 'ha', 'haber',
    'había', 'hace', 'hacen', 'hacer', 'hacia', 'han', 'hasta', 'hay',
    'la', 'las', 'lo', 'los', 'más', 'me', 'mediante', 'menos', 'mi', 'mí',
    'mientras', 'mis', 'misma', 'mismo', 'mucha', 'muchas', 'mucho',
    'muchos', 'muy', 'nada', 'ni', 'no', 'nos', 'nosotras', 'nosotros',
    'nuestra', 'nuestras', 'nuestro', 'nuestros', 'o', 'otra', 'otras',
    'otro', 'otros', 'para', 'pero', 'poca', 'pocas', 'poco', 'pocos',
    'por', 'porque', 'puede', 'pueden', 'qué', 'que', 'quien', 'quién',
    'quienes', 'se', 'sea', 'según', 'ser', 'será', 'si', 'sí', 'siempre',
    'sin', 'sino', 'sobre', 'solamente', 'solo', 'sólo', 'somos', 'son',
    'soy', 'su', 'sus', 'también', 'tan', 'tanto', 'te', 'tenemos', 'tener',
    'ti', 'tiene', 'tienen', 'toda', 'todas', 'todavía', 'todo', 'todos',
    'tras', 'tu', 'tú', 'tus', 'un', 'una', 'unas', 'uno', 'unos', 'usted',
    'ustedes', 'va', 'vamos', 'van', 'varias', 'varios', 'vos', 'y', 'ya',
    'yo'
  ]),
  pt: new Set([
    'a', 'à', 'agora', 'ainda', 'além', 'algo', 'alguma', 'algumas',
    'alguns', 'ali', 'antes', 'ao', 'aos', 'apenas', 'após', 'aquele',
    'aquela', 'aquelas', 'aqueles', 'aquilo', 'aqui', 'as', 'às', 'assim',
    'até', 'bem', 'cada', 'com', 'como', 'contra', 'contudo', 'cuja',
    'cujo', 'da', 'das', 'de', 'dela', 'dele', 'deles', 'depois', 'desde',
    'dessa', 'desse', 'desta', 'deste', 'do', 'dos', 'durante', 'e', 'é',
    'ela', 'elas', 'ele', 'eles', 'em', 'embora', 'enquanto', 'então',
    'entre', 'era', 'eram', 'essa', 'essas', 'esse', 'esses', 'esta',
    'está', 'estão', 'estar', 'estas', 'estava', 'este', 'estes', 'estou',
    'eu', 'faz', 'fazer', 'foi', 'foram', 'há', 'haver', 'isso', 'isto',
    'já', 'lá', 'lhe', 'lhes', 'mais', 'mal', 'mas', 'me', 'mediante',
    'menos', 'mesma', 'mesmo', 'meu', 'meus', 'minha', 'minhas', 'muita',
    'muitas', 'muito', 'muitos', 'na', 'nada', 'não', 'nas', 'nem', 'no',
    'nos', 'nós', 'nossa', 'nossas', 'nosso', 'nossos', 'num', 'numa', 'o',
    'onde', 'os', 'ou', 'outra', 'outras', 'outro', 'outros', 'para',
    'pela', 'pelas', 'pelo', 'pelos', 'pode', 'podem', 'pois', 'por',
    'porém', 'porque', 'pouca', 'poucas', 'pouco', 'poucos', 'quais',
    'qual', 'qualquer', 'quando', 'que', 'quem', 'se', 'segundo', 'sem',
    'sempre', 'ser', 'será', 'seu', 'seus', 'sim', 'só', 'sob', 'sobre',
    'são', 'sou', 'sua', 'suas', 'tal', 'também', 'tão', 'te', 'tem',
    'têm', 'ter', 'teu', 'teus', 'tinha', 'toda', 'todas', 'todo', 'todos',
    'tu', 'tua', 'tuas', 'tudo', 'um', 'uma', 'umas', 'uns', 'vai', 'vão',
    'você', 'vocês', 'vós'
  ])
};

const MIN_WORDS = 12;
const MIN_STOPWORD_RATIO = 0.15;
const WORD_RE = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const HAS_LETTER_RE = /\p{L}/u;

/**
 * Detect the dominant language ('en' | 'es' | 'pt' | 'other') by stopword ratio.
 * Returns `fallback` when the input has fewer than 12 words.
 *
 * @param {string} text
 * @param {string} [fallback='en']
 * @returns {'en'|'es'|'pt'|'other'|string}
 */
export function detectLang(text, fallback = 'en') {
  if (typeof text !== 'string' || !text.trim()) {
    return fallback;
  }

  const normalized = text.normalize('NFC').toLowerCase().replace(/’/g, '\'');
  const tokens = normalized.match(WORD_RE);
  if (!tokens || tokens.length < MIN_WORDS) {
    return fallback;
  }

  const counts = { en: 0, es: 0, pt: 0 };
  for (const token of tokens) {
    if (!HAS_LETTER_RE.test(token)) continue;
    if (STOPWORDS.en.has(token)) counts.en++;
    if (STOPWORDS.es.has(token)) counts.es++;
    if (STOPWORDS.pt.has(token)) counts.pt++;
  }

  const total = tokens.length;
  const ratios = {
    en: counts.en / total,
    es: counts.es / total,
    pt: counts.pt / total
  };

  let bestLang = 'other';
  let bestRatio = 0;

  for (const lang of ['en', 'es', 'pt']) {
    const r = ratios[lang];
    if (r > bestRatio) {
      bestRatio = r;
      bestLang = lang;
    } else if (r === bestRatio && r > 0 && lang === fallback) {
      bestLang = lang;
    }
  }

  if (bestRatio < MIN_STOPWORD_RATIO) {
    return 'other';
  }

  return bestLang;
}
