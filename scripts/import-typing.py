"""Run python3 scripts/import-typing.py path/to/results.csv after a Monkeytype export."""
import csv
import json
import sys
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

WINDOW = 25
TOKYO = timezone(timedelta(hours=9))
with open(sys.argv[1], encoding="utf-8-sig", newline="") as source:
    tests = sorted((row for row in csv.DictReader(source) if row["bailedOut"] == "false"),
                   key=lambda row: int(row["timestamp"]))
if len(tests) <= WINDOW:
    raise ValueError("Need at least 26 completed tests to compare rolling averages")

# Only publish rounded moving averages and the month of each window's last test.
# Keep account IDs, precise activity times, tags and raw records off the site.
def average(rows, field):
    mean = sum(Decimal(row[field]) for row in rows) / len(rows)
    return float(mean.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))

points = []
for end in range(WINDOW, len(tests) + 1):
    recent = tests[end-WINDOW:end]
    date = datetime.fromtimestamp(int(recent[-1]["timestamp"]) / 1000, TOKYO)
    points.append([date.strftime("%Y-%m"), average(recent, "wpm"), average(recent, "acc")])

output = Path(__file__).resolve().parents[1] / "src/data/typing.json"
output.write_text(json.dumps({"window": WINDOW, "points": points}, separators=(",", ":"))+"\n")
print(len(tests), "tests:", points[0], "to", points[-1])
