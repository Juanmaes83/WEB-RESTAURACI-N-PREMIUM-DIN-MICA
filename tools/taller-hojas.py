"""Empaqueta las 49 poses originales del Taller. Ejecutar desde la raíz."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

dest = Path("assets/biblioteca/taller-animaciones")
meta = dest / "PROVENANCE.json"
data = json.loads(meta.read_text(encoding="utf-8"))
frames = sorted(Path("tools/taller-pintor").glob("pintor-*.webp"))
assert [f.name for f in frames] == [f"pintor-{i:02}.webp" for i in range(49)]
# Seis columnas y cinco filas por hoja, dentro de 4096 px por eje.
for index, (start, end) in enumerate(((0, 28), (28, 49))):
    sheet = Image.new("RGBA", (6 * 640, ((end-start+5)//6) * 600))
    for pos, source in enumerate(frames[start:end]):
        with Image.open(source) as image:
            assert image.size == (720, 675) and "A" in image.getbands(), source
            frame = image.resize((640, 600), Image.Resampling.LANCZOS)
            sheet.paste(frame, (pos % 6 * 640, pos // 6 * 600))
    name = f"pintor-hoja-{index}"
    file = dest / (name + ".webp")
    sheet.save(file, quality=92, method=5)
    with Image.open(file) as check:
        assert check.size == sheet.size
        assert check.getchannel("A").tobytes() == sheet.getchannel("A").tobytes()
    data["piezas"][name] = {
        "archivo": file.name,
        "es": f"Pintor del Taller, poses {start} a {end-1}",
        "en": f"Workshop painter, poses {start} to {end-1}",
        "sha256": sha256(file.read_bytes()).hexdigest(),
        "generacion": {"model": "Blender 5.2 · Cycles", "job": "tools/taller-hojas.py"}
    }
meta.write_text(json.dumps(data, ensure_ascii=False, indent=1)+"\n", encoding="utf-8")
