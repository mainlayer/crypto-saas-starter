# crypto-saas-starter

Production-ready Next.js SaaS template combining wallet-based authentication with Mainlayer subscription billing. Deploy instantly to your crypto-native users.

## Features

- **Wallet Authentication**: Sign-in with MetaMask, WalletConnect, or any EVM wallet
- **Mainlayer Subscriptions**: Integrate Mainlayer's subscription API for recurring billing
- **Session Management**: JWT-based sessions with secure cookies
- **Subscription Dashboard**: Customer self-service subscription management
- **TypeScript**: Fully typed for type safety
- **Ready to Deploy**: Vercel, AWS, or your own infrastructure

## Quick Start

```bash
git clone https://github.com/mainlayer/crypto-saas-starter
cd crypto-saas-starter
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your API keys

npm run dev
```

Then open http://localhost:3000

## Environment Setup

Required environment variables in `.env.local`:

```bash
# Mainlayer (https://dashboard.mainlayer.fr)
MAINLAYER_API_KEY=ml_test_...

# Session security - generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your_random_secret_key_here_at_least_32_chars

# Optional: Mainlayer webhook secret for subscriptions
MAINLAYER_WEBHOOK_SECRET=mlwh_...
```

## API Endpoints

### Authentication

#### `GET /api/auth?wallet=0x...`
Get a signature challenge for wallet signing.

```bash
curl "http://localhost:3000/api/auth?wallet=0x1234567890123456789012345678901234567890"
```

**Response:**
```json
{
  "challenge": "Please sign this message: ...",
  "expiresIn": 300
}
```

#### `POST /api/auth`
Submit signed message to establish session.

```bash
curl -X POST http://localhost:3000/api/auth \
  -H "Content-Type: application/json" \
  -d '{
    "wallet": "0x...",
    "signature": "0x..."
  }'
```

**Response:** Session cookie set + user data

### Billing

#### `GET /api/billing`
Get subscription status for authenticated user.

```bash
curl -H "Cookie: session=..." http://localhost:3000/api/billing
```

**Response:**
```json
{
  "active": true,
  "plan": "pro",
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

#### `POST /api/billing`
Create checkout or billing portal session.

```bash
curl -X POST http://localhost:3000/api/billing \
  -H "Cookie: session=..." \
  -H "Content-Type: application/json" \
  -d '{"action": "checkout", "planId": "pro-monthly"}'
```

**Response:**
```json
{
  "url": "https://checkout.mainlayer.fr/..."
}
```

## Project Structure

```
src/
  app/
    api/
      auth/           # Wallet sign-in endpoints
      billing/        # Subscription management
    dashboard/        # Customer dashboard
    page.tsx         # Landing page
  lib/
    mainlayer.ts     # Mainlayer SDK wrapper
    wallet-auth.ts   # SIWE (Sign-In With Ethereum) logic
    jwt.ts           # Session token management
```

## Deployment

### Vercel (Recommended)

```bash
vercel link
vercel env add MAINLAYER_API_KEY
vercel env add JWT_SECRET
vercel env add MAINLAYER_WEBHOOK_SECRET
vercel deploy
```

### Docker

```bash
docker build -t crypto-saas .
docker run -e MAINLAYER_API_KEY=ml_... -e JWT_SECRET=... -p 3000:3000 crypto-saas
```

### Environment Variables

Set these in your deployment platform:
- `MAINLAYER_API_KEY`
- `JWT_SECRET`
- `MAINLAYER_WEBHOOK_SECRET` (optional, for webhooks)
- `NEXT_PUBLIC_RPC_URL` (optional, for custom RPC)

## Webhook Integration (Optional)

Handle Mainlayer subscription events:

```typescript
// src/app/api/webhooks/mainlayer/route.ts
import { WebhookHandler } from "@/lib/mainlayer";

const handler = new WebhookHandler(
  process.env.MAINLAYER_API_KEY!,
  process.env.MAINLAYER_WEBHOOK_SECRET!
);

handler.on("subscription.activated", async (customer, plan) => {
  // Grant premium access
  await grantPremiumAccess(customer, plan);
});

export async function POST(req: Request) {
  return handler.handle(req.body, req.headers.get("mainlayer-signature")!);
}
```

## Testing

```bash
npm run test
npm run test:e2e
```

## Security Considerations

- Always use HTTPS in production
- Rotate JWT_SECRET regularly
- Validate wallet signatures server-side
- Keep Mainlayer API key secret (server-side only)
- Implement rate limiting on auth endpoints
- Use secure session cookies with httpOnly flag

## Customization

### Add Your Own Plans

Edit plan configuration in `src/lib/mainlayer.ts`:

```typescript
export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
  },
  {
    id: "pro-monthly",
    name: "Pro",
    price: 29,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
  },
];
```

### Customize Auth Flow

Modify `src/lib/wallet-auth.ts` to support different signing methods or add additional verification.

## Troubleshooting

**Q: "MAINLAYER_API_KEY not set"**
A: Add your key to `.env.local` and restart the dev server.

**Q: "Invalid signature"**
A: Ensure the wallet signing the message matches the wallet address in the request.

**Q: "Session expired"**
A: Sessions expire after 24 hours by default. Users can sign in again.

## Support & Resources

- Mainlayer Docs: https://docs.mainlayer.fr
- GitHub Issues: https://github.com/mainlayer/crypto-saas-starter/issues
- Community: https://discord.gg/mainlayer

📚 [Full Documentation](https://docs.mainlayer.fr)
