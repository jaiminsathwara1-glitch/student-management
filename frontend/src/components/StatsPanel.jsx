export default function StatsPanel({ stats, loading }) {
  const cards = [
    { icon: '🎓', label: 'Total Students', value: stats?.total ?? 0, cls: 'purple' },
    { icon: '✅', label: 'Active',          value: stats?.active ?? 0, cls: 'green'  },
    { icon: '⛔', label: 'Inactive',        value: stats?.inactive ?? 0, cls: 'red'  },
    { icon: '📚', label: 'Courses',         value: stats?.courseBreakdown?.length ?? 0, cls: 'blue' },
  ];

  return (
    <div className="stats-grid">
      {cards.map(card => (
        <div className="stat-card" key={card.label}>
          <div className={`stat-icon ${card.cls}`}>{card.icon}</div>
          <div className="stat-info">
            <div className="stat-value">
              {loading ? <span style={{ opacity: 0.4 }}>—</span> : card.value}
            </div>
            <div className="stat-label">{card.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
