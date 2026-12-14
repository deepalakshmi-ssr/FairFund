import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';

const initial = {
  title: '',
  category: 'Community',
  description: '',
  organizer: '',
  goal: '2',
  daysLeft: '30'
};

export default function CreateCampaign({ onCreate }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  async function submit(event) {
    event.preventDefault();
    setError('');

    const goal = Number(form.goal);
    const daysLeft = Number(form.daysLeft);

    if (!Number.isFinite(goal) || goal < 0.001) {
      setError('Please enter a valid funding goal.');
      return;
    }

    if (!Number.isInteger(daysLeft) || daysLeft < 1 || daysLeft > 365) {
      setError('Campaign duration must be between 1 and 365 days.');
      return;
    }

    setSaving(true);

    try {
      const campaign = await onCreate({
        ...form,
        goal,
        daysLeft
      });

      if (!campaign?.id) {
        throw new Error('Campaign was created, but no campaign ID was returned.');
      }

      navigate(`/campaign/${campaign.id}`);
    } catch (err) {
      setError(err.message || 'Unable to create campaign. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-content inner-page narrow-page">
      <button className="back-link" onClick={() => navigate(-1)}>
        <ArrowLeft size={15} />
        Back
      </button>

      <div className="eyebrow">GIVE YOUR IDEA A STARTING POINT</div>

      <h1>
        Start a <em>campaign.</em>
      </h1>

      <p className="page-lead">
        Tell the community what you want to change. Clear goals and milestones
        help people contribute with confidence.
      </p>

      <form className="form-card" onSubmit={submit}>
        <div className="form-section-title">
          <span>01</span>
          <div>
            <strong>Campaign details</strong>
            <small>Help people understand the cause.</small>
          </div>
        </div>

        <label>
          Campaign title
          <input
            name="title"
            value={form.title}
            onChange={update}
            minLength="5"
            maxLength="90"
            required
            placeholder="e.g. Build a community learning space"
          />
        </label>

        <div className="form-row">
          <label>
            Category
            <select
              name="category"
              value={form.category}
              onChange={update}
            >
              {[
                'Education',
                'Community',
                'Environment',
                'Healthcare',
                'Technology',
                'Other'
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Organizer name
            <input
              name="organizer"
              value={form.organizer}
              onChange={update}
              required
              placeholder="Your group or organization"
            />
          </label>
        </div>

        <label>
          Campaign story
          <textarea
            name="description"
            value={form.description}
            onChange={update}
            minLength="20"
            maxLength="1000"
            rows="5"
            required
            placeholder="What is the problem? Who will benefit? How will the funds help?"
          />
        </label>

        <div className="form-section-title form-section-spaced">
          <span>02</span>
          <div>
            <strong>Funding target</strong>
            <small>Set a clear goal and a realistic timeline.</small>
          </div>
        </div>

        <div className="form-row">
          <label>
            Funding goal (ETH)
            <input
              type="number"
              name="goal"
              value={form.goal}
              onChange={update}
              min="0.001"
              step="0.001"
              required
            />
          </label>

          <label>
            Campaign duration (days)
            <input
              type="number"
              name="daysLeft"
              value={form.daysLeft}
              onChange={update}
              min="1"
              max="365"
              required
            />
          </label>
        </div>

        <div className="info-note">
          <Info size={17} />
          <span>
            This creates a campaign record in the FairFund demo API. Connect
            MetaMask and deploy the smart contract separately to create an
            on-chain campaign.
          </span>
        </div>

        {error && <div className="form-error">{error}</div>}

        <button
          className="primary-button submit-button"
          disabled={saving}
        >
          {saving ? 'Creating campaign...' : 'Create campaign'}
          <ArrowRight size={17} />
        </button>
      </form>
    </div>
  );
}