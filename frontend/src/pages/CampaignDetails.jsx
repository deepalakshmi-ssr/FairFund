import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Heart,
  Info,
  ShieldCheck
} from 'lucide-react';

export default function CampaignDetails({ campaigns, onDonate }) {
  const { id } = useParams();

  const campaign = campaigns.find(
    (item) => String(item.id) === String(id)
  );

  const [amount, setAmount] = useState('0.05');
  const [donor, setDonor] = useState('Community supporter');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!campaign) {
    return (
      <div className="page-content inner-page">
        <h1>Campaign not found.</h1>
        <Link to="/explore" className="text-button">
          Browse campaigns
        </Link>
      </div>
    );
  }

  const goal = Number(campaign.goal) || 0;
  const raised = Number(campaign.raised) || 0;

  const percent = goal > 0
    ? Math.min(100, Math.round((raised / goal) * 100))
    : 0;

  const imageClass = {
    water: 'water-art',
    books: 'books-art',
    solar: 'solar-art'
  }[campaign.image] || 'community-art';

  async function donate(event) {
    event.preventDefault();

    setError('');
    setMessage('');

    const contribution = Number(amount);

    if (!donor.trim() || donor.trim().length < 2) {
      setError('Please enter a valid display name.');
      return;
    }

    if (!Number.isFinite(contribution) || contribution < 0.0001) {
      setError('Please enter a valid contribution amount.');
      return;
    }

    setBusy(true);

    try {
      await onDonate({
        campaignId: campaign.id,
        donor: donor.trim(),
        amount: contribution
      });

      setMessage(
        'Your demo contribution has been recorded. This is not an on-chain payment.'
      );
    } catch (err) {
      setError(err.message || 'Unable to record contribution.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-content inner-page">
      <Link to="/explore" className="back-link">
        <ArrowLeft size={15} />
        All campaigns
      </Link>

      <div className="details-layout">
        <div className="details-main">
          <div className={`details-art campaign-art ${imageClass}`}>
            <span className="art-badge">{campaign.category}</span>
            <span className="art-symbol">✦</span>
          </div>

          <div className="campaign-organizer">
            ORGANIZED BY {campaign.organizer}
          </div>

          <h1>{campaign.title}</h1>

          <p className="details-description">
            {campaign.description}
          </p>

          <div className="detail-divider" />

          <div className="detail-section-heading">
            <div>
              <div className="eyebrow">THE PLAN</div>
              <h2>
                Funding <em>milestones.</em>
              </h2>
            </div>

            <span className="status-chip">
              <i />
              Transparent tracking
            </span>
          </div>

          {campaign.milestones?.length > 0 ? (
            <div className="milestone-list">
              {campaign.milestones.map((milestone, index) => (
                <div
                  className="milestone-row"
                  key={`${milestone.title}-${index}`}
                >
                  <div
                    className={`milestone-check ${
                      milestone.status === 'approved' ? 'done' : ''
                    }`}
                  >
                    {milestone.status === 'approved' ? (
                      <CheckCircle2 size={17} />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <div>
                    <strong>{milestone.title}</strong>
                    <small>
                      {milestone.status === 'approved'
                        ? 'Completed / approved'
                        : milestone.status === 'pending'
                          ? 'Awaiting community verification'
                          : 'Upcoming'}
                    </small>
                  </div>

                  <b>{milestone.amount} ETH</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-milestones">
              The organizer has not added milestones yet.
            </div>
          )}

          <div className="info-note">
            <ShieldCheck size={17} />
            <span>
              Milestone-based release is enforced by the FairFund smart
              contract when a campaign is funded on-chain. This campaign's
              displayed demo data is stored by the API.
            </span>
          </div>
        </div>

        <aside className="donation-panel">
          <div className="eyebrow">CAMPAIGN PROGRESS</div>

          <div className="raised-number">
            {raised.toFixed(2)} <small>ETH</small>
          </div>

          <div className="goal-copy">
            raised of {goal} ETH goal
          </div>

          <div className="progress-track large">
            <span style={{ width: `${percent}%` }} />
          </div>

          <div className="progress-meta">
            <strong>{percent}% funded</strong>
            <span>
              <Clock3 size={14} />
              {campaign.daysLeft} days left
            </span>
          </div>

          <div className="panel-divider" />

          <div className="donation-heading">
            <Heart size={17} />
            Make a contribution
          </div>

          <form onSubmit={donate}>
            <label>
              Your display name
              <input
                value={donor}
                onChange={(event) => setDonor(event.target.value)}
                required
                minLength="2"
                maxLength="60"
              />
            </label>

            <label>
              Amount (ETH)
              <input
                type="number"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                min="0.0001"
                step="0.0001"
                required
              />
            </label>

            <div className="amount-options">
              {['0.01', '0.05', '0.1'].map((value) => (
                <button
                  type="button"
                  className={amount === value ? 'selected' : ''}
                  key={value}
                  onClick={() => setAmount(value)}
                >
                  {value} ETH
                </button>
              ))}
            </div>

            {error && (
              <div className="form-error">{error}</div>
            )}

            {message && (
              <div className="form-success">{message}</div>
            )}

            <button
              className="primary-button donate-button"
              disabled={busy}
            >
              {busy ? 'Recording...' : 'Record demo contribution'}
              <ArrowUpRight size={16} />
            </button>
          </form>

          <div className="demo-warning">
            <Info size={15} />
            Demo contribution only. No cryptocurrency is transferred.
          </div>
        </aside>
      </div>
    </div>
  );
}