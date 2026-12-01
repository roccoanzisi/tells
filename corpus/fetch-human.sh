#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HUMAN_DIR="$SCRIPT_DIR/human"
mkdir -p "$HUMAN_DIR"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

# Helper: idempotently clone a tagged repo, keep only matching text/code extensions, remove .git
fetch_git_tag() {
  local name="$1"
  local url="$2"
  local tag="$3"
  local subpath="$4"      # "." for whole repo, or subdir like "site" / "docs"
  local max_kb="$5"       # soft cap in KB to keep total corpus ~3-6 MB
  local dest="$HUMAN_DIR/$name"

  if [[ -d "$dest" ]] && [[ -n "$(ls -A "$dest" 2>/dev/null)" ]]; then
    echo "[skip] $name already exists"
    return 0
  fi

  echo "[fetch] $name (tag: $tag)"
  local work="$TMP_DIR/$name"
  git clone --depth 1 --branch "$tag" --quiet "$url" "$work"

  rm -rf "$dest"
  mkdir -p "$dest"

  python3 - "$work/$subpath" "$dest" "$max_kb" <<'PY'
import os, sys, shutil

src_root = os.path.abspath(sys.argv[1])
dst_root = os.path.abspath(sys.argv[2])
max_bytes = int(sys.argv[3]) * 1024

ALLOWED_EXT = {
    ".py", ".js", ".ts", ".jsx", ".tsx", ".rs", ".svelte", ".vue",
    ".html", ".htm", ".css", ".scss", ".sass", ".ejs",
    ".md", ".rst", ".txt", ".toml", ".json", ".yml", ".yaml"
}
SKIP_DIRS = {".git", "node_modules", "vendor", "dist", "build", "__pycache__", "fixtures", "assets", "images", "img", "fonts"}

files = []
for root, dirs, filenames in os.walk(src_root):
    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith("."))
    for fn in sorted(filenames):
        ext = os.path.splitext(fn)[1].lower()
        if ext in ALLOWED_EXT or fn in {"README", "LICENSE", "Cargo.toml"}:
            if fn.endswith((".min.js", ".min.css", "package-lock.json", "yarn.lock", "Cargo.lock")):
                continue
            full = os.path.join(root, fn)
            size = os.path.getsize(full)
            if 50 <= size <= 120_000:
                rel = os.path.relpath(full, src_root)
                files.append((rel, full, size))

# Prioritize README/docs/src/test balance
total = 0
for rel, full, size in files:
    if total + size > max_bytes:
        continue
    out = os.path.join(dst_root, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    shutil.copy2(full, out)
    total += size

print(f"  -> kept {total // 1024} KB in {dst_root}")
PY
}

# Helper: idempotently fetch a specific pre-2022 commit SHA
fetch_git_commit() {
  local name="$1"
  local url="$2"
  local sha="$3"
  local subpath="$4"
  local max_kb="$5"
  local dest="$HUMAN_DIR/$name"

  if [[ -d "$dest" ]] && [[ -n "$(ls -A "$dest" 2>/dev/null)" ]]; then
    echo "[skip] $name already exists"
    return 0
  fi

  echo "[fetch] $name (commit: $sha)"
  local work="$TMP_DIR/$name"
  mkdir -p "$work"
  git -C "$work" init --quiet
  git -C "$work" remote add origin "$url"
  git -C "$work" fetch --depth 1 --quiet origin "$sha"
  git -C "$work" checkout --quiet FETCH_HEAD

  rm -rf "$dest"
  mkdir -p "$dest"

  python3 - "$work/$subpath" "$dest" "$max_kb" <<'PY'
import os, sys, shutil

src_root = os.path.abspath(sys.argv[1])
dst_root = os.path.abspath(sys.argv[2])
max_bytes = int(sys.argv[3]) * 1024

ALLOWED_EXT = {
    ".py", ".js", ".ts", ".jsx", ".tsx", ".rs", ".svelte", ".vue",
    ".html", ".htm", ".css", ".scss", ".ejs", ".md", ".rst", ".txt"
}
SKIP_DIRS = {".git", "node_modules", "vendor", "dist", "build", "images", "img", "fonts"}

files = []
for root, dirs, filenames in os.walk(src_root):
    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith("."))
    for fn in sorted(filenames):
        ext = os.path.splitext(fn)[1].lower()
        if ext in ALLOWED_EXT:
            full = os.path.join(root, fn)
            size = os.path.getsize(full)
            if 100 <= size <= 120_000:
                rel = os.path.relpath(full, src_root)
                files.append((rel, full, size))

total = 0
for rel, full, size in files:
    if total + size > max_bytes:
        continue
    out = os.path.join(dst_root, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    shutil.copy2(full, out)
    total += size

print(f"  -> kept {total // 1024} KB in {dst_root}")
PY
}

# Helper: fetch .po translations from a pre-2022 commit and extract only msgstr
fetch_po_docs() {
  local name="$1"
  local url="$2"
  local sha="$3"
  local max_kb="$4"
  local dest="$HUMAN_DIR/$name"

  if [[ -d "$dest" ]] && [[ -n "$(ls -A "$dest" 2>/dev/null)" ]]; then
    echo "[skip] $name already exists"
    return 0
  fi

  echo "[fetch] $name (commit: $sha, extracting .po msgstr)"
  local work="$TMP_DIR/$name"
  mkdir -p "$work"
  git -C "$work" init --quiet
  git -C "$work" remote add origin "$url"
  git -C "$work" fetch --depth 1 --quiet origin "$sha"
  git -C "$work" checkout --quiet FETCH_HEAD

  rm -rf "$dest"
  mkdir -p "$dest"

  python3 - "$work" "$dest" "$max_kb" <<'PY'
import os, re, sys

src_root = os.path.abspath(sys.argv[1])
dst_root = os.path.abspath(sys.argv[2])
max_bytes = int(sys.argv[3]) * 1024

def extract_msgstr(po_text):
    # Parse msgstr blocks from GNU gettext .po files
    paragraphs = []
    lines = po_text.splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if line.startswith("msgstr "):
            parts = [line[len("msgstr "):].strip()]
            i += 1
            while i < len(lines) and lines[i].strip().startswith('"'):
                parts.append(lines[i].strip())
                i += 1
            decoded = []
            for p in parts:
                if len(p) >= 2 and p.startswith('"') and p.endswith('"'):
                    s = p[1:-1]
                    s = s.replace('\\n', '\n').replace('\\t', '\t').replace('\\"', '"').replace('\\\\', '\\')
                    decoded.append(s)
            text = "".join(decoded).strip()
            # Skip header metadata and empty/short strings
            if text and "Project-Id-Version:" not in text and len(text) >= 25:
                paragraphs.append(text)
        else:
            i += 1
    return "\n\n".join(paragraphs)

po_files = []
for root, _, filenames in os.walk(src_root):
    for fn in sorted(filenames):
        if fn.endswith(".po"):
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, src_root)
            po_files.append((rel, full))

total = 0
for rel, full in po_files:
    with open(full, "r", encoding="utf-8", errors="replace") as f:
        extracted = extract_msgstr(f.read())
    if not extracted:
        continue
    encoded = (extracted + "\n").encode("utf-8")
    if total + len(encoded) > max_bytes:
        break
    out_rel = os.path.splitext(rel)[0] + ".txt"
    out_path = os.path.join(dst_root, out_rel)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as out_f:
        out_f.write(encoded)
    total += len(encoded)

print(f"  -> extracted {total // 1024} KB of msgstr in {dst_root}")
PY
}

# Helper: fetch pre-2022 Wikipedia articles via MediaWiki API and convert wikitext to plain text
fetch_wikipedia() {
  local lang="$1"
  local dest="$HUMAN_DIR/wikipedia-$lang"
  local meta_file="$dest/_metadata.tsv"
  shift
  local titles=("$@")

  if [[ -f "$meta_file" ]] && [[ $(wc -l < "$meta_file") -ge 35 ]]; then
    echo "[skip] wikipedia-$lang already exists"
    return 0
  fi

  echo "[fetch] wikipedia-$lang (${#titles[@]} articles, pre-2022)"
  mkdir -p "$dest"
  : > "$meta_file"

  for title in "${titles[@]}"; do
    local slug
    slug="$(echo "$title" | tr ' /' '__' | tr -cd '[:alnum:]_-')"
    local out_txt="$dest/${slug}.txt"
    local encoded_title
    encoded_title="$(python3 -c 'import urllib.parse, sys; print(urllib.parse.quote(sys.argv[1]))' "$title")"
    local api_url="https://${lang}.wikipedia.org/w/api.php?action=query&redirects=1&prop=revisions&titles=${encoded_title}&rvstart=2021-12-31T00:00:00Z&rvdir=older&rvlimit=1&rvslots=main&rvprop=ids|timestamp|content&format=json"

    local json_file="$TMP_DIR/wiki_${lang}_${slug}.json"
    curl -sS -A "TellsCorpusResearch/1.0 (https://github.com/tells-corpus)" "$api_url" -o "$json_file"

    python3 - "$json_file" "$out_txt" "$meta_file" "$title" <<'PY'
import json, re, sys

json_path, out_txt, meta_file, req_title = sys.argv[1:5]
with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

pages = data.get("query", {}).get("pages", {})
if not pages:
    sys.exit(0)
page = next(iter(pages.values()))
revs = page.get("revisions", [])
if not revs:
    sys.exit(0)
rev = revs[0]
revid = rev.get("revid", "")
ts = rev.get("timestamp", "")
wikitext = rev.get("slots", {}).get("main", {}).get("*", "")
if not wikitext:
    sys.exit(0)

# Simple wikitext -> plain text converter
t = wikitext
# Remove comments and ref tags
t = re.sub(r"<!--.*?-->", "", t, flags=re.S)
t = re.sub(r"<ref[^>]*>.*?</ref>", "", t, flags=re.S | re.I)
t = re.sub(r"<ref[^>]*/?>", "", t, flags=re.I)
# Remove tables {| ... |}
for _ in range(3):
    t = re.sub(r"\{\|[^\{\}]*?\|\}", "", t, flags=re.S)
# Iteratively strip templates {{...}}
for _ in range(6):
    t = re.sub(r"\{\{[^{}]*\}\}", "", t)
# Remove File/Image/Archivo/Ficheiro links
t = re.sub(r"\[\[(?:File|Image|Archivo|Imagen|Ficheiro|Imagem):[^\]]*\]\]", "", t, flags=re.I)
# Convert [[target|label]] -> label and [[target]] -> target
t = re.sub(r"\[\[[^|\]]*\|([^\]]+)\]\]", r"\1", t)
t = re.sub(r"\[\[([^\]]+)\]\]", r"\1", t)
# External links [http://... label] -> label
t = re.sub(r"\[https?://\S+\s+([^\]]+)\]", r"\1", t)
t = re.sub(r"\[https?://\S+\]", "", t)
# Headings and bold/italic
t = re.sub(r"^=+\s*(.*?)\s*=+$", r"\1", t, flags=re.M)
t = t.replace("'''", "").replace("''", "")
# Remaining HTML tags
t = re.sub(r"<[^>]+>", "", t)
# Collapse blank lines
t = re.sub(r"\n{3,}", "\n\n", t).strip()

if len(t) < 300:
    sys.exit(0)

with open(out_txt, "w", encoding="utf-8") as f:
    f.write(t + "\n")

with open(meta_file, "a", encoding="utf-8") as mf:
    mf.write(f"{page.get('title', req_title)}\t{revid}\t{ts}\n")
PY
  done
  echo "  -> fetched $(wc -l < "$meta_file") articles in $dest"
}

# 1. English technical & human code pre-2022
fetch_git_commit "peps"        "https://github.com/python/peps.git"        "f2f542d54442d7304b95ff6652ec89b6e6a2d45b" "."    320
fetch_git_tag    "requests"    "https://github.com/psf/requests.git"       "v2.25.1" "." 250
fetch_git_tag    "express"     "https://github.com/expressjs/express.git"  "4.17.1"  "." 250
fetch_git_tag    "flask"       "https://github.com/pallets/flask.git"      "1.1.2"   "." 250
fetch_git_tag    "got"         "https://github.com/sindresorhus/got.git"   "v11.8.0" "." 250
fetch_git_tag    "ripgrep"     "https://github.com/BurntSushi/ripgrep.git" "12.1.1"  "." 300

# 2. Human UI pre-2022
fetch_git_commit "vuejs-org"   "https://github.com/vuejs/vuejs.org.git"    "05bb36f84a55237b6e2be503028d765f1f8c6392" "src"  300
fetch_git_tag    "svelte-site" "https://github.com/sveltejs/svelte.git"    "v3.31.0" "site" 250
fetch_git_tag    "jekyll-docs" "https://github.com/jekyll/jekyll.git"      "v4.2.0"  "docs" 250

# 3. Spanish & Portuguese technical docs pre-2022 (.po -> msgstr)
fetch_po_docs    "python-docs-es"    "https://github.com/python/python-docs-es.git"    "90b9fef3bae07048a7e7231870ef4fdcc5f8b393" 300
fetch_po_docs    "python-docs-pt-br" "https://github.com/python/python-docs-pt-br.git" "d715883f17e621083c41dbe5b9f9b7b4a0929a18" 300

# 4. Wikipedia ES (~40 varied articles, pre-2022)
ES_TITLES=(
  "Python" "Linux" "TCP/IP" "Base de datos relacional" "Compilador"
  "Criptografía" "Inteligencia artificial" "Algoritmo" "Sistema operativo" "Git"
  "Relatividad general" "Mecánica cuántica" "ADN" "Fotosíntesis" "Tabla periódica de los elementos"
  "Agujero negro" "Evolución biológica" "Termodinámica" "Penicilina" "Vacuna"
  "Jorge Luis Borges" "Gabriel García Márquez" "Frida Kahlo" "Tango" "Cine de Argentina"
  "Arquitectura gótica" "Renacimiento" "Mate (infusión)" "Fútbol" "Ajedrez"
  "Mercado Libre" "Telefónica" "Petróleos Mexicanos" "Banco Santander" "YPF"
  "Buenos Aires" "Ciudad de México" "Madrid" "Imperio incaico" "Revolución Industrial"
)
fetch_wikipedia "es" "${ES_TITLES[@]}"

# 5. Wikipedia PT (~40 varied articles, pre-2022)
PT_TITLES=(
  "Python" "Linux" "TCP/IP" "Banco de dados relacional" "Compilador"
  "Criptografia" "Inteligência artificial" "Algoritmo" "Sistema operacional" "Git"
  "Relatividade geral" "Mecânica quântica" "Ácido desoxirribonucleico" "Fotossíntese" "Tabela periódica"
  "Buraco negro" "Evolução" "Termodinâmica" "Penicilina" "Vacina"
  "Machado de Assis" "Clarice Lispector" "Fernando Pessoa" "Bossa nova" "Cinema do Brasil"
  "Arquitetura gótica" "Renascimento" "Chimarrão" "Futebol" "Xadrez"
  "Petrobras" "Embraer" "Vale S.A." "Nubank" "Mercado Livre"
  "São Paulo" "Rio de Janeiro" "Lisboa" "Império Inca" "Revolução Industrial"
)
fetch_wikipedia "pt" "${PT_TITLES[@]}"

echo "Done! Total human corpus size:"
du -sh "$HUMAN_DIR"
