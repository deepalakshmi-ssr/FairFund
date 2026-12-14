# FairFund

**Every contribution. Every transaction. Complete transparency.**

FairFund is a milestone-based crowdfunding prototype. Campaign information and evidence are served by a small Express API, while the Solidity contract provides an on-chain escrow flow: donors contribute to a campaign, the creator proposes milestones, and donors vote before a milestone payment can be released.

> **Prototype status:** Authentication is intentionally not included. The backend uses a local JSON file so the project runs without MongoDB credentials. The blockchain module runs on a local Hardhat network by default. Do not use real funds or deploy this prototype to mainnet.

## Project structure

```text
FairFund/
├── frontend/       React + Vite interface
├── backend/        Express REST API and local JSON persistence
├── blockchain/     Solidity contract, Hardhat config and deploy script
├── docs/           Architecture and run guide
├── package.json    Root convenience scripts
└── README.md
```

## Requirements

- Node.js 20 or later (Node.js 22 LTS recommended)
- npm
- MetaMask browser extension (only for wallet / local-chain interaction)

## 1. Install dependencies

From the FairFund root folder:

```bash
npm run install:all
```

## 2. Start the application

Open a terminal in the root folder:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API health: http://localhost:5000/api/health

The frontend uses sample campaign records when the API is unavailable, but campaign creation and demo donation recording require the backend to be running.

## 3. Run the local blockchain (optional)

Open a **second terminal** in the root folder:

```bash
npm run chain
```

Keep this terminal running. Open a **third terminal** and deploy the contract:

```bash
npm run deploy:local
```

Copy the deployed contract address printed in the terminal. Add it to `frontend/.env` using the template below, then restart the frontend.

`frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=PASTE_DEPLOYED_CONTRACT_ADDRESS
VITE_CHAIN_ID=31337
```

In MetaMask, add the Hardhat local network:

- Network name: Hardhat Local
- RPC URL: http://127.0.0.1:8545
- Chain ID: 31337
- Currency symbol: ETH

Import one of the **test-only** private keys printed by the local Hardhat node. Never use those keys outside the local development chain.

## 4. Available smart-contract actions

The `FairFund` contract supports:

- Create a campaign with a funding goal and deadline
- Donate ETH to an active campaign
- Campaign creators propose milestones with a description and payment amount
- Contributors vote to approve a milestone
- Release a milestone payment after a majority of recorded votes approve it
- Refund a donor if the campaign deadline passes without reaching its goal

The contract is a hackathon prototype, not a security-audited financial product. Its voting and milestone rules should be reviewed before any public deployment.

## 5. GitHub

```bash
git init
git add .
git commit -m "Initial FairFund project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/FairFund.git
git push -u origin main
```

If the repository already has a remote, check it with `git remote -v` before adding another.

## Current scope

- No login or registration
- No MongoDB dependency; backend data is stored in `backend/data/store.json`
- Frontend demo donation flow records a demo transaction through the API
- On-chain campaign creation, donations, milestone voting and release are available through the contract and can be connected from MetaMask
- File evidence upload and production-grade identity / anti-fraud checks are not included yet

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/RUN_GUIDE.md](docs/RUN_GUIDE.md).
