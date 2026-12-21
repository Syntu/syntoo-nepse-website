# Syntoo NEPSE

Free-first NEPSE market intelligence and portfolio workspace.

## Included in this starter
- Responsive dashboard with Market Overview, Stocks & Sectors, Screener, Portfolio Management, Watchlist and IPO/Notices.
- Connects to the existing Syntoo NEPSE Worker API: `https://syntoo-nepse-bot.apfsantosh.workers.dev`.
- CSV portfolio import and P/L calculations run in the user's browser.
- Watchlist is stored in browser local storage.
- Missing values are marked unavailable rather than fabricated.

## Portfolio CSV format
```csv
Symbol,Quantity,WACC,LTP
NABIL,100,500,510
```
LTP is optional. Without LTP, market value and unrealized P/L are unavailable. This initial importer is not a direct MeroShare integration.

## Security
Never enter MeroShare password, transaction PIN or OTP into this site. Direct login automation/scraping is not implemented. Only consider an official, supported and secure authentication/API route if one becomes available. Portfolio CSV is processed locally in the browser and is not uploaded by this static site.

## Preview
Open `index.html` in a browser or use a local static web server.

## Cloudflare Pages
Connect this repository to Cloudflare Pages. Build command: leave blank. Build output directory: `/`. The free `pages.dev` hostname can be used first. A custom `.com` domain normally requires paid registration.

## Next steps
1. Validate the live Worker response schemas and map dashboard values correctly.
2. Add historical OHLCV and calculate RSI, MACD, EMA/SMA, Bollinger Bands and Supertrend.
3. Build sector filters and full stock screener.
4. Adapt portfolio import to actual broker/MeroShare statement formats and transaction-level WACC.
5. Add secure account features only if the user requests them.
