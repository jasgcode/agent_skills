# /// script
# requires-python = ">=3.11"
# dependencies = []
# ///
"""Create a standalone Study HQ page without embedding user history."""

import argparse
import hashlib
import json
from pathlib import Path


def require_text(record, field):
    value = record.get(field) if isinstance(record, dict) else None
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected nonempty text for {field}")
    return value


def lesson_data(raw):
    # Only include the lesson fields, even if given a subject with private notes.
    lesson = {key: require_text(raw, key) for key in ("name", "goal")}
    if not isinstance(raw.get("steps"), list) or not raw["steps"]:
        raise ValueError("Expected a nonempty list of steps")
    lesson["steps"] = []
    for item in raw["steps"]:
        step = {key: require_text(item, key) for key in ("title", "body")}
        if "cue" in item:
            step["cue"] = require_text(item, "cue")
        if "prompt" in item or "answer" in item:
            for key in ("prompt", "answer"):
                step[key] = require_text(item, key)
            if item.get("explanation"):
                step["explanation"] = require_text(item, "explanation")
        if "trace" in item:
            if not isinstance(item["trace"], list):
                raise ValueError("Expected a list of trace points")
            step["trace"] = [
                {key: require_text(point, key) for key in ("value", "label")}
                for point in item["trace"]
            ]
        lesson["steps"].append(step)
    return lesson


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("lesson", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    template = Path(__file__).resolve().parents[1] / "assets" / "index.html"
    html = template.read_text(encoding="utf-8")
    marker = 'id="initial-lesson">null</script>'
    if html.count(marker) != 1:
        parser.error("Cannot find the lesson slot in the Study HQ template")
    try:
        lesson = lesson_data(json.loads(args.lesson.read_text(encoding="utf-8")))
        key = hashlib.sha256(json.dumps(lesson).encode()).hexdigest()[:16]
        data = json.dumps({"id": key, "lesson": lesson}).replace("<", r"\u003c")
        with args.output.open("x", encoding="utf-8") as target:
            target.write(html.replace(marker, f'id="initial-lesson">{data}</script>'))
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
