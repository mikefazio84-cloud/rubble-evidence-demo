# Rubble stock research

[Open the demo](https://mikefazio84-cloud.github.io/rubble-evidence-demo/). Look up a U.S.-listed stock by symbol or company name to read its dated financial report. Figures come from SEC filings. Each report links to the original and shows a decision only for one of the three fixed examples. Try DAR for a simulated purchase or AAL for a pass. Each result gives its date. Company announcements link to the original filing or release.

## Paper tracking

The paper account compares each simulated $10,000 purchase with the same amount in SPY on the same date. The public record shows closing values before fees and taxes. The named examples are fixed at their original dates. Other lookups show company information only. Feed updates publish aggregate results. The historical Rubble v1 simulation is a separate study.

## Inspect the work

Open Track record to see dated decisions, gains, losses, and missing observations. Under My role, try the fictional citation exercise or download the code sample. Run its nine tests with Node.js 18 or later.

    node --test checker.test.js

The site reads published snapshots. The search runs in the browser. To read a downloaded copy, serve the repository with a local HTTP server so the browser can load the filing tables. The base filing edition uses the SEC company facts and ticker archives downloaded August 7, 2026. Nike and NVIDIA include newer issuer filings checked December 7. Filing dates appear on each report.

Michael Fazio
