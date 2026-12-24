# AI Cost Tracker

[Open the dashboard](https://yassinebrer.github.io/ai-cost-tracker/)

Track AI subscriptions and API charges in USD across providers. Enter charges manually from receipts or billing pages. No account, API keys, dependencies or build step.

![Dashboard showing sample expenses, daily spending and provider totals](dashboard.png)

## Start tracking

1. Select **Use my data** to leave the temporary demo and start with an empty ledger.
2. Choose a month and set a budget. Each month has its own limit.
3. Add an expense with a provider, date and cost. Use the optional service field to distinguish models or subscriptions. Enter recurring charges each month.
4. Hover, focus or tap a daily bar for the exact amount. Use **Edit** to correct or delete an expense.
5. Select **Export CSV** to download the selected month's entries. Dates in the table use MM-DD and exports use YYYY-MM-DD.

## Storage and privacy

The app keeps entries and budgets in this browser's local storage on this site. It sends no expense data to a server. Anyone using the same browser profile can see the ledger. Avoid sensitive information. Use one tab at a time to prevent overwriting changes.

Clearing site data or closing a private browsing session can erase records. Export each month before clearing data. Exports exclude budgets and the app has no import or sync feature.

## Run locally

Download the repository, then run this command in its directory with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 in a browser. The local copy stores data separately from the hosted version.

## Contribute

Run `node --test` with Node.js 20 or newer. For interface changes, check both demo and personal mode on a narrow screen. Please report issues with example data instead of real invoices.

Released under the [MIT License](LICENSE).
