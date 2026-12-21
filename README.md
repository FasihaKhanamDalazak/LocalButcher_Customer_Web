# LocalButcher customer website

Order fresh meat from local butchers on the web. Next.js 16, uses the LocalButcher backend API.

## Run locally

1. Start the backend (`LocalButcher_Backend`, port 3000) with sandbox payments.
2. `cp .env.example .env.local`
3. `npm install`, then `npm run dev` (or `npm run build && npm start -- -p 3001`)

Customer OTP is `0000` on a local backend. Never test against `api.localbutcher.in`.

## Checks

`npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`

## Deploy (DigitalOcean App Platform)

The app spec is in `.do/app.yaml` (service on `order.localbutcher.in`, redeploys on push to `main`). Before the first deploy:

1. Create the app from the spec and add the `order.localbutcher.in` CNAME the dashboard shows.
2. Backend: add `https://order.localbutcher.in` to `CORS_ORIGINS` and redeploy the backend.
3. Cashfree dashboard: whitelist `order.localbutcher.in` for the web checkout.
4. Run one real payment end to end and watch the order reach the vendor app.
