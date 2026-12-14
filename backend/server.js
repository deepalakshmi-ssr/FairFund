const express = require('express');
const cors = require('cors');
const campaignsRouter = require('./routes/campaigns');
const transactionsRouter = require('./routes/transactions');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => res.json({ message: 'FairFund API is running.' }));
app.get('/api/health', (req, res) => res.json({ success: true, service: 'FairFund API', timestamp: new Date().toISOString() }));
app.use('/api/campaigns', campaignsRouter);
app.use('/api/transactions', transactionsRouter);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ success: false, message: 'Unexpected server error.' });
});

app.listen(PORT, () => console.log(`FairFund API running at http://localhost:${PORT}`));
