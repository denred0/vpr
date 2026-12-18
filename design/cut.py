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
    # Ручка, тетрадь и карандаш для окна перед вариантом.
    supplies = cut(Image.open(SOURCE / "supplies.jpeg"))
    supplies.thumbnail((480, 480))
    supplies.save(OUT / "supplies.webp", quality=88)
    # Наушники для окна перед английским: первое задание — аудирование.
    headphones = cut(Image.open(SOURCE / "headphones.jpeg"))
    headphones.thumbnail((480, 480))
    headphones.save(OUT / "headphones.webp", quality=88)
    cut_sheet("objects.jpeg", 3, 2, NAMES, quality=90)
    # Картинки по смыслу вместо галки: итог варианта, 404, вход, результаты, отзыв, перерыв, ожидание.
    cut_sheet("pictures-1.jpeg", 3, 2, ["trophy", "checks", "sprout", "magnifier", "key", "chart"])
    cut_sheet("pictures-2.jpeg", 2, 2, ["airplane", "tea", "hourglass", "devices"])


def cut_sheet(source: str, columns: int, rows: int, names: list[str], quality: int = 88) -> None:
    """Лист из Gemini делится на равные клетки, в каждой один предмет."""
    sheet = Image.open(SOURCE / source)
    width, height = sheet.width // columns, sheet.height // rows
    for index, name in enumerate(names):
        left, top = index % columns * width, index // columns * height
        picture = cut(sheet.crop((left, top, left + width, top + height)))
        picture.thumbnail((480, 480))
        picture.save(OUT / f"{name}.webp", quality=quality)


if __name__ == "__main__":
    main()
