import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Globe2,
  LockKeyhole,
  TrendingUp,
  Users
} from 'lucide-react';
import CampaignCard from '../components/CampaignCard';

export default function Home({ campaigns, loading }) {
  const totalRaised = campaigns.reduce(
    (sum, item) => sum + Number(item.raised || 0),
    0
  );

  return (
    <div className="page-content">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> A BETTER WAY TO MAKE AN IMPACT
          </div>

          <h1>
            Good things happen
            <br />
            when <em>trust</em> comes first.
          </h1>

          <p>
            Fund the ideas that move communities forward. Follow every
            milestone, see where contributions go, and make impact you can
            believe in.
          </p>

          <div className="hero-actions">
            <Link className="primary-button" to="/explore">
              Explore campaigns <ArrowRight size={17} />
            </Link>

            <Link className="text-button" to="/create">
              Start a campaign <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="hero-proof">
            <div className="avatar-stack">
              <span>J</span>
              <span>M</span>
              <span>A</span>
              <span>+</span>
            </div>

            <div>
              <strong>Community-powered change</strong>
              <small>Small contributions. Shared progress.</small>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          <div className="hero-illustration">
            <div className="sun-disc" />
            <div className="hill hill-back" />
            <div className="hill hill-front" />

            <div className="little-house">
              <div className="roof" />
              <div className="house-body">
                <span />
                <span />
              </div>
            </div>

            <div className="plant plant-one">♣</div>
            <div className="plant plant-two">♣</div>
          </div>

          <div className="floating-note note-top">
            <span className="note-icon">
              <CheckCircle2 size={16} />
            </span>
            <span>
              <strong>Milestone verified</strong>
              <small>Funds released transparently</small>
            </span>
          </div>

          <div className="floating-note note-bottom">
            <span className="note-icon coin">◉</span>
            <span>
              <strong>{totalRaised.toFixed(2)} ETH</strong>
              <small>Raised across campaigns</small>
            </span>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div>
          <span className="stat-icon"><Globe2 size={19} /></span>
          <span>
            <strong>{campaigns.length.toString().padStart(2, '0')}</strong>
            <small>Active campaigns</small>
          </span>
        </div>

        <div>
          <span className="stat-icon"><TrendingUp size={19} /></span>
          <span>
            <strong>{totalRaised.toFixed(2)} ETH</strong>
            <small>Community contributions</small>
          </span>
        </div>

        <div>
          <span className="stat-icon"><Users size={19} /></span>
          <span>
            <strong>100%</strong>
            <small>Publicly traceable records</small>
          </span>
        </div>

        <div>
          <span className="stat-icon"><LockKeyhole size={19} /></span>
          <span>
            <strong>Milestone-led</strong>
            <small>Accountable fund release</small>
          </span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <div className="eyebrow">MAKE YOUR IMPACT COUNT</div>
            <h2>
              Campaigns worth <em>believing in.</em>
            </h2>
            <p>
              Discover community-led projects and follow their progress from
              first contribution to final milestone.
            </p>
          </div>

          <Link className="outline-button" to="/explore">
            View all campaigns <ArrowUpRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="loading-state">Loading campaigns...</div>
        ) : (
          <div className="campaign-grid">
            {campaigns.slice(0, 3).map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}
      </section>

      <section className="how-section">
        <div className="how-intro">
          <div className="eyebrow">SIMPLE. OPEN. ACCOUNTABLE.</div>
          <h2>
            Trust is built into
            <br />
            every <em>step.</em>
          </h2>
          <p>
            FairFund makes the journey of every contribution easier to follow.
          </p>
        </div>

        <div className="how-steps">
          <div>
            <span>01</span>
            <strong>Choose a cause</strong>
            <p>Find a campaign whose mission matters to you.</p>
          </div>

          <div>
            <span>02</span>
            <strong>Contribute with confidence</strong>
            <p>
              Your contribution is recorded, with on-chain support available.
            </p>
          </div>

          <div>
            <span>03</span>
            <strong>See the progress</strong>
            <p>
              Review milestones and community approval before funds are
              released.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}