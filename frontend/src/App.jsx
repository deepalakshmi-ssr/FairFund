import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Explore from './pages/Explore.jsx';
import CreateCampaign from './pages/CreateCampaign.jsx';
import CampaignDetails from './pages/CampaignDetails.jsx';
import Transactions from './pages/Transactions.jsx';
import { api } from './api';
import { connectWallet } from './blockchain';

const fallbackCampaigns = [
  {
    id: 'clean-water-community',
    title: 'Clean Water for Every Home',
    category: 'Community',
    description: 'Help install a community water purification unit and make safe drinking water more accessible to local families.',
    organizer: 'Water For All Collective',
    goal: 8,
    raised: 5.25,
    daysLeft: 18,
    image: 'water',
    milestones: [
      { title: 'Site preparation', amount: 2, status: 'approved' },
      { title: 'Purchase filtration equipment', amount: 3, status: 'pending' },
      { title: 'Installation and testing', amount: 3, status: 'upcoming' }
    ]
  },
  {
    id: 'school-library-renewal',
    title: 'A Library That Opens New Worlds',
    category: 'Education',
    description: 'Refresh a public school library with age-appropriate books, reading tables and a welcoming space for students.',
    organizer: 'Bright Pages Initiative',
    goal: 5,
    raised: 3.7,
    daysLeft: 12,
    image: 'books',
    milestones: [
      { title: 'Collect book requirements', amount: 1, status: 'approved' },
      { title: 'Purchase books and furniture', amount: 3, status: 'pending' }
    ]
  },
  {
    id: 'community-solar-lights',
    title: 'Solar Lights for Safer Streets',
    category: 'Environment',
    description: 'Bring reliable solar-powered street lighting to pathways used by residents after sunset.',
    organizer: 'Green Neighbourhoods',
    goal: 10,
    raised: 6.4,
    daysLeft: 24,
    image: 'solar',
    milestones: [
      { title: 'Community site survey', amount: 1, status: 'approved' },
      { title: 'Purchase solar lighting units', amount: 6, status: 'pending' }
    ]
  }
];

export default function App() {
  const [campaigns, setCampaigns] = useState(fallbackCampaigns);
  const [loading, setLoading] = useState(true);
  const [apiOffline, setApiOffline] = useState(false);
  const [wallet, setWallet] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api.getCampaigns()
      .then((items) => {
        setCampaigns(items);
        setApiOffline(false);
      })
      .catch(() => setApiOffline(true))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(data) {
    const created = await api.createCampaign(data);
    setCampaigns((current) => [created, ...current]);
    return created;
  }

  async function handleDonate(data) {
    const result = await api.donateDemo(data);
    setCampaigns((current) =>
      current.map((item) =>
        item.id === result.campaign.id ? result.campaign : item
      )
    );
  }

  async function handleConnect() {
    try {
      const result = await connectWallet();
      setWallet(result.address);
      setNotice('Wallet connected to the configured local network.');
    } catch (error) {
      setNotice(error.message);
    }
  }

  return (
    <Layout wallet={wallet} onConnect={handleConnect}>
      <>
        {apiOffline && (
          <div className="api-notice">
            <AlertCircle size={15} />
            API unavailable — showing sample campaigns. Start the backend to
            create campaigns and record demo contributions.
          </div>
        )}

        {notice && (
          <button
            className="wallet-notice"
            onClick={() => setNotice('')}
          >
            {notice} <span>×</span>
          </button>
        )}

        <Routes>
          <Route
            path="/"
            element={<Home campaigns={campaigns} loading={loading} />}
          />

          <Route
            path="/explore"
            element={<Explore campaigns={campaigns} />}
          />

          <Route
            path="/create"
            element={<CreateCampaign onCreate={handleCreate} />}
          />

          <Route
            path="/campaign/:id"
            element={
              <CampaignDetails
                campaigns={campaigns}
                onDonate={handleDonate}
              />
            }
          />

          <Route
            path="/transactions"
            element={<Transactions />}
          />

          <Route
            path="*"
            element={
              <div className="page-content inner-page">
                <h1>Page not found.</h1>
              </div>
            }
          />
        </Routes>
      </>
    </Layout>
  );
}