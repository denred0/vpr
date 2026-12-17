"""Вырезает белый фон у исходников из design/source и кладёт готовые webp в src/images.

Запуск из корня проекта: python design/cut.py
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "source"
OUT = ROOT.parent / "src" / "images"
# Шестой предмет на листе, старая летящая птица, на сайте не используется.
NAMES = ["math", "russian", "world", "reading", "english"]


def cut(image: Image.Image) -> Image.Image:
    rgb = np.asarray(image.convert("RGB")).astype(float)
    darkness = 255 - rgb.min(axis=2)
    labels, count = ndimage.label(darkness <= 8)
    sizes = ndimage.sum_labels(np.ones_like(darkness), labels, np.arange(count + 1))
    sizes[0] = 0
    # Просветы между предметами бывают совсем маленькими, поэтому порог низкий.
    # Совсем крошечные белые точки (блик в глазу) остаются частью рисунка.
    background = (sizes >= 4)[labels]
    # Углы просветов размыты: фон там сероватый, добираем его от найденного края.
    greyish = (darkness <= 36) & (rgb.max(axis=2) - rgb.min(axis=2) <= 14)
    background = ndimage.binary_dilation(background, iterations=3, mask=background | greyish)
    edge = ndimage.binary_dilation(background, iterations=2) & ~background
    alpha = np.where(background, 0.0, 1.0)
    alpha[edge] = np.clip(darkness[edge] / 110, 0.05, 1)
    safe = np.maximum(alpha, 0.05)[..., None]
    color = np.clip((rgb - 255 * (1 - safe)) / safe, 0, 255)
    result = np.dstack([color, alpha * 255]).astype("uint8")
    cutout = Image.fromarray(result, "RGBA")
    box = Image.fromarray(((alpha > 0.5) * 255).astype("uint8")).getbbox()
    return cutout.crop(box)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    cut(Image.open(SOURCE / "jackdaw.jpeg")).save(OUT / "jackdaw.webp", quality=90)
    sheet = Image.open(SOURCE / "objects.jpeg")
    width, height = sheet.width // 3, sheet.height // 2
    for index, name in enumerate(NAMES):
        left, top = index % 3 * width, index // 3 * height
        cut(sheet.crop((left, top, left + width, top + height))).save(OUT / f"{name}.webp", quality=90)


if __name__ == "__main__":
    main()
