# Contributing to GeoConsolidate

Start with the [beta testing guide](docs/beta-testing-guide.md) and [structured issue forms](https://github.com/mkalifardi/geoconsolidate/issues/new/choose). You do not need to write code to contribute.

For code changes, fork the repository, create a feature branch and open a pull request linked to the issue. Run `node --test tests/engineering.test.cjs` from the repository root (Node.js 22 recommended). For the Python companion, also run `python -m unittest discover -s tests -p 'test_python*.py'` (Python 3.10+; Node is needed for web parity). Add regression tests and update the documentation and changelog where relevant.

For engineering changes, include equations, SI units, assumptions, independent reference values and justified tolerances. Keep verification and field validation separate. Do not relax tolerances merely to pass a test. Engineering formula changes require independent review before design use.

Only share synthetic or authorized data. Follow the [feedback policy](docs/feedback-policy.md) and MIT license. Be respectful and constructive.
