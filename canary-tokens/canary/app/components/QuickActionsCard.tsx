import React from "react";

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

export default function QuickActionsCard() {
  return (
    <aside className="dashboard-right" aria-label="Quick actions">
      <div className="card qaCard">
        <div className="qaCard__title">Quick Actions</div>
        <div className="qaStack">
          <a className="qaBtn qaBtn--green" href="/create-token">
            <div>
              <div style={{ fontSize: 14, fontWeight: 900 }}>Create New Token</div>
              <small>Deploy deception asset</small>
            </div>
            <div className="chev">
              <Chevron />
            </div>
          </a>

          <a className="qaBtn qaBtn--blue" href="/my-tokens">
            <div>
              <div style={{ fontSize: 14, fontWeight: 900 }}>Manage Tokens</div>
              <small>View deployed canaries</small>
            </div>
            <div className="chev">
              <Chevron />
            </div>
          </a>
        </div>
      </div>
    </aside>
  );
}

