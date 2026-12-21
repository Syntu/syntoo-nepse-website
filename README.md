# Syntoo NEPSE

Free-first NEPSE market intelligence and portfolio workspace.

## Architecture
- This repository owns the website frontend and its own Cloudflare Pages Functions API.
- API routes are same-origin: `/api/dashboard`, `/api/stock?symbol=NABIL`, and `/api/notices`.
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
- Current dashboard summary and stock quote endpoints use an unofficial public static dataset; it can be delayed or incomplete.
- Technical indicators require validated historical OHLCV coverage before RSI, MACD, EMA/SMA, Bollinger Bands and Supertrend are published.
- Fundamental metrics, sector classifications, and IPO notices will be added only with source-level validation.
- This site is educational information, not investment advice.


## Deployment note
GitHub push deployments are enabled for all repository paths so changes under `functions/` trigger Pages Functions deployments.
