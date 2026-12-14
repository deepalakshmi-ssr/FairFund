import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { api } from '../api';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getTransactions()
      .then(setTransactions)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="page-content inner-page">
      <div className="eyebrow">AN OPEN RECORD</div>

      <h1>
        Transaction <em>activity.</em>
      </h1>

      <p className="page-lead">
        Review contributions recorded through the FairFund prototype.
      </p>

      <div className="transparency-banner">
        <ShieldCheck size={22} />

        <div>
          <strong>Clarity matters.</strong>
          <p>
            Demo API records are labelled separately from blockchain
            transactions. Only transactions confirmed by the smart contract
            are on-chain proof.
          </p>
        </div>
      </div>

      <div className="table-card">
        <div className="table-heading">
          <strong>Recent contributions</strong>
          <span>{transactions.length} records</span>
        </div>

        {error ? (
          <div className="empty-state">{error}</div>
        ) : transactions.length ? (
          <div className="transaction-list">
            {transactions.map((item) => (
              <div className="transaction-row" key={item.id}>
                <div className="transaction-icon">
                  <ArrowUpRight size={17} />
                </div>

                <div className="transaction-info">
                  <strong>{item.campaignTitle}</strong>
                  <small>
                    {item.donor} · {new Date(item.createdAt).toLocaleString()}
                  </small>
                </div>

                <div className="transaction-amount">
                  +{item.amount} {item.currency}
                </div>

                <span className="demo-tag">DEMO RECORD</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <strong>No contributions recorded yet.</strong>
            <p>
              When someone makes a demo contribution, it will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}