# Syntoo NEPSE

Free-first NEPSE market intelligence and portfolio workspace.

## Architecture
- This repository owns the website frontend and its own Cloudflare Pages Functions API.
- API routes are same-origin: `/api/dashboard`, `/api/search?q=NABIL`, `/api/stock?symbol=NABIL`, `/api/corporate?symbol=NABIL`, `/api/brokers?symbol=NABIL&date=YYYY-MM-DD`, and `/api/notices`.
- The website does **not** call, share a Worker with, or depend on the separate Telegram bot repository.
- Market overview first attempts the user-provided NepseMan REST API and falls back to the YONEPSE public static dataset when unavailable. Both are unofficial interfaces/mirrors; freshness, completeness and availability are not guaranteed. Stock financial reports and corporate actions currently continue to use the YONEPSE public dataset. Source timestamps and unavailable fields are exposed rather than fabricated.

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

## Google sign-in and user data
- Google Identity Services is integrated through `/api/auth/google`; the server verifies the Google ID token audience and verified email, then issues an HttpOnly, Secure, SameSite=Lax session cookie.
- A Cloudflare D1 database is bound as `USER_DATA` for Google user profiles, watchlists and price alerts.
- Set the Pages project environment variable `GOOGLE_CLIENT_ID` (plain text) before Google sign-in can work. The authorized JavaScript origin in Google Cloud Console must include `https://syntoo-nepse-website.pages.dev`.
- Session signing uses the Cloudflare secret `SESSION_SECRET`; do not expose it to the browser.
- Price alerts are evaluated by the browser while the website is open (60-second polling). They are not yet background push alerts when the browser is closed.

## Market data adapter
- The dashboard tries `https://nepseman-api-production.up.railway.app/api/v1` for market status, summary, NEPSE index, gainers/losers and sub-indices.
- If the hosted service is unavailable or blocks Cloudflare egress, the dashboard falls back to YONEPSE static datasets.
- NepseMan, nepsepy and NepseUnofficialApi are unofficial projects and may be affected by NEPSE changes, rate limits or geographic restrictions. No login credentials or OTP are used.
