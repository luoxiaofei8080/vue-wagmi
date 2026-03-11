# vue-wagmi (DeBox Demo)

Vue + wagmi demo for:
- connect wallet (injected / WalletConnect)
- sign message
- read & write contract (`owner`, `version`, `transferOwnership`)

## Local Run

```sh
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

Create `.env` from `.env.example`.

- `VITE_DEFAULT_CONTRACT_ADDRESS`: your TeaUser/TeaNode proxy address
- `VITE_ENI_MAIN_RPC_URL`: ENI mainnet RPC
- `VITE_ENI_TEST_RPC_URL`: ENI testnet RPC
- `VITE_BSC_MAIN_RPC_URL`: BSC mainnet RPC
- `VITE_BSC_TEST_RPC_URL`: BSC testnet RPC
- `VITE_WALLETCONNECT_PROJECT_ID` (optional): fallback connector for mobile/DeBox scenarios

## Deploy To Vercel

1. Push this project to GitHub.
2. Import repo in Vercel.
3. Build settings:
   - Framework: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Set Environment Variables in Vercel (same keys as `.env.example`).
5. Deploy.

`vercel.json` is already configured for SPA rewrite (`/* -> /index.html`).

## Notes

- Node version must be `20.19+` (or `22.12+`).
- For DeBox mobile debugging, WalletConnect is recommended if injected provider is unavailable.
