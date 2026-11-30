import React from 'react';

export default function AuditCharts({ audits }) {
  if (!audits || audits.length === 0) return null;

  const data = [...audits].slice(-6);
  const maxMoney = Math.max(
    ...data.map((a) =>
      Math.max(Number(a.estimatedPenaltyInr || 0), Number(a.estimatedSavingsInr || 0))
    ),
    1000
  );

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.heading}>Power Factor & Financial Analytics</h2>

      <div style={styles.grid}>
        {/* Chart 1: Measured PF vs Target PF */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Power Factor Comparison (Measured vs. Target)</div>
          <div style={styles.legend}>
            <span style={styles.legendItem}>
              <span style={{ ...styles.dot, backgroundColor: '#f87171' }} /> Measured PF
            </span>
            <span style={styles.legendItem}>
              <span style={{ ...styles.dot, backgroundColor: '#34d399' }} /> Target PF
            </span>
            <span style={styles.legendItem}>
              <span style={{ ...styles.dot, backgroundColor: '#fbbf24' }} /> 0.90 Utility Threshold
            </span>
          </div>

          <div style={styles.barGroupContainer}>
            {data.map((audit, idx) => {
              const measured = Number(audit.measuredPf || 0);
              const target = Number(audit.targetPf || 0.95);
              const measuredPct = Math.min(Math.max(measured * 100, 5), 100);
              const targetPct = Math.min(Math.max(target * 100, 5), 100);

              return (
                <div key={audit.id || idx} style={styles.column}>
                  <div style={styles.barsArea}>
                    <div style={styles.thresholdLine} title="0.90 Utility Penalty Threshold" />
                    <div style={styles.barPair}>
                      <div
                        style={{
                          ...styles.bar,
                          height: `${measuredPct}%`,
                          backgroundColor: measured < 0.9 ? '#f87171' : '#38bdf8',
                        }}
                        title={`Measured PF: ${measured}`}
                      >
                        <span style={styles.barValue}>{measured.toFixed(2)}</span>
                      </div>
                      <div
                        style={{
                          ...styles.bar,
                          height: `${targetPct}%`,
                          backgroundColor: '#34d399',
                        }}
                        title={`Target PF: ${target}`}
                      >
                        <span style={styles.barValue}>{target.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div style={styles.xLabel}>{audit.auditMonth}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Monthly Penalty Exposure vs Projected Savings */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Monthly Penalty Exposure vs. Capacitor Savings (₹)</div>
          <div style={styles.legend}>
            <span style={styles.legendItem}>
              <span style={{ ...styles.dot, backgroundColor: '#fbbf24' }} /> Penalty Exposure
            </span>
            <span style={styles.legendItem}>
              <span style={{ ...styles.dot, backgroundColor: '#4ade80' }} /> Projected Savings
            </span>
            <span style={styles.legendItem}>
              <span style={{ ...styles.dot, backgroundColor: '#38bdf8' }} /> Capacitor Sizing (kVAR)
            </span>
          </div>

          <div style={styles.barGroupContainer}>
            {data.map((audit, idx) => {
              const penalty = Number(audit.estimatedPenaltyInr || 0);
              const savings = Number(audit.estimatedSavingsInr || 0);
              const kvars = Number(audit.requiredCapacitorKvar || 0);
              const penaltyPct = Math.min(Math.max((penalty / maxMoney) * 100, 12), 100);
              const savingsPct = Math.min(Math.max((savings / maxMoney) * 100, 12), 100);

              return (
                <div key={audit.id || idx} style={styles.column}>
                  <div style={styles.barsArea}>
                    <div style={styles.barPair}>
                      <div
                        style={{
                          ...styles.wideBar,
                          height: `${penaltyPct}%`,
                          backgroundColor: '#fbbf24',
                        }}
                        title={`Penalty Exposure: ₹${penalty.toLocaleString('en-IN')}`}
                      >
                        <span style={styles.barValue}>₹{(penalty / 1000).toFixed(1)}k</span>
                      </div>
                      <div
                        style={{
                          ...styles.wideBar,
                          height: `${savingsPct}%`,
                          backgroundColor: '#4ade80',
                        }}
                        title={`Projected Savings: ₹${savings.toLocaleString('en-IN')}`}
                      >
                        <span style={styles.barValue}>₹{(savings / 1000).toFixed(1)}k</span>
                      </div>
                    </div>
                  </div>
                  <div style={styles.kvarBadge}>{kvars.toFixed(2)} kVAR</div>
                  <div style={styles.xLabel}>{audit.auditMonth}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    marginTop: '24px',
    marginBottom: '24px',
  },
  heading: {
    color: '#38bdf8',
    fontSize: '1.25rem',
    marginBottom: '14px',
    textAlign: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '18px',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: '12px',
    padding: '18px',
    border: '1px solid #334155',
  },
  cardTitle: {
    color: '#e2e8f0',
    fontWeight: '600',
    fontSize: '0.95rem',
    marginBottom: '10px',
    textAlign: 'center',
  },
  legend: {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: '14px',
    fontSize: '0.78rem',
    color: '#94a3b8',
    marginBottom: '16px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  dot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    display: 'inline-block',
  },
  barGroupContainer: {
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    gap: '12px',
    paddingTop: '10px',
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1,
  },
  barsArea: {
    position: 'relative',
    width: '100%',
    height: '150px',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    borderBottom: '1px solid #475569',
    paddingBottom: '2px',
  },
  thresholdLine: {
    position: 'absolute',
    bottom: '90%',
    left: 0,
    right: 0,
    borderTop: '1px dashed #fbbf24',
    pointerEvents: 'none',
  },
  barPair: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '6px',
    height: '100%',
  },
  bar: {
    width: '28px',
    borderRadius: '6px 6px 0 0',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: '4px',
    transition: 'height 0.3s ease',
  },
  wideBar: {
    width: '44px',
    borderRadius: '6px 6px 0 0',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingTop: '4px',
    transition: 'height 0.3s ease',
  },
  barValue: {
    fontSize: '0.68rem',
    fontWeight: '700',
    color: '#0f172a',
  },
  kvarBadge: {
    marginTop: '6px',
    fontSize: '0.75rem',
    color: '#38bdf8',
    fontWeight: '600',
  },
  xLabel: {
    marginTop: '6px',
    fontSize: '0.78rem',
    color: '#cbd5e1',
    textAlign: 'center',
  },
};