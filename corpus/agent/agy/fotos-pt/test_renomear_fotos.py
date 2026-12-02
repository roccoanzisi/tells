import io
from pathlib import Path
import tempfile
import unittest

from PIL import ExifTags, Image

from renomear_fotos import get_exif_datetime, rename_photos


def create_jpeg_with_exif(
    path: Path,
    *,
    date_original: str | None = None,
    date_digitized: str | None = None,
    date_time: str | None = None,
    marker_color: tuple[int, int, int] = (255, 0, 0),
) -> None:
    img = Image.new("RGB", (16, 16), color=marker_color)
    exif = img.getexif()
    has_exif = False
    if date_time is not None:
        exif[306] = date_time
        has_exif = True
    if date_original is not None or date_digitized is not None:
        exif_ifd = exif.get_ifd(ExifTags.IFD.Exif)
        if date_original is not None:
            exif_ifd[36867] = date_original
            has_exif = True
        if date_digitized is not None:
            exif_ifd[36868] = date_digitized
            has_exif = True

    buf = io.BytesIO()
    if has_exif:
        img.save(buf, format="JPEG", exif=exif)
    else:
        img.save(buf, format="JPEG")
    path.write_bytes(buf.getvalue())


class TestRenomearFotos(unittest.TestCase):
    def test_rename_priority_and_no_overwrite(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)

            # 1. Foto com DateTimeOriginal (deve priorizar sobre DateTime 306)
            p1 = folder / "IMG_0001.JPG"
            create_jpeg_with_exif(
                p1,
                date_original="2024:05:06 07:08:09",
                date_time="2025:01:01 00:00:00",
                marker_color=(10, 20, 30),
            )

            # 2. Segunda foto com a mesma data EXIF (colisão -> _1.jpg)
            p2 = folder / "IMG_0002.jpeg"
            create_jpeg_with_exif(
                p2,
                date_original="2024:05:06 07:08:09",
                marker_color=(40, 50, 60),
            )

            # 3. Foto com apenas DateTime (tag 306)
            p3 = folder / "foto_antiga.jpg"
            create_jpeg_with_exif(
                p3,
                date_time="2023:12:31 23:59:59",
                marker_color=(70, 80, 90),
            )

            # 4. Foto sem EXIF (deve ser ignorada)
            p4 = folder / "sem_exif.jpg"
            create_jpeg_with_exif(p4)

            # 5. Arquivo já existente que não deve ser sobrescrito
            existing = folder / "2023-12-31_235959.jpg"
            existing.write_bytes(b"conteudo-protegido")

            # Primeiro, dry-run não deve alterar nada
            dry_stats = rename_photos(folder, dry_run=True)
            self.assertEqual(dry_stats["renomeados"], 3)
            self.assertEqual(dry_stats["ignorados_sem_exif"], 2)
            self.assertTrue(p1.exists() and p2.exists() and p3.exists() and p4.exists())
            self.assertEqual(existing.read_bytes(), b"conteudo-protegido")

            # Execução real
            stats = rename_photos(folder, dry_run=False)
            self.assertEqual(stats["renomeados"], 3)
            self.assertEqual(stats["ignorados_sem_exif"], 2)
            self.assertEqual(stats["erros"], 0)

            self.assertTrue((folder / "2024-05-06_070809.jpg").exists())
            self.assertTrue((folder / "2024-05-06_070809_1.jpg").exists())
            self.assertTrue((folder / "2023-12-31_235959_1.jpg").exists())
            self.assertEqual(existing.read_bytes(), b"conteudo-protegido")
            self.assertTrue(p4.exists())

            # Rodar novamente deve manter tudo idempotente
            stats_again = rename_photos(folder, dry_run=False)
            self.assertEqual(stats_again["renomeados"], 0)
            self.assertEqual(stats_again["ignorados_ja_corretos"], 3)
            self.assertEqual(stats_again["ignorados_sem_exif"], 2)

    def test_invalid_exif_date_ignored(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            p = folder / "corrompida.jpg"
            create_jpeg_with_exif(p, date_original="0000:00:00 00:00:00")
            self.assertIsNone(get_exif_datetime(p))
            stats = rename_photos(folder)
            self.assertEqual(stats["ignorados_sem_exif"], 1)
            self.assertTrue(p.exists())


if __name__ == "__main__":
    unittest.main()
