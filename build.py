"""Production build for Twisted Visage.

Copies the dependency-free site into dist/ and converts the supplied PNG
artwork to WebP at high quality, preserving aspect ratio and alpha.
Source assets are never modified.
"""
from pathlib import Path
import re
import shutil

from PIL import Image

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
SOURCE_FOLDERS = ("assets/twisted-visage", "assets/cheesy_docs")
TEXT_FILES = ("index.html", "styles.css", "content-defaults.js", "app.js", "admin.html", "admin.css", "admin.js")


def main() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir(parents=True)

    # Rewrite asset references to optimized WebP files in the build output.
    for name in TEXT_FILES:
        text = (ROOT / name).read_text(encoding="utf-8")
        text = re.sub(r"(assets/[^'\"\s)]+)\.png", r"\1.webp", text)
        # app.js defines most filenames as quoted strings appended to IMG.
        if name == "app.js":
            text = text.replace(".png'", ".webp'").replace('.png"', '.webp"')
        # Shared defaults keep source filenames in `file`, but their `img`
        # values must point at the optimized WebP build.
        if name == "content-defaults.js":
            text = re.sub(r"img:\s*'([^']+)\.png'", lambda m: f"img: '{m.group(1)}.webp'", text)
        (DIST / name).write_text(text, encoding="utf-8", newline="\n")

    # Optimize portfolio artwork to WebP; copy logos and the favicon as-is.
    total_before = 0
    total_after = 0
    for folder in SOURCE_FOLDERS:
        source_dir = ROOT / folder
        target_dir = DIST / folder
        target_dir.mkdir(parents=True, exist_ok=True)
        for source in sorted(source_dir.iterdir()):
            if not source.is_file():
                continue
            if source.suffix.lower() != ".png":
                shutil.copy2(source, target_dir / source.name)
                continue
            target = target_dir / (source.stem + ".webp")
            with Image.open(source) as image:
                image.load()
                image.save(target, format="WEBP", quality=86, method=6)
            total_before += source.stat().st_size
            total_after += target.stat().st_size

    print(f"Built: {DIST}")
    print(f"Images: {total_before / 1024 / 1024:.1f} MiB -> {total_after / 1024 / 1024:.1f} MiB (WebP)")
    print(f"Files: {', '.join(TEXT_FILES)}")


if __name__ == "__main__":
    main()
