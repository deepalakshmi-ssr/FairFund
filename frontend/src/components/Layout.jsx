import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CircleHelp,
  Compass,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Wallet
} from 'lucide-react';

export default function Layout({ children, wallet, onConnect }) {
  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/explore', label: 'Explore campaigns', icon: Compass },
    { to: '/create', label: 'Start a campaign', icon: Plus },
    { to: '/transactions', label: 'Transactions', icon: ShieldCheck }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">F</span>
          <span>
            fairfund<span className="brand-dot">.</span>
            <small>COMMUNITY FUNDING</small>
          </span>
        </Link>

        <div className="side-label">WORKSPACE</div>

        <nav className="side-nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="trust-card">
            <div className="trust-icon">
              <ShieldCheck size={19} />
            </div>
            <strong>Built on transparency</strong>
            <p>
              Milestone-based funding keeps every step accountable.
            </p>
            <Link to="/explore">
              See how it works <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="help-link">
            <CircleHelp size={16} />
            How FairFund works
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            FairFund <span>/</span> <strong>Community impact</strong>
          </div>

          <div className="topbar-actions">
            <span className="network-pill">
              <i /> Local demo environment
            </span>

            <button className="wallet-button" onClick={onConnect}>
              <Wallet size={16} />
              {wallet
                ? `${wallet.slice(0, 6)}...${wallet.slice(-4)}`
                : 'Connect wallet'}
            </button>
          </div>
        </header>

        {children}

        <footer className="footer">
          <span>© 2026 FairFund. Built for transparent giving.</span>
          <span>
            <ShieldCheck size={14} />
            Transparency by design
          </span>
        </footer>
      </main>
    </div>
  );
}