"""Analytical benchmarks and regression checks for the Python implementation."""
import json
import math
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from geoconsolidate import (
    analyze, curve, defaults, fit_asaoka, fit_hyperbolic,
    grid, parse_monitoring, response, settle, stress, uv,
)

ROOT = Path(__file__).resolve().parents[1]


class EngineeringBenchmarks(unittest.TestCase):
    def test_nc_and_oc_compression(self):
        for ocr, expected in (
            (1, 602.0599913), (2, 75.2574989),
            (1.5, 5000*(.05*math.log10(1.5)+.4*math.log10(4/3))),
        ):
            with self.subTest(ocr=ocr):
                layer = dict(comp=True, e=1, cc=.4, cr=.05, ocr=ocr)
                self.assertAlmostEqual(settle(layer, 10, 100, 100), expected, places=4)

    def test_circle_centre(self):
        model = dict(defaults(), shape="circle", radius=10, q=100)
        cells = grid(model)
        for z in (2, 5, 10, 15, 20, 30):
            with self.subTest(z=z):
                expected = 100*(1-(1+(10/z)**2)**(-1.5))
                self.assertLessEqual(abs(stress(model, cells, z)-expected), .01*expected)

    def test_infinite_strip(self):
        model = dict(defaults(), shape="strip", width=20, q=100)
        self.assertAlmostEqual(stress(model, [], 10), 81.83098862, places=5)
        r = analyze(model)
        for key in ("area", "count", "length", "load"):
            self.assertIsNone(r[key])

    def test_vertical_consolidation(self):
        self.assertAlmostEqual(uv(.848), .9, delta=.001)
        self.assertAlmostEqual(uv(.01), .1128379167, places=6)
        self.assertEqual(uv(0), 0)

    def test_carrillo(self):
        row = dict(cv=.197*365, hdr=1, treated=True, ch=math.log(5)*365/8, de=1, F=1)
        self.assertAlmostEqual(response(row, 1), .9, delta=.001)

    def test_hansbo(self):
        de, dw = 1.365, 2*.104/math.pi
        F = math.log(de/dw)-.75+4*math.log(2)
        row = dict(cv=0, hdr=1, treated=True, ch=8, de=de, F=F)
        self.assertAlmostEqual(response(row, 120), 1-math.exp(-8*8*120/365/de**2/F), places=12)

    def test_quantities(self):
        self.assertEqual(analyze(dict(shape="square", width=10, pattern="square", spacing=1))["count"], 100)
        self.assertEqual(analyze(dict(shape="square", width=10, spacing=1))["count"], 116)

    def test_zero_pressure(self):
        r = analyze(dict(shape="rectangle", q=0, service=0))
        self.assertEqual((r["ultimate"], r["end"], r["service"], r["remain"]), (0, 0, 0, 0))
        self.assertIsNone(r["U"])

    def test_partial_penetration_and_drainage(self):
        r = analyze(dict(depth=15))
        self.assertTrue(any(row["treated"] for row in r["rows"]))
        self.assertTrue(all(row["top"]+row["H"] <= 15 if row["treated"] else row["top"] >= 15 for row in r["rows"]))
        self.assertTrue(all(row["hdr"] == 14 for row in r["rows"] if row["name"] == "Soft clay"))

    def test_ramp_monotonic_bounded(self):
        r = analyze()
        series = curve(r)
        self.assertTrue(all(0 <= v <= r["ultimate"]+1e-8 for _, v in series))
        self.assertTrue(all(a[1] <= b[1]+1e-8 for a, b in zip(series, series[1:])))
        self.assertAlmostEqual(curve(r, [r["ramp"]+r["hold"]])[0][1], r["end"], places=10)

    def test_disabled_pvd_and_outside_footprint(self):
        r = analyze(dict(enabled="no"))
        self.assertEqual(r["count"], 0)
        self.assertTrue(all(not row["treated"] for row in r["rows"]))
        self.assertTrue(all(not row["treated"] for row in analyze(dict(x=200))["rows"]))

    def test_input_validation(self):
        for model in (dict(gwl=-1), dict(width=0), dict(slope=float("inf")),
                      dict(spacing=.01), dict(layers=[]), dict(enabled="maybe")):
            with self.subTest(model=model), self.assertRaises(ValueError):
                analyze(model)

    def test_mesh_selection(self):
        a = dict(defaults(), shape="circle", radius=10, q=100)
        expected = 100*(1-(1+(10/10)**2)**(-1.5))
        for mesh in (64, 128):
            self.assertLess(abs(stress(a, grid(a, mesh), 10)-expected), .01*expected)
        with self.assertRaises(ValueError):
            analyze(mesh=0)


class MonitoringBenchmarks(unittest.TestCase):
    def test_asaoka_exact(self):
        points = [(i*7, 500*(1-.8**i)) for i in range(31)]
        for step, start, b, pairs in ((7, 0, .8, 30), (14, 42, .64, 12)):
            with self.subTest(step=step):
                r = fit_asaoka(points, start, 210, step)
                self.assertTrue(r["valid"], r["reason"])
                self.assertEqual(len(r["pairs"]), pairs)
                self.assertAlmostEqual(r["ult"], 500, places=6)
                self.assertAlmostEqual(r["b"], b, places=8)

    def test_asaoka_window(self):
        points = [(i*7, 500*(1-.8**i)) for i in range(16)] + [(112, 900)]
        self.assertAlmostEqual(fit_asaoka(points, 0, 105, 7)["ult"], 500, places=6)

    def test_asaoka_invalid(self):
        for p in ([(0, 0), (7, 10)],
                  [(0, 0), (7, 10), (7, 12), (14, 20), (21, 25), (28, 30)],
                  [(i*7, i*i) for i in range(8)]):
            self.assertFalse(fit_asaoka(p)["valid"])

    def test_hyperbolic_exact_with_datum(self):
        points = [(t+10, 40+t/(.1+.002*t)) for t in (0, 3, 7, 14, 21, 35, 49, 70, 91, 120)]
        r = fit_hyperbolic(points, 10, 130, 10, 40)
        self.assertTrue(r["valid"], r["reason"])
        self.assertAlmostEqual(r["a"], .1, places=10)
        self.assertAlmostEqual(r["b"], .002, places=10)
        self.assertAlmostEqual(r["ult"], 540, places=7)
        self.assertAlmostEqual(r["rmse"], 0, places=7)
        self.assertEqual(r["excluded"], 1)

    def test_hyperbolic_window_preserves_datum(self):
        points = [(t, t/(.1+.002*t)) for t in (0, 7, 14, 21, 35, 49, 70, 91, 120)]
        self.assertAlmostEqual(fit_hyperbolic(points, 21, 120)["ult"], 500, places=7)

    def test_hyperbolic_invalid(self):
        for p in ([(0, 0), (1, 1)], [(0, 0), (1, 1), (1, 2), (2, 3), (3, 4)],
                  [(t, t*t) for t in range(6)]):
            self.assertFalse(fit_hyperbolic(p)["valid"])

    def test_csv_validation(self):
        self.assertEqual(parse_monitoring("day,settlement_mm\n0,0\n7,10\n"), [(0, 0), (7, 10)])
        with self.assertRaises(ValueError):
            parse_monitoring("0,0\n0,10")


@unittest.skipUnless(shutil.which("node"), "Node.js is needed for web parity checks")
class WebParity(unittest.TestCase):
    def test_shipped_engine_parity(self):
        # Evaluate the shipped JS, not a copied implementation or frozen snapshot.
        js = r"""
const fs = require('node:fs'), vm = require('node:vm');
const elements = new Map();
function element(){return {value:'',append(){},replaceChildren(){},add(){},style:{}}}
const ctx = vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element},Option:function(){},setTimeout(){},clearTimeout(){},structuredClone});
vm.runInContext(fs.readFileSync('index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
const models = JSON.parse(fs.readFileSync(0, 'utf8'));
ctx.models = models;
console.log(JSON.stringify(vm.runInContext('models.map(m=>{let r=analyze({...defaults(),...m});delete r.g;return r})',ctx)));
"""
        scenarios = [{}, dict(shape="rectangle", x=5, y=-2), dict(shape="square"),
                     dict(shape="circle", radius=15), dict(shape="strip"),
                     dict(depth=15), dict(enabled="no"), dict(ramp=0), dict(x=200),
                     dict(shape="rectangle", q=0, service=0)]
        web = json.loads(subprocess.check_output(["node", "-e", js], cwd=ROOT, input=json.dumps(scenarios), text=True))
        for model, expected in zip(scenarios, web):
            with self.subTest(model=model):
                result = analyze(model)
                for key in ("ultimate", "end", "service", "U", "remain", "count", "length", "area", "peak", "z"):
                    if expected[key] is None:
                        self.assertIsNone(result[key])
                    else:
                        self.assertAlmostEqual(result[key], expected[key], delta=max(1e-9, abs(expected[key])*1e-10), msg=key)
                self.assertEqual(len(result["rows"]), len(expected["rows"]))
                for actual_row, expected_row in zip(result["rows"], expected["rows"]):
                    self.assertEqual(actual_row["treated"], expected_row["treated"])
                    for key in ("top", "H", "mid", "s", "dp", "ds", "service", "ultimate", "end", "hdr", "F"):
                        self.assertAlmostEqual(actual_row[key], expected_row[key], delta=max(1e-9, abs(expected_row[key])*1e-10), msg=key)


class CommandLine(unittest.TestCase):
    def test_example_and_analysis(self):
        with tempfile.TemporaryDirectory() as folder:
            model, results = Path(folder)/"model.json", Path(folder)/"results.json"
            subprocess.run([sys.executable, "-m", "geoconsolidate", "example", "-o", str(model)], cwd=ROOT, check=True)
            subprocess.run([sys.executable, "-m", "geoconsolidate", "analyze", str(model), "--curve", "-o", str(results)], cwd=ROOT, check=True)
            r = json.loads(results.read_text())
            self.assertEqual(len(r["curve"]), 81)
            self.assertAlmostEqual(r["ultimate"], analyze()["ultimate"], places=10)


if __name__ == "__main__":
    unittest.main()
