#!/usr/bin/env python3
"""Renomeia fotos de uma pasta pela data EXIF no formato AAAA-MM-DD_HHMMSS.jpg,
sem sobrescrever arquivos existentes.
"""

from __future__ import annotations

import argparse
from datetime import datetime
import errno
import os
from pathlib import Path
import sys
from PIL import ExifTags, Image, UnidentifiedImageError

JPEG_EXTENSIONS = {".jpg", ".jpeg"}
DATE_FORMATS = ("%Y:%m:%d %H:%M:%S", "%Y-%m-%d %H:%M:%S")
EXIF_DATE_TAG_IDS = (
    36867,  # DateTimeOriginal
    36868,  # DateTimeDigitized
    306,    # DateTime
)


def parse_exif_datetime(raw_value: object) -> datetime | None:
    """Converte um valor de tag EXIF de data/hora para datetime."""
    if isinstance(raw_value, bytes):
        raw_value = raw_value.decode("utf-8", errors="ignore")
    if not isinstance(raw_value, str):
        return None

    cleaned = raw_value.replace("\x00", "").strip()
    if not cleaned:
        return None

    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(cleaned, fmt)
        except ValueError:
            continue
    return None


def get_exif_datetime(image_path: Path) -> datetime | None:
    """Lê a data/hora EXIF prioritária de uma imagem (Original > Digitized > DateTime)."""
    try:
        with Image.open(image_path) as img:
            exif = img.getexif()
    except (UnidentifiedImageError, OSError):
        return None

    if exif is None:
        return None

    exif_ifd = exif.get_ifd(ExifTags.IFD.Exif)
    sources = (exif_ifd, exif)

    for tag_id in EXIF_DATE_TAG_IDS:
        for source in sources:
            if tag_id in source:
                parsed = parse_exif_datetime(source[tag_id])
                if parsed is not None:
                    return parsed
    return None


def resolve_unique_target(
    source: Path,
    dt: datetime,
    reserved_paths: set[Path] | None = None,
) -> Path:
    """Calcula o caminho de destino AAAA-MM-DD_HHMMSS.jpg sem sobrescrever arquivos."""
    stem_base = dt.strftime("%Y-%m-%d_%H%M%S")
    ext = ".jpg" if source.suffix.lower() in JPEG_EXTENSIONS else source.suffix.lower()
    parent = source.parent
    reserved = reserved_paths or set()

    candidate = parent / f"{stem_base}{ext}"
    if candidate == source:
        return candidate

    index = 1
    while candidate.exists() or candidate in reserved:
        candidate = parent / f"{stem_base}_{index}{ext}"
        if candidate == source:
            return candidate
        index += 1

    return candidate


def safe_rename_no_overwrite(source: Path, target: Path) -> Path:
    """Renomeia source para target garantindo que nenhum arquivo existente seja sobrescrito.

    Se target passar a existir entre a verificação e a renomeação, incrementa o sufixo.
    """
    stem = target.stem
    ext = target.suffix
    parent = target.parent
    candidate = target
    index = 1

    while True:
        if candidate == source:
            return candidate
        try:
            # os.link falha com FileExistsError se o destino já existir (operação atômica).
            os.link(source, candidate)
        except FileExistsError:
            candidate = parent / f"{stem}_{index}{ext}"
            index += 1
            continue
        except OSError as exc:
            # Sistemas de arquivos sem suporte a hardlink (ex.: FAT32/exFAT/Windows)
            if exc.errno in (errno.EPERM, errno.ENOTSUP, errno.EOPNOTSUPP, errno.EXDEV):
                if candidate.exists():
                    candidate = parent / f"{stem}_{index}{ext}"
                    index += 1
                    continue
                source.rename(candidate)
                return candidate
            raise
        else:
            source.unlink()
            return candidate


def iter_photos(directory: Path, recursive: bool, extensions: set[str]) -> list[Path]:
    """Lista arquivos de foto na pasta (ordenados para resultado determinístico)."""
    iterator = directory.rglob("*") if recursive else directory.iterdir()
    files = [
        p for p in iterator
        if p.is_file() and p.suffix.lower() in extensions
    ]
    return sorted(files)


def rename_photos(
    directory: Path,
    *,
    dry_run: bool = False,
    recursive: bool = False,
    fallback_mtime: bool = False,
    extensions: set[str] | None = None,
) -> dict[str, int]:
    """Renomeia fotos da pasta pela data EXIF e retorna estatísticas da execução."""
    if not directory.is_dir():
        raise NotADirectoryError(f"Pasta não encontrada: {directory}")

    exts = extensions or JPEG_EXTENSIONS
    photos = iter_photos(directory, recursive=recursive, extensions=exts)
    stats = {"renomeados": 0, "ignorados_ja_corretos": 0, "ignorados_sem_exif": 0, "erros": 0}
    reserved_paths: set[Path] = set()

    for photo in photos:
        dt = get_exif_datetime(photo)
        date_source = "EXIF"
        if dt is None and fallback_mtime:
            dt = datetime.fromtimestamp(photo.stat().st_mtime)
            date_source = "mtime"

        if dt is None:
            stats["ignorados_sem_exif"] += 1
            print(f"[SEM EXIF] Ignorado: {photo.name}")
            continue

        target = resolve_unique_target(photo, dt, reserved_paths=reserved_paths if dry_run else None)
        if target == photo:
            stats["ignorados_ja_corretos"] += 1
            if dry_run:
                reserved_paths.add(target)
            print(f"[OK] Já está no padrão: {photo.name}")
            continue

        if dry_run:
            reserved_paths.add(target)
            stats["renomeados"] += 1
            print(f"[SIMULAÇÃO - {date_source}] {photo.name} -> {target.name}")
            continue

        try:
            final_target = safe_rename_no_overwrite(photo, target)
        except OSError as exc:
            stats["erros"] += 1
            print(f"[ERRO] {photo.name}: {exc}", file=sys.stderr)
            continue

        stats["renomeados"] += 1
        print(f"[RENOMEADO - {date_source}] {photo.name} -> {final_target.name}")

    return stats


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Renomeia fotos de uma pasta pela data EXIF (AAAA-MM-DD_HHMMSS.jpg), sem sobrescrever arquivos."
    )
    parser.add_argument(
        "pasta",
        nargs="?",
        default=".",
        type=Path,
        help="Caminho da pasta com as fotos (padrão: pasta atual).",
    )
    parser.add_argument(
        "-n",
        "--dry-run",
        action="store_true",
        help="Simula as renomeações sem alterar nenhum arquivo.",
    )
    parser.add_argument(
        "-r",
        "--recursive",
        action="store_true",
        help="Inclui subpastas recursivamente.",
    )
    parser.add_argument(
        "--fallback-mtime",
        action="store_true",
        help="Usa a data de modificação do arquivo quando não houver data EXIF.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        stats = rename_photos(
            args.pasta.resolve(),
            dry_run=args.dry_run,
            recursive=args.recursive,
            fallback_mtime=args.fallback_mtime,
        )
    except NotADirectoryError as exc:
        print(f"Erro: {exc}", file=sys.stderr)
        return 1

    print(
        f"\nResumo: {stats['renomeados']} renomeado(s), "
        f"{stats['ignorados_ja_corretos']} já correto(s), "
        f"{stats['ignorados_sem_exif']} sem EXIF, "
        f"{stats['erros']} erro(s)."
    )
    return 0 if stats["erros"] == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
