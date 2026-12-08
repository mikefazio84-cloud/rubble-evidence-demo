"""Build public company summaries from the SEC ticker directory and companyfacts.zip."""
import json
import math
import re
import sys
from datetime import date
from pathlib import Path
from zipfile import ZipFile

METRICS = {
    "sales": ("RevenueFromContractWithCustomerExcludingAssessedTax", "RevenueFromContractWithCustomerIncludingAssessedTax",
              "Revenues", "SalesRevenueNet", "Revenue"),
    "profit": ("NetIncomeLoss", "ProfitLoss"),
    "cash": ("NetCashProvidedByUsedInOperatingActivities", "CashFlowsFromUsedInOperatingActivities"),
}
FORMS = {"10-Q", "10-K", "20-F", "40-F"}


def summary(facts):
    filings = {}
    for taxonomy in ("us-gaap", "ifrs-full"):
        tags = facts.get(taxonomy, {})
        for metric, options in METRICS.items():
            for tag in options:
                for unit, rows in tags.get(tag, {}).get("units", {}).items():
                    if not re.fullmatch("[A-Z]{3}", unit):
                        continue
                    for row in rows:
                        form = row["form"].removesuffix("/A")
                        if form not in FORMS or not row.get("start") or not math.isfinite(row["val"]):
                            continue
                        if not re.fullmatch(r"\d{10}-\d{2}-\d{6}", row["accn"]):
                            continue
                        start = date.fromisoformat(row["start"]).toordinal()
                        end = date.fromisoformat(row["end"]).toordinal()
                        duration = end - start
                        if not (75 <= duration <= 105 if form == "10-Q" else 330 <= duration <= 398):
                            continue
                        key = (row["filed"], row["accn"], form)
                        filings.setdefault(key, {}).setdefault((row["end"], row["start"], unit), {}).setdefault(metric, (tag,row["val"]))
    if not filings:
        return None
    latest = max((end, filed, acc, form, start, unit)
                 for (filed, acc, form), periods in filings.items()
                 for end,start,unit in periods)
    end, filed, acc, form, start, unit = latest
    periods = filings[(filed, acc, form)]
    current = periods[(end, start, unit)]
    rows = {}
    for metric, (tag, value) in current.items():
        prior = [vals[metric][1] for (e,s,u), vals in periods.items()
                 if u == unit and metric in vals and vals[metric][0] == tag
                 and 350 <= (date.fromisoformat(end)-date.fromisoformat(e)).days <= 378
                 and 350 <= (date.fromisoformat(start)-date.fromisoformat(s)).days <= 378
                 and abs((date.fromisoformat(end)-date.fromisoformat(start)).days -
                         (date.fromisoformat(e)-date.fromisoformat(s)).days) <= 8]
        rows[metric] = [value, prior[0] if len(prior) == 1 else None]
    return [end,filed,form,acc,unit,rows]


def build(directory, archive, target):
    listings = json.loads(Path(directory).read_bytes()).values()
    companies = {}
    result = {}
    with ZipFile(archive) as source:
        for item in listings:
            ticker = item["ticker"].upper()
            cik = int(item["cik_str"])
            if cik not in companies:
                name = f"CIK{cik:010}.json"
                if name in source.NameToInfo:
                    issuer = json.loads(source.read(name))
                    if not issuer.get("facts") or not issuer.get("cik"):
                        companies[cik] = None
                        result[ticker] = [item["title"], cik, None]
                        continue
                    if int(issuer["cik"]) != cik:
                        raise ValueError("Company identity mismatch")
                    companies[cik] = summary(issuer["facts"])
                else:
                    companies[cik] = None
            result[ticker] = [item["title"], cik, companies[cik]]
    if not all(result.get(t, [None,None,None])[2] for t in ("NKE","NVDA")):
        raise ValueError("Incomplete filing archive")
    updates = json.loads(Path(__file__).with_name("filing_updates.json").read_bytes())
    for ticker, (cik, filing) in updates.items():
        if ticker not in result or result[ticker][1] != cik:
            continue
        previous = result[ticker][2]
        if previous is None or (filing[0], filing[1]) >= (previous[0], previous[1]):
            result[ticker][2] = filing
    target = Path(target)
    target.mkdir(parents=True,exist_ok=True)
    def write(name,obj):
        (target/name).write_text(json.dumps(obj, separators=(",",":"),ensure_ascii=True)+"\n")
    write("directory.json",{t:r[0] for t,r in sorted(result.items())})
    for prefix in sorted({t[0] for t in result}):
        if not prefix.isalnum():
            raise ValueError("Unexpected ticker")
        write(prefix+".json",{t:r[1:] for t,r in sorted(result.items()) if t.startswith(prefix)})
    print(f"{len(result)} symbols, {sum(bool(r[2]) for r in result.values())} with standardized figures.", flush=True)


if __name__ == "__main__":
    build(*sys.argv[1:])
