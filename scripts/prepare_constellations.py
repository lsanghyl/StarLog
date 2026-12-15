import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "data/raw/constellationship.fab"
STARS = ROOT / "public/data/stars.json"
OUTPUT = ROOT / "public/data/constellations.json"

ZODIAC = {
    "Ari": ("Aries", "양자리"),
    "Tau": ("Taurus", "황소자리"),
    "Gem": ("Gemini", "쌍둥이자리"),
    "Cnc": ("Cancer", "게자리"),
    "Leo": ("Leo", "사자자리"),
    "Vir": ("Virgo", "처녀자리"),
    "Lib": ("Libra", "천칭자리"),
    "Sco": ("Scorpius", "전갈자리"),
    "Sgr": ("Sagittarius", "궁수자리"),
    "Cap": ("Capricornus", "염소자리"),
    "Aqr": ("Aquarius", "물병자리"),
    "Psc": ("Pisces", "물고기자리")
}

with STARS.open(encoding="utf-8") as file:
    stars = json.load(file)

star_map = {
    star["hip"]: star
    for star in stars
    if star["hip"] is not None
}

constellations = []
missing_stars = set()

with SOURCE.open(encoding="utf-8-sig") as file:
    for line in file:
        parts = line.split("#", 1)[0].split()

        if not parts:
            continue

        abbreviation = parts[0].title()

        if abbreviation not in ZODIAC:
            continue

        count = int(parts[1])
        hips = list(map(int, parts[2:]))

        if len(hips) != count * 2:
            raise ValueError(
                f"Invalid line data: {abbreviation}"
            )

        segments = []

        for i in range(0, len(hips), 2):
            a, b = hips[i], hips[i + 1]

            if a not in star_map:
                missing_stars.add(a)

            if b not in star_map:
                missing_stars.add(b)

            segments.append([a, b])

        english, korean = ZODIAC[abbreviation]

        constellations.append({
            "id": abbreviation,
            "name": english,
            "nameKo": korean,
            "segments": segments
        })

constellations.sort(
    key=lambda c: list(ZODIAC).index(c["id"])
)

if {c["id"] for c in constellations} != set(ZODIAC):
    raise ValueError("Some zodiac constellations are missing.")

print("=== Zodiac Constellations ===")

for constellation in constellations:
    print(
        f'{constellation["name"]:15} '
        f'{len(constellation["segments"]):3} segments'
    )

print(f"\nTotal constellations: {len(constellations)}")

total_segments = sum(
    len(c["segments"]) for c in constellations
)

print(f"Total segments: {total_segments}")
print(f"Missing stars: {len(missing_stars)}")

if missing_stars:
    print("Missing HIP IDs:", sorted(missing_stars))

with OUTPUT.open("w", encoding="utf-8") as file:
    json.dump(
        constellations,
        file,
        ensure_ascii=False,
        indent=2
    )

print(f"Output: {OUTPUT}")