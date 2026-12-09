"""Gather verified slide images in bounded, labeled JPEG contact sheets."""

import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps


def contact_sheet(paths, target, cols, width, height, label_height=22):
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * width, rows * (height + label_height)), '#e2ded5')
    draw = ImageDraw.Draw(sheet)
    for index, path in enumerate(paths):
        x = index % cols * width
        y = index // cols * (height + label_height)
        with Image.open(path) as original:
            frame = ImageOps.contain(original.convert('RGB'), (width - 10, height - 4))
            sheet.paste(frame, (x + (width - frame.width) // 2, y + (height - frame.height) // 2))
        draw.text((x + 8, y + height + 2), path.stem, fill='#1c1c1d')
    sheet.save(target, quality=82, optimize=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('evidence', type=Path)
    parser.add_argument('registry', type=Path)
    parser.add_argument('--decks', help='Comma-separated IDs from a scoped capture')
    args = parser.parse_args()
    directory = args.evidence / 'contacts'
    directory.mkdir(exist_ok=True)
    registry = json.loads(args.registry.read_text())['decks']
    if args.decks:
        ids = set(args.decks.split(','))
        registry = [deck for deck in registry if deck['id'] in ids]
        if len(registry) != len(ids):
            parser.error('Include only known presentation IDs')
    covers = [args.evidence / (deck['id'] + '-cover.jpg') for deck in registry]
    contact_sheet(covers, directory / 'all-covers.jpg', 8, 208, 124)
    for deck in registry:
        if deck['id'].startswith('legacy-'):
            continue
        folder = args.evidence / 'slides'
        paths = [folder / f"{deck['id']}-{number:02}.jpg" for number in range(1, deck['slideCount'] + 1)]
        contact_sheet(paths, directory / (deck['id'] + '-slides.jpg'), 4, 260, 165)
    representative = [args.evidence / 'slides' / f"{deck['id']}-{(deck['slideCount'] + 1) // 2:02}.jpg"
                      for deck in registry if not deck['id'].startswith('legacy-')]
    contact_sheet(representative, directory / 'representative-interiors.jpg', 8, 208, 125)


if __name__ == '__main__':
    main()
