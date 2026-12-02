#!/usr/bin/env python3
"""Renomeia JPEGs pela data EXIF, sem sobrescrever arquivos.

Instalação: python -m pip install Pillow
Prévia:     python renomear_fotos.py /caminho/das/fotos --simular
Execução:   python renomear_fotos.py /caminho/das/fotos

Examina somente a pasta indicada. Usa DateTimeOriginal, DateTimeDigitized
ou DateTime, nessa ordem, sem converter o fuso horário. Fotos sem data válida
permanecem intactas. Colisões recebem os sufixos _1, _2, etc.
"""

import argparse
from datetime import datetime
import os
from pathlib import Path
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit("Instale a dependência: python -m pip install Pillow")


def data_exif(arquivo: Path) -> datetime | None:
    with Image.open(arquivo) as imagem:
        exif = imagem.getexif()
        detalhes = exif.get_ifd(34665)  # IFD Exif
        valores = (
            detalhes.get(36867, exif.get(36867)),  # DateTimeOriginal
            detalhes.get(36868, exif.get(36868)),  # DateTimeDigitized
            exif.get(306),  # DateTime
        )
        for valor in valores:
            if isinstance(valor, bytes):
                valor = valor.decode("ascii", errors="replace")
            if isinstance(valor, str):
                try:
                    return datetime.strptime(valor.strip("\x00 "), "%Y:%m:%d %H:%M:%S")
                except ValueError:
                    continue
    return None


def renomear(pasta: Path, simular: bool = False) -> int:
    erros = 0
    reservados = set()
    arquivos = sorted(pasta.iterdir(), key=lambda p: p.name)
    for origem in arquivos:
        if origem.is_symlink() or not origem.is_file():
            continue
        if origem.suffix.lower() not in {".jpg", ".jpeg"}:
            continue
        try:
            data = data_exif(origem)
            if data is None:
                print(f"Ignorada (sem data EXIF válida): {origem.name}")
                continue
            base = data.strftime("%Y-%m-%d_%H%M%S")
            numero = 0
            while True:
                sufixo = f"_{numero}" if numero else ""
                destino = pasta / f"{base}{sufixo}.jpg"
                if destino == origem:
                    print(f"Já está nomeada: {origem.name}")
                    break
                if os.path.lexists(destino) or destino in reservados:
                    numero += 1
                    continue
                if simular:
                    reservados.add(destino)
                else:
                    try:
                        # Criação atômica: falha se o destino surgir entre a
                        # verificação e esta chamada. Nunca substitui o destino.
                        os.link(origem, destino)
                    except FileExistsError:
                        numero += 1
                        continue
                    # Remove o nome antigo somente após criar o novo.
                    # Se falhar, ambos permanecem e o erro é informado.
                    origem.unlink()
                print(f"{'[SIMULAÇÃO] ' if simular else ''}{origem.name} -> {destino.name}")
                break
        except Exception as erro:
            erros += 1
            print(f"Erro em {origem.name}: {erro}", file=sys.stderr)
    return 1 if erros else 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("pasta", type=Path, help="Pasta com fotos JPG/JPEG")
    parser.add_argument("--simular", action="store_true", help="Mostra as alterações sem executá-las")
    args = parser.parse_args()
    if not args.pasta.is_dir():
        parser.error("A pasta informada não existe ou não é um diretório.")
    return renomear(args.pasta, args.simular)


if __name__ == "__main__":
    sys.exit(main())
