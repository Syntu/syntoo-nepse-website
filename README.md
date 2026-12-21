# Syntoo NEPSE

Free-first NEPSE market intelligence and portfolio workspace.

## Architecture
- This repository owns the website frontend and its own Cloudflare Pages Functions API.
- API routes are same-origin: `/api/dashboard`, `/api/search?q=NABIL`, `/api/stock?symbol=NABIL`, `/api/corporate?symbol=NABIL`, `/api/brokers?symbol=NABIL&date=YYYY-MM-DD`, and `/api/notices`.
- The website does **not** call, share a Worker with, or depend on the separate Telegram bot repository.
- Public market data currently comes from the YONEPSE public static dataset. It is unofficial; freshness, completeness and availability are not guaranteed. Source timestamps and unavailable fields are exposed rather than fabricated.

## Portfolio CSV format
```csv
Symbol,Quantity,WACC,LTP
NABIL,100,500,510
```
LTP is optional. Without LTP, market value and unrealized P/L are unavailable. CSV is processed locally in the browser; no MeroShare password, PIN or OTP is requested.

## Cloudflare Pages
Connect this repository to the existing Pages project. Build command: blank. Build output directory: `/`. Pages Functions are in the root `functions/` directory and expose the same-origin API routes above.

## Limitations and roadmap
- Market and company datasets are mirrored from NEPSE-origin APIs and public filings by the YONEPSE open-data project. This website currently consumes that mirror; it does not yet authenticate and scrape NEPSE directly itself. Upstream snapshots may be delayed/incomplete, even while this site polls its own API every 60 seconds.
- RSI, MACD, EMA/SMA and Bollinger Bands are calculated from daily LTP history where enough observations exist. Since this archive exposes LTP rather than full daily OHLC for the history route, ATR/Supertrend and candlestick-derived signals remain unavailable.
- Available quarterly/annual report summaries and official NEPSE PDF document links are displayed. Full statement line-items (all balance-sheet, income-statement and cash-flow rows) are not yet normalized into the site.
- Corporate action history includes available bonus/cash dividend records and NEPSE disclosure/exchange messages. Promoter lock-in/unlock is displayed only when an explicit disclosure exists; no date is inferred.
- Broker analysis is derived from daily floor-sheet transactions (net executed flow), not actual broker-owned share inventory or beneficial ownership.
- This site is educational information, not investment advice.


## Deployment note
GitHub push deployments are enabled for all repository paths so changes under `functions/` trigger Pages Functions deployments.
