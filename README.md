<div align="center">

# ✨ FairFund

### Transparent Crowdfunding. Accountable Contributions. Real Community Impact.

A blockchain-powered crowdfunding platform designed to bring transparency, trust, and accountability to community fundraising through milestone-based fund management.

<br/>

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-API-000000?style=for-the-badge&logo=express&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity-Smart_Contracts-363636?style=for-the-badge&logo=solidity&logoColor=white)
![Ethereum](https://img.shields.io/badge/Ethereum-Blockchain-627EEA?style=for-the-badge&logo=ethereum&logoColor=white)

<br/>

**Building trust through transparency, one contribution at a time.**

</div>

---

## 📌 About the Project

Traditional crowdfunding platforms often leave contributors with limited visibility into how collected funds are managed and utilized.

**FairFund** aims to address this challenge by introducing a transparent, milestone-based crowdfunding ecosystem.

The platform allows campaign creators to raise funds for their initiatives while providing contributors with a way to monitor campaign progress and understand how funds are intended to be utilized.

By incorporating blockchain technology and smart contracts, FairFund explores a more accountable approach to digital fundraising.

### 🎯 Our Mission

To create a crowdfunding environment where:

- Contributors can make informed funding decisions.
- Campaign progress is visible and accessible.
- Fund utilization follows predefined milestones.
- Blockchain technology strengthens transparency and accountability.

---

## ✨ Key Features

### 🏠 1. Interactive Dashboard
- Dedicated landing page introducing the platform.
- Overview of crowdfunding campaigns.
- Quick access to important platform sections.

### 🔍 2. Explore Campaigns
- Browse available fundraising campaigns.
- Search campaigns by relevant keywords.
- Filter campaigns by category.
- View campaign progress and funding goals.

### 📋 3. Campaign Management
- Create fundraising campaigns.
- Provide campaign descriptions and funding goals.
- Set campaign durations.
- Display campaign information and progress.

### 💰 4. Contribution Management
- View campaign contribution information.
- Track campaign funding progress.
- Display transaction-related information.

### ⛓️ 5. Blockchain Integration
- Ethereum-compatible smart contract architecture.
- MetaMask wallet connectivity.
- Smart contract functions for campaign creation and contributions.
- Milestone proposal and voting mechanisms.
- Fund release and refund functionality.

### 🛡️ 6. Milestone-Based Fund Management
- Campaign creators can propose funding milestones.
- Contributors can participate in milestone voting.
- Smart contracts define conditions for milestone fund release.
- Refund functionality is available under the contract's specified conditions.

### 📊 7. Transaction Overview
- Dedicated transactions page.
- Structured presentation of contribution-related information.
- Improved visibility into campaign activity.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive layouts |
| React Router | Client-side navigation |
| Lucide React | Interface icons |
| Node.js | Backend runtime |
| Express.js | REST API development |
| Solidity | Smart contract development |
| Hardhat | Smart contract development environment |
| Ethers.js | Blockchain interaction |
| MetaMask | Wallet connectivity |
| Ethereum | Blockchain infrastructure |

---

## 🏗️ Project Architecture

FairFund follows a modular architecture consisting of three primary components.

```text
                    FAIRFUND
                       |
          +------------+------------+
          |            |            |
       FRONTEND      BACKEND     BLOCKCHAIN
          |            |            |
        React        Node.js      Solidity
        Vite         Express      Hardhat
          |            |            |
          +------------+------------+
                       |
                REST API &
             Smart Contract Layer
```

### Frontend
Responsible for the user interface, campaign exploration, campaign creation, contribution workflows, and wallet interaction.

### Backend
Handles application API endpoints and campaign-related data operations.

### Blockchain
Contains Solidity smart contracts responsible for blockchain-based campaign operations, milestone voting, fund releases, and refund conditions.

---

## 📂 Project Structure

```text
FairFund/
│
├── backend/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── config/
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CampaignCard.jsx
│   │   │   └── Layout.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Explore.jsx
│   │   │   ├── CreateCampaign.jsx
│   │   │   ├── CampaignDetails.jsx
│   │   │   └── Transactions.jsx
│   │   │
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── blockchain.js
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── index.html
│   └── package.json
│
├── blockchain/
│   ├── contracts/
│   │   └── FairFund.sol
│   └── ...
│
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these instructions to run FairFund locally.

### Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Git](https://git-scm.com/)
- [MetaMask](https://metamask.io/) browser extension (for wallet connectivity)

### 1. Clone the Repository

```bash
git clone https://github.com/deepalakshmi-ssr/FairFund.git
```

### 2. Navigate to the Project Directory

```bash
cd FairFund
```

### 3. Install Dependencies

```bash
npm run install:all
```

### 4. Configure Environment Variables

Create a `.env` file inside the `frontend` directory.

Example:

```env
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=
VITE_CHAIN_ID=31337
```

Update the contract address and network configuration according to your blockchain deployment.

Configure any additional backend environment variables required by your local setup.

### 5. Start the Application

From the root project directory, run:

```bash
npm run dev
```

The application starts the frontend and backend development servers.

Access the application:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |

---

## 🔐 Smart Contract Overview

FairFund includes a Solidity smart contract designed to support transparent crowdfunding operations.

The contract provides functionality for:

| Function | Description |
|---|---|
| `createCampaign()` | Creates a new fundraising campaign |
| `donate()` | Allows contributors to fund a campaign |
| `proposeMilestone()` | Proposes a new campaign milestone |
| `voteOnMilestone()` | Allows contributors to vote on milestones |
| `releaseMilestone()` | Releases funds when the required conditions are satisfied |
| `claimRefund()` | Allows eligible contributors to claim refunds |
| `getCampaign()` | Retrieves campaign information |
| `getMilestones()` | Retrieves milestone information |

The smart contract defines the conditions and restrictions governing these operations.

---

## 🔄 How FairFund Works

The intended platform workflow is:

**Step 1 — Create a Campaign**

A campaign creator publishes a fundraising initiative with a target amount and deadline.

**Step 2 — Explore Campaigns**

Contributors browse available campaigns and review their objectives.

**Step 3 — Contribute**

Interested contributors support campaigns.

**Step 4 — Propose Milestones**

Once the campaign satisfies the contract's funding conditions, the creator can propose milestones.

**Step 5 — Community Voting**

Eligible contributors participate in voting on proposed milestones.

**Step 6 — Fund Release**

Funds can be released when the smart contract's milestone approval and release conditions are satisfied.

**Step 7 — Refund Eligibility**

If a campaign fails to reach its funding goal within the specified conditions, eligible contributors can claim refunds through the smart contract.

---

## 🚧 Development Status

FairFund is an ongoing development project.

| Component | Status |
|---|---|
| Frontend UI | ✅ Implemented |
| Dashboard | ✅ Implemented |
| Campaign exploration | ✅ Implemented |
| Campaign creation interface | ✅ Implemented |
| Campaign details | ✅ Implemented |
| Transactions interface | ✅ Implemented |
| Backend API | 🔧 Developed |
| Smart contract | 🔧 Developed |
| Wallet integration | 🔧 Integration utilities implemented |
| Complete end-to-end blockchain workflow | 🚧 Further integration and testing required |

**Important:** The current frontend includes demo contribution handling. A displayed demo contribution should not be interpreted as a confirmed blockchain transaction. Actual on-chain operations require the appropriate smart contract deployment, network configuration, and integration.

---

## 🔮 Future Enhancements

FairFund has several opportunities for further development:

- Complete frontend-to-smart-contract integration.
- Live blockchain transaction tracking.
- On-chain contribution verification.
- Improved campaign analytics and reporting.
- IPFS integration for decentralized campaign documentation.
- Enhanced contributor transparency dashboards.
- Comprehensive automated testing.
- Improved security and deployment readiness.

---

## 🌍 Vision

We believe crowdfunding should be built on trust, transparency, and accountability.

FairFund explores how decentralized technology can help create a more transparent relationship between campaign creators and contributors.

**Because every contribution deserves accountability.**

---

## 👥 Development Team

FairFund is developed collaboratively by a team of six members.

| S. No. | Team Member |
|:---:|---|
| 1 | **Deepalakshmi Sakthi Sabari Raman** |
| 2 | Deepak M S |
| 3 | Sandhya M |
| 4 | Darshan P M |
| 5 | Atchaya E |
| 6 | Arul Raj W |

**GitHub Repository:** [FairFund](https://github.com/deepalakshmi-ssr/FairFund)

---

## 📄 License

This project is currently developed for educational and demonstration purposes.

A formal open-source license can be added when the project is ready for distribution.

---

<div align="center">

### 💚 FAIRFUND

**Transparent Giving. Accountable Growth.**

*Building a better crowdfunding experience through technology.*

⭐ If you find this project interesting, consider giving the repository a star!

</div>
