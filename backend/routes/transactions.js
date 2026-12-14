const express = require('express');
const crypto = require('crypto');
const { readStore, writeStore } = require('../store');

const router = express.Router();

router.get('/', (req, res) => {
  const transactions = readStore().transactions.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ success: true, data: transactions });
});

router.post('/demo', (req, res) => {
  const { campaignId, donor, amount } = req.body;
  const numericAmount = Number(amount);
  if (!campaignId || !donor || String(donor).trim().length < 2 || !Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({ success: false, message: 'Provide a campaign, donor name and positive contribution amount.' });
  }
  const store = readStore();
  const campaign = store.campaigns.find((item) => item.id === campaignId);
  if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found.' });
  if (campaign.status !== 'active') return res.status(400).json({ success: false, message: 'This campaign is not accepting contributions.' });
  campaign.raised = Number((campaign.raised + numericAmount).toFixed(4));
  const transaction = {
    id: crypto.randomUUID(), campaignId, campaignTitle: campaign.title, donor: String(donor).trim(), amount: numericAmount,
    currency: 'DEMO', type: 'demo', status: 'recorded', createdAt: new Date().toISOString(),
    note: 'Demo record stored by the FairFund API; not an on-chain transaction.'
  };
  store.transactions.push(transaction);
  writeStore(store);
  return res.status(201).json({ success: true, data: transaction, campaign });
});

module.exports = router;
