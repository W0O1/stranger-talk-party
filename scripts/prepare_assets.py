"""Prepare optimized web assets from the external Stranger Talk art folder.

The source PNG files remain untouched. Run this script whenever the art in
``C:/Users/Jelly/Desktop/st`` is updated.
"""

from pathlib import Path

from PIL import Image


SOURCE = Path(r"C:\Users\Jelly\Desktop\st")
PROJECT = Path(__file__).resolve().parents[1]
SCENES = PROJECT / "assets" / "scenes" / "editorial"
PORTRAITS = PROJECT / "assets" / "portraits"
THUMBNAILS = PROJECT / "assets" / "portraits" / "thumbs"

SCENE_FILES = {
    "entry-desktop.webp": ("1.png", (2048, 1152)),
    "entry-mobile.webp": ("1-2.png", (1080, 1920)),
    "entry-cast.webp": ("1-3.png", (1080, 1920)),
    "party-desktop.webp": ("2.png", (1920, 1080)),
    "party-mobile.webp": ("2-2.png", (1080, 1920)),
    "party-eleven.webp": ("2-3.png", (1080, 1920)),
    "rules-desktop.webp": ("3.png", (2048, 1152)),
    "rules-mobile.webp": ("3-1.png", (1080, 1920)),
    "game-desktop.webp": ("4.png", (1920, 1080)),
    "game-mobile.webp": ("4-1.png", (1080, 1920)),
    "lab-desktop.webp": ("5.png", (1920, 1080)),
    "lab-mobile.webp": ("5-1.png", (1080, 1920)),
}


def slug(name: str) -> str:
    return "henry" if name == "001" else name.lower().replace("_", "-")


def fit(image: Image.Image, bounds: tuple[int, int]) -> Image.Image:
    result = image.copy()
    result.thumbnail(bounds, Image.Resampling.LANCZOS)
    return result


def save_webp(image: Image.Image, destination: Path, quality: int) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    if image.mode not in {"RGB", "RGBA"}:
        image = image.convert("RGBA" if "transparency" in image.info else "RGB")
    image.save(destination, "WEBP", quality=quality, method=6, exact=image.mode == "RGBA")


def prepare_scenes() -> None:
    for output_name, (source_name, bounds) in SCENE_FILES.items():
        source = SOURCE / source_name
        with Image.open(source) as image:
            save_webp(fit(image, bounds), SCENES / output_name, 84)


def prepare_portraits() -> None:
    for source in sorted((SOURCE / "character-avatars").glob("*.png")):
        with Image.open(source) as image:
            square = image.convert("RGB")
            save_webp(fit(square, (512, 512)), PORTRAITS / f"{slug(source.stem)}.webp", 84)
            save_webp(fit(square, (128, 128)), THUMBNAILS / f"{slug(source.stem)}.webp", 80)


if __name__ == "__main__":
    prepare_scenes()
    prepare_portraits()
    print(f"Prepared assets in {PROJECT / 'assets'}")
