import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import CampaignCard from '../components/CampaignCard';

export default function Explore({ campaigns }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = [
    'All',
    'Education',
    'Community',
    'Environment',
    'Healthcare',
    'Technology',
    'Other'
  ];

  const filtered = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return campaigns.filter((item) => {
      const matchesCategory =
        category === 'All' || item.category === category;

      const searchableText = [
        item.title,
        item.description,
        item.organizer,
        item.category
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchableText.includes(searchTerm);

      return matchesCategory && matchesSearch;
    });
  }, [campaigns, category, query]);

  function clearFilters() {
    setQuery('');
    setCategory('All');
  }

  return (
    <div className="page-content inner-page">
      <div className="page-title-row">
        <div>
          <div className="eyebrow">THE COMMUNITY FUNDING SPACE</div>

          <h1>
            Explore <em>campaigns.</em>
          </h1>

          <p>
            Find a cause, understand its milestones, and help move it forward.
          </p>
        </div>

        <div className="result-count">
          {filtered.length} campaigns found
        </div>
      </div>

      <div className="filter-bar">
        <label className="search-box">
          <Search size={18} />

          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search campaigns, causes, organizers..."
            aria-label="Search campaigns"
          />
        </label>

        <div className="category-filter">
          <SlidersHorizontal size={16} />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter campaigns by category"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="campaign-grid">
          {filtered.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <strong>No campaigns match that search.</strong>

          <p>
            Try another keyword or choose a different category.
          </p>

          <button
            className="outline-button"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}