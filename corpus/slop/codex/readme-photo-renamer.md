# Photo Renamer

Herramienta de línea de comandos para ordenar nombres de fotografías por fecha de captura. Lee los metadatos EXIF y propone nombres como `2026-07-18_143205.jpg`.

El modo predeterminado muestra una simulación. Los archivos se renombran únicamente al agregar `--apply`.

## Instalación desde el repositorio

Requiere Python 3.11 o posterior. Las dependencias de lectura EXIF se instalan junto con el paquete.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install .
photo-renamer --help
```

En Windows, activa el entorno con `.venv\Scripts\activate`.

## Uso

```bash
# Revisar cambios sin modificar fotografías
photo-renamer ./fotos

# Incluir subdirectorios
photo-renamer ./fotos --recursive

# Aplicar y guardar el registro necesario para deshacer
photo-renamer ./fotos --apply --manifest ./renombrado.json

# Revertir los cambios registrados
photo-renamer undo ./renombrado.json --apply
```

`undo` también muestra una simulación cuando no recibe `--apply`. Guarda el manifiesto fuera de la carpeta de fotografías y conserva una copia de respaldo antes de una operación masiva.

## Opciones de renombrado

| Opción | Valor predeterminado | Descripción |
| --- | --- | --- |
| `--recursive` | Desactivada | Recorre subdirectorios sin seguir enlaces simbólicos. |
| `--apply` | Desactivada | Ejecuta el plan después de validarlo. |
| `--manifest PATH` | Sin valor | Registro JSON; obligatorio con `--apply`. |
| `--fallback mtime` | Sin alternativa | Usa la modificación del archivo si falta la fecha EXIF. |
| `--on-conflict error\|suffix` | `error` | Aborta o agrega un sufijo numérico si el destino está ocupado. |

La primera versión admite `.jpg` y `.jpeg`, sin distinguir mayúsculas. Otros archivos se omiten. Los nombres de destino usan la extensión en minúsculas.

## Fechas y colisiones

Se usa `DateTimeOriginal` como hora local de captura. Si no hay un desplazamiento de zona horaria en los metadatos, la herramienta no intenta inventarlo ni convertir la fecha a UTC. La alternativa `mtime` usa la zona local del sistema y se identifica en la vista previa.

Una fotografía sin fecha válida se omite y se informa. Con `--on-conflict suffix`, las colisiones producen nombres como `2026-07-18_143205_001.jpg`. El plan se genera en orden de ruta para que el resultado sea reproducible con la misma entrada.

No se sobrescriben archivos. Los intercambios de nombres utilizan nombres temporales dentro del mismo directorio. El manifiesto registra cada operación completada; una interrupción puede dejar una ejecución parcial que debe revisarse antes de reintentar.

## Registro y recuperación

El manifiesto incluye versión de formato, rutas absolutas originales y nuevas, y una huella SHA-256 del archivo. Al deshacer, se comprueba que el destino corresponda al archivo registrado y que la ruta original esté libre. Si alguna comprobación falla, la herramienta aborta antes de modificar archivos.

No edites el manifiesto ni muevas las fotografías antes de deshacer. El registro permite revertir nombres; no recupera archivos borrados ni sustituye una copia de respaldo.

## Códigos de salida

- `0`: operación completada; puede haber archivos omitidos, detallados en la salida.
- `1`: error de lectura, permisos, colisión o ejecución.
- `2`: argumentos inválidos.

## Desarrollo

```bash
python -m pip install -e '.[dev]'
pytest
```

Las pruebas usan fotografías de muestra y directorios temporales; no deben modificar la colección personal de quien las ejecuta.
