# PhotoSort CLI

A fast, lightweight command-line tool for batch-renaming and organizing photos using EXIF metadata (capture date, camera model, and resolution).

## Features

- **EXIF-based naming**: Rename files using customizable templates like `{year}-{month}-{day}_{hour}{minute}{second}_{model}`.
- **Dry-run mode**: Preview all rename operations before touching a single file.
- **Collision handling**: Automatically appends incremental suffixes (`_01`, `_02`) when timestamps match.
- **Recursive scanning**: Process nested folders or target a single directory.
- **Format support**: Works with `.jpg`, `.jpeg`, `.png`, `.heic`, `.cr2`, `.nef`, and `.arw`.

## Installation

```bash
pip install photosort-cli
```

Or install from source:

```bash
git clone https://github.com/example/photosort-cli.git
cd photosort-cli
pip install -e .
```

## Usage

Preview changes in a folder without modifying files:

```bash
photosort ./vacation-photos --dry-run
```

Rename files in place using a custom pattern:

```bash
photosort ./vacation-photos --pattern "{year}/{month}/{year}-{month}-{day}_{seq}" --recursive
```

### Options

| Flag | Description | Default |
| --- | --- | --- |
| `--pattern`, `-p` | Output filename template | `{year}-{month}-{day}_{hour}{minute}{second}` |
| `--recursive`, `-r` | Include subdirectories | `false` |
| `--dry-run`, `-n` | Print changes without renaming | `false` |
| `--fallback-mtime` | Use file modification time if EXIF is missing | `true` |

## License

MIT
