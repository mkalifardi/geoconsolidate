"""Command-line interface for the GeoConsolidate Python engine."""
import argparse
import json
from pathlib import Path
import sys

from . import analyze, curve, defaults, fit_asaoka, fit_hyperbolic, parse_monitoring


def main() -> int:
    parser = argparse.ArgumentParser(description="GeoConsolidate analytical screening engine")
    sub = parser.add_subparsers(dest="command", required=True)
    demo = sub.add_parser("example", help="Print a synthetic browser-compatible model")
    run = sub.add_parser("analyze", help="Analyze a JSON model, or the synthetic demo")
    run.add_argument("model", nargs="?", type=Path)
    run.add_argument("--mesh", type=int, default=64)
    run.add_argument("--curve", action="store_true", help="Include time-settlement curve")
    for name in ("asaoka", "hyperbolic"):
        p = sub.add_parser(name, help=f"Fit {name} to a two-column monitoring CSV")
        p.add_argument("csv", type=Path)
        p.add_argument("--start", type=float)
        p.add_argument("--end", type=float)
        if name == "asaoka":
            p.add_argument("--step", type=float, default=7)
        else:
            p.add_argument("--day", type=float, default=0)
            p.add_argument("--datum", type=float, default=0)
    for p in (demo, run, *[sub.choices[n] for n in ("asaoka", "hyperbolic")]):
        p.add_argument("-o", "--output", type=Path, help="Write JSON to this path instead of stdout")
    args = parser.parse_args()
    try:
        if args.command == "example":
            result = defaults()
        elif args.command == "analyze":
            model = json.loads(args.model.read_text(encoding="utf-8-sig")) if args.model else defaults()
            if not isinstance(model, dict):
                raise ValueError("Model JSON must be an object")
            result = analyze(model, mesh=args.mesh)
            if args.curve:
                result["curve"] = curve(result)
        else:
            points = parse_monitoring(args.csv.read_text(encoding="utf-8-sig"))
            if args.command == "asaoka":
                result = fit_asaoka(points, args.start, args.end, args.step)
            else:
                result = fit_hyperbolic(points, args.start, args.end, args.day, args.datum)
        content = json.dumps(result, indent=2, allow_nan=False)+"\n"
        if args.output:
            args.output.write_text(content, encoding="utf-8")
        else:
            sys.stdout.write(content)
        return 2 if result.get("valid") is False else 0
    except (ValueError, TypeError, KeyError, OSError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
