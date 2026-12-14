# FairFund architecture

## Components

1. **React frontend** — campaign discovery, campaign details, campaign creation, dashboard summaries, demo contribution flow and wallet connection.
2. **Express API** — campaign descriptions and demo transaction records. The current persistence adapter writes JSON to `backend/data/store.json` to avoid requiring a hosted database during the hackathon.
3. **Solidity contract** — escrowed ETH contributions, milestone proposals, contributor voting, milestone release and failed-campaign refunds.
4. **Hardhat** — local EVM for development and contract deployment.

## Trust boundaries

- The JSON API is centralized and is not the source of truth for on-chain balances.
- Smart-contract events and contract state are the source of truth for on-chain contributions and milestone approvals.
- A milestone vote is restricted to addresses that contributed to that campaign. A contributor can vote once per milestone.
- A milestone is releasable when more than half of the votes cast are approvals. This is a simple prototype governance rule, not a complete DAO governance model.
- The campaign creator cannot withdraw funds through an arbitrary endpoint; payments are executed by the contract after the milestone rule is met.

## Important limitations

This project is an educational hackathon prototype. It has not undergone an independent security audit. The demo API contribution route is not an on-chain payment. Do not represent demo records as blockchain-verified transactions. The current contract uses ETH on the selected EVM network and does not support fiat payments or stablecoins.
