# crypto-saas-starter
![CI](https://github.com/mainlayer/crypto-saas-starter/actions/workflows/ci.yml/badge.svg) ![License](https://img.shields.io/badge/license-MIT-blue)

Production-ready Next.js SaaS starter for crypto-native users: wallet-based authentication and Mainlayer subscription billing, ready to deploy.

## Install

```bash
npm install @mainlayer/sdk
```

## Quickstart

```bash
git clone https://github.com/mainlayer/crypto-saas-starter
cd crypto-saas-starter
cp .env.example .env.local   # add MAINLAYER_API_KEY and JWT_SECRET
npm install
npm run dev
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `MAINLAYER_API_KEY` | Your Mainlayer API key |
| `JWT_SECRET` | Secret for signing session tokens |

## Architecture

- `GET /api/auth?wallet=...` — returns a challenge for wallet signing
- `POST /api/auth` — verifies signature, issues a session cookie
- `GET /api/billing` — returns subscription status for the session wallet
- `POST /api/billing` — creates checkout or billing portal sessions via Mainlayer
- `/dashboard` — subscription management UI

📚 [mainlayer.fr](https://mainlayer.fr)
