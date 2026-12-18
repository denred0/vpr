"""Режет листы с фотографиями к заданиям по окружающему миру и сжимает их в webp.

Запуск из корня проекта: python design/world.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / "src" / "images" / "okr"
# На листе четыре фотографии, между ними белая полоса.
CELLS = [(0, 0), (580, 0), (0, 436), (580, 436)]
SIZE = (572, 428)
SHEETS = {
    "okr-1-animals": ["giraffe", "koala", "polar-bear", "kangaroo"],
    "okr-animals-2": ["zebra", "hippo", "bison", "llama"],
    "okr-animals-3": ["reindeer", "arctic-fox", "camel", "sloth"],
    "okr-animals-4": ["brown-bear", "squirrel", "saiga", "penguin"],
    "okr-animals-5": ["seal", "skunk", "gopher", "panda"],
    "okr-economy-1": ["harvester", "factory", "market", "train"],
    "okr-economy-2": ["supermarket", "cows", "steel", "port"],
}
WHOLE = {"okr-1-building": "building", "body": "body"}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for sheet, names in SHEETS.items():
        image = Image.open(ROOT / "source" / f"{sheet}.jpeg")
        for name, (x, y) in zip(names, CELLS):
            image.crop((x, y, x + SIZE[0], y + SIZE[1])).save(OUT / f"{name}.webp", quality=86)
    # Сайгак с листа вышел без своего носа-хоботка, его перерисовали отдельно.
    Image.open(ROOT / "source" / "okr-saiga.jpeg").resize(SIZE, Image.LANCZOS).save(OUT / "saiga.webp", quality=86)
    for source, name in WHOLE.items():
        Image.open(ROOT / "source" / f"{source}.jpeg").save(OUT / f"{name}.webp", quality=88)


if __name__ == "__main__":
    main()
