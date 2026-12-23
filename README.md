# secure+

A responsive insurance app with mock data. Browse insurance plans, get quotes, apply vouchers, complete mock payments, manage policies, submit claims, and contact mock support.

## Run locally

Requires Node.js 22.12+ or Node.js 24.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. To verify the production build, run `npm run build` and `npm run preview`.

## Deploy

Import this repository into Vercel. Select the Vite framework preset with `npm run build` as the build command and `dist` as the output directory. The app uses hash routes so navigation works on static hosting.

The app starts with Aina Rahman's sample profile and an active car policy. Changes persist in this browser's local storage. Authentication, support, insurance coverage, and payments are simulated. No backend configuration or secrets are required.
