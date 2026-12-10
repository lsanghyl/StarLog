import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "data/raw/hygdata_v41.csv"
OUTPUT = ROOT / "public/data/stars.json"

MAG_LIMIT = 6.5

stars = []

with SOURCE.open(encoding="utf-8-sig") as file:
    reader = csv.DictReader(file)

    for row in reader:
        # 태양은 별도로 모델링할 예정이므로 제외
        if row["id"] == "0":
            continue

        if not row["ra"] or not row["dec"] or not row["mag"]:
            continue

        magnitude = float(row["mag"])

        if magnitude > MAG_LIMIT:
            continue

        star = {
            "id": int(row["id"]),
            "hip": int(row["hip"]) if row["hip"] else None,
            "name": row["proper"] or "",
            "ra": float(row["ra"]) * 15,
            "dec": float(row["dec"]),
            "mag": magnitude,
            "ci": float(row["ci"]) if row["ci"] else None,
            "con": row["con"] or ""
        }

        stars.append(star)

stars.sort(key=lambda star: star["mag"])

OUTPUT.parent.mkdir(parents=True, exist_ok=True)

with OUTPUT.open("w", encoding="utf-8") as file:
    json.dump(stars, file, ensure_ascii=False, separators=(",", ":"))

print(f"Total stars: {len(stars)}")
print(f"Output: {OUTPUT}")
print(f"File size: {OUTPUT.stat().st_size / 1024:.2f} KB")

print("\nTop 5 brightest stars:")

for star in stars[:5]:
    print(star["name"], star["mag"])