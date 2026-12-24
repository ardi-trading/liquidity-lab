# LiquidityLab

Market depth & execution. Measure how urgency changes fill rates and implementation shortfall across a finite book.

[Open in browser](https://ardi-trading.github.io/liquidity-lab/) · [Portfolio](https://ardi-trading.github.io/quant-portfolio/)

![Desktop demonstration](preview.png)

## Desk case study

Measure how urgency changes fill rates and implementation shortfall across a finite book. A desk can use the following exercise to challenge assumptions before committing capital.

Pause replay, change the size and compare an immediate sweep to a capped order and four slices.

Buy orders consume displayed asks in price order. Limits expire after one snapshot. Four equal time slices see refreshed independent depth. Costs reference arrival mid on filled units. Last fill distance proxies impact. No queue, persistent impact or opportunity cost.

## Architecture and verification

Run from the repository root with Python 3.11 or newer. No installation beyond Python is needed.

```sh
python engine.py
python -m unittest -v
```

The reference engine uses the standard library. The engine writes deterministic synthetic inputs or scenario results into docs/sample.js. The demo loads this local file without network requests.
The browser controller in docs/app.js handles the experiment and docs/ui.js supplies the controls. Open docs/index.html or serve docs with python -m http.server 8000 -d docs.

Two Python tests passed locally. The regression checks cover partial and zero fills, VWAP, invalid quantities and thin depth. These checks cover defined scenarios only.


## Provenance

AI-assisted development. All simulations are hypothetical and use original synthetic fixtures. No investment advice. No external libraries, fonts, analytics or bundled third-party assets. Python is a separate runtime under the PSF License. No license is granted for original code.
