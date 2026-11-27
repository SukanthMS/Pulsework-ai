// Analytics page showing simple workflow summary cards
function AnalyticsPage() {
  const stats = [
    { label: 'Active Pipelines', value: '4' },
    { label: 'Tasks Completed Today', value: '18' },
    { label: 'Average Response Time', value: '1.2s' },
    { label: 'Validation Pass Rate', value: '99%' },
  ];

  return (
    <section>
      <h2 className="section-heading">Analytics</h2>
      <p className="page-subtitle">
        Overview of your recent PulseWorks AI task activity.
      </p>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card">
            <p className="stat-label">{stat.label}</p>
            <p className="stat-value">{stat.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AnalyticsPage;
