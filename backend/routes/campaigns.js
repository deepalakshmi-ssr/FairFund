const express = require('express');
const crypto = require('crypto');
const { readStore, writeStore } = require('../store');

const router = express.Router();
const allowedCategories = ['Education', 'Community', 'Environment', 'Healthcare', 'Technology', 'Other'];

router.get('/', (req, res) => {
  const { campaigns } = readStore();
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  let result = campaigns;
  if (search) result = result.filter((item) => `${item.title} ${item.description} ${item.organizer}`.toLowerCase().includes(search));
  if (category && category !== 'All') result = result.filter((item) => item.category === category);
  res.json({ success: true, data: result });
});

router.get('/:id', (req, res) => {
  const campaign = readStore().campaigns.find((item) => item.id === req.params.id);
  if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found.' });
  return res.json({ success: true, data: campaign });
});

router.post('/', (req, res) => {
  const { title, category, description, organizer, goal, daysLeft } = req.body;
  const numericGoal = Number(goal);
  const numericDays = Number(daysLeft);
  if (!title || String(title).trim().length < 5) return res.status(400).json({ success: false, message: 'Title must contain at least 5 characters.' });
  if (!allowedCategories.includes(category)) return res.status(400).json({ success: false, message: 'Choose a valid campaign category.' });
  if (!description || String(description).trim().length < 20) return res.status(400).json({ success: false, message: 'Description must contain at least 20 characters.' });
  if (!organizer || !Number.isFinite(numericGoal) || numericGoal <= 0 || !Number.isInteger(numericDays) || numericDays < 1 || numericDays > 365) {
    return res.status(400).json({ success: false, message: 'Provide an organizer, a positive goal, and a duration from 1 to 365 days.' });
  }
  const store = readStore();
  const campaign = {
    id: `${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32)}-${crypto.randomBytes(3).toString('hex')}`,
    title: String(title).trim(), category, description: String(description).trim(), organizer: String(organizer).trim(),
    goal: numericGoal, raised: 0, daysLeft: numericDays, image: 'community', createdAt: new Date().toISOString(), status: 'active', milestones: []
  };
  store.campaigns.unshift(campaign);
  writeStore(store);
  return res.status(201).json({ success: true, data: campaign });
});

module.exports = router;
