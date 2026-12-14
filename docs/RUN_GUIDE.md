# Quick run guide (Windows PowerShell)

1. Install Node.js 20+ and verify:

   ```powershell
   node -v
   npm -v
   ```

2. Open PowerShell in the `FairFund` folder and install:

   ```powershell
   npm run install:all
   ```

3. Start API and frontend:

   ```powershell
   npm run dev
   ```

4. Open `http://localhost:5173`.

5. Optional local blockchain: open another PowerShell window in `FairFund` and run `npm run chain`. Keep it open.

6. In a third window, run `npm run deploy:local`. Copy the contract address to `frontend/.env` as `VITE_CONTRACT_ADDRESS=...` and restart the frontend.

7. Add the Hardhat Local network to MetaMask using RPC `http://127.0.0.1:8545`, chain ID `31337`, currency `ETH`. Import a test account from the Hardhat node output.

If port 5000 or 5173 is already in use, stop the other process or change the relevant configuration before starting FairFund.
