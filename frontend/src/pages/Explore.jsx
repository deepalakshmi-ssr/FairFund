import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import CampaignCard from '../components/CampaignCard';

export default function Explore({ campaigns }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const categories = ['All', 'Education', 'Community', 'Environment', 'Healthcare', 'Technology', 'Other'];
  const filtered = useMemo(() => campaigns.filter((item) => (category === 'All' || item.category === category) && `${item.title} ${item.description} ${item.organizer}`.toLowerCase().includes(query.toLowerCase())), [campaigns, category, query]);
  return <div className="page-content inner-page"><div className="page-title-row"><div><div className="eyebrow">THE COMMUNITY FUNDING SPACE</div><h1>Explore <em>campaigns.</em></h1><p>Find a cause, understand its milestones, and help move it forward.</p></div><div className="result-count">{filtered.length} campaigns found</div></div><div className="filter-bar"><label className="search-box"><Search size={18}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search campaigns, causes, organizers…"/></label><div className="category-filter"><SlidersHorizontal size={16}/><select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></div></div>{filtered.length ? <div className="campaign-grid">{filtered.map((campaign) => <CampaignCard key={campaign.id} campaign={campaign}/>)}</div> : <div className="empty-state"><strong>No campaigns match that search.</strong><p>Try another keyword or choose a different category.</p><button className="outline-button" onClick={() => { setQuery(''); setCategory('All'); }}>Clear filters</button></div>}</div>;
}
