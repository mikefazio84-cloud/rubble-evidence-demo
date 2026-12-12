# Rubble

[Ask about a stock](https://mikefazio84-cloud.github.io/rubble-evidence-demo/) · [My role](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#build) · [R20 test](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#record/replays)

I built Rubble to answer two questions after a stock falls. What changed in the business? Would buying the stock have beaten an S&P 500 fund over the same dates?

I designed the research and tests, directed the AI-assisted development and built a way to record decisions before the results were known. I use Claude Code and GitHub. I’m also learning Grok Build. This repository contains the public demo and a standalone example of how I check a reader’s citations. The investment rules stay private.

Michael Fazio

## Try three things

1. [Read a sample company report](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#today/DAR). Darling Ingredients made a profit but brought in $96 million less cash. See how the timing of a payment affected the comparison. Open “Show the math” or check the next report.
2. [Change a quote](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#lab/unsupported). A fictional AI response cites a genuine sentence and reaches an unsupported conclusion. Change one word or move the decision before publication. The checker verifies the source, wording and timing. A person judges what the passage supports.
3. [See how R20 did](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#record/replays). R20 had the biggest lead over the S&P 500 fund among 13 historical tests. From September 8 through December 4, 2026, R20 gained 1.36% across 19 simulated purchases while the fund lost 4.70%. I picked this chart after seeing all 13 results. Compare the separate [20-year test](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#history) and [R40 decisions](https://mikefazio84-cloud.github.io/rubble-evidence-demo/#record/paper).

## How the demo works

The site runs in a browser without a build step, API key or live model. The search uses company names, symbols and topic rules. It loads the public directory and fetches filing tables by the first letter of each requested symbol. The optional saved list saves tickers in local browser storage. Shared report URLs contain a ticker and topic. The text of a visitor’s question stays in the browser.

- [engine.js](engine.js) matches questions and calculates comparisons. [research.js](research.js) and [funding.js](funding.js) add six written cases with source links. Subsequent filings are marked separately.
- [workspace.js](workspace.js) renders company reports, search suggestions and the saved list. [reports.js](reports.js) displays the three studies and citation exercise.
- [checker.js](checker.js) runs the same checks in the browser and in the [downloadable code sample](Rubble_code_sample.zip). The example uses fictional, scripted responses.
- [scripts/build_reports.py](scripts/build_reports.py) converts SEC ticker and company facts files into the published [filing archive](reports). The base edition is dated August 7, 2026. Nike and NVIDIA include later reports. Check the individual filing dates and linked originals.

The archive lists 10,398 symbols. Of those, 8,496 have at least one extracted figure and 3,090 have prior-period comparisons for sales, net income and operating cash. Multiple securities can belong to one issuer. A missing figure stays missing. The demo has no live prices or trading recommendations.

## How to read the results

The 20-year simulation includes modeled costs and taxes. I selected its rules after studying the same period. The separate R40 test compares each simulated $10,000 purchase with a matched SPY purchase before fees and taxes. The three named examples are fixed at their published dates and do not identify every position. The replay chart features the largest lead among 13 versions compared after the fact. These three records answer different questions. None represents a live investment return.

## Run it locally

From the repository root, use Node.js 22.12 or later and Python 3. No dependency installation is required.

```sh
node --test checker.test.js
node verify.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local demo](http://127.0.0.1:8000/). The first command runs nine citation checks. The second verifies archive structure, ticker matching, all five topic views for each symbol with figures, selected calculations and the chart endpoints. These checks cannot establish whether a trading method works.

DM Sans and DM Mono are bundled under their [DM Sans](fonts/dm-sans-OFL.txt) and [DM Mono](fonts/dm-mono-OFL.txt) open font licenses.
