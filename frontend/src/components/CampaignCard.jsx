import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3, Heart } from 'lucide-react';

const art = {
  water: 'water-art',
  books: 'books-art',
  solar: 'solar-art',
  community: 'community-art'
};

export default function CampaignCard({ campaign }) {
  const goal = Number(campaign.goal) || 0;
  const raised = Number(campaign.raised) || 0;

  const percent = goal > 0
    ? Math.min(100, Math.round((raised / goal) * 100))
    : 0;

  const symbols = {
    books: '✳',
    solar: '☼',
    water: '≈',
    community: '✦'
  };

  return (
    <article className="campaign-card">
      <Link
        to={`/campaign/${campaign.id}`}
        className={`campaign-art ${art[campaign.image] || 'community-art'}`}
      >
        <span className="art-badge">{campaign.category}</span>
        <span className="art-symbol">
          {symbols[campaign.image] || symbols.community}
        </span>
      </Link>

      <div className="campaign-card-body">
        <div className="campaign-organizer">
          BY {campaign.organizer}
        </div>

        <Link
          to={`/campaign/${campaign.id}`}
          className="campaign-title"
        >
          {campaign.title}
        </Link>

        <p>{campaign.description}</p>

        <div className="progress-meta">
          <strong>
            {campaign.raised} ETH <span>raised</span>
          </strong>
          <span>{percent}%</span>
        </div>

        <div className="progress-track">
          <span style={{ width: `${percent}%` }} />
        </div>

        <div className="campaign-card-bottom">
          <span>
            <Clock3 size={14} /> {campaign.daysLeft} days left
          </span>

          <Link
            to={`/campaign/${campaign.id}`}
            aria-label={`View ${campaign.title}`}
          >
            <Heart size={15} /> Support <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}