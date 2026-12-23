import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Insights() {
  const [d, setD] = useState(null);

  const [budget, setBudget] = useState({
    monthly_kwh: 200,
    alert_percent: 80
  });

  const [msg, setMsg] = useState('');

  const load = async () => {
    try {
      const r = await api.get('?action=insights');

      setD(r.data);

      if (r.data.budget) {
        setBudget({
          monthly_kwh: r.data.budget.monthly_kwh,
          alert_percent: r.data.budget.alert_percent
        });
      }
    } catch (e) {
      setMsg(
        e.response?.data?.error ||
        'Unable to load insights.'
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();

    try {
      await api.post('?action=save_budget', budget);

      setMsg('Budget saved successfully.');

      await load();
    } catch (e) {
      setMsg(
        e.response?.data?.error ||
        'Could not save budget.'
      );
    }
  };

  const alert = d?.alert;

  return (
    <section className="content">

      <div className="page-heading">
        <div>
          <span className="eyebrow">
            AI ENERGY ASSISTANT
          </span>

          <h1>Insights & recommendations</h1>

          <p>
            Practical suggestions based on your appliance
            profile and estimated usage.
          </p>
        </div>
      </div>

      {msg && <div className="notice">{msg}</div>}

      {/* ELECTRICITY ALERT */}

      {alert ? (
        <div
          style={{
            padding: '20px',
            marginBottom: '22px',
            borderRadius: '12px',
            border: '1px solid',
            borderColor:
              alert.type === 'critical'
                ? '#176044'
                : '#176044',
            background:
              alert.type === 'critical'
                ? '#fee2e2'
                : '#fef3c7',
            color: '#17332d'
          }}
        >
          <h3>
            {alert.type === 'critical'
              ? '🚨'
              : '⚠️'} {alert.title}
          </h3>

          <p>{alert.message}</p>

          <p>
            Current usage: {alert.current_kwh} kWh
          </p>

          <p>
            Alert threshold: {alert.threshold_kwh} kWh
          </p>

          <p>
            Monthly budget: {alert.budget_kwh} kWh
          </p>
        </div>
      ) : (
        <div
          style={{
            padding: '16px',
            marginBottom: '22px',
            borderRadius: '12px',
            background: '#dcfce7',
            color: '#166534'
          }}
        >
          <b>✓ Electricity usage is within your alert limit.</b>
          <p>No budget warning is currently triggered.</p>
        </div>
      )}

      <div className="two-col">

        <div className="panel">
          <h3>Recommended actions</h3>

          {(d?.recommendations || []).map((r, i) => (
            <div className="recommendation" key={i}>
              <span className="rec-number">
                0{i + 1}
              </span>

              <div>
                <b>{r.title}</b>
                <p>{r.description}</p>

                {r.saving_rupees > 0 && (
                  <small>
                    Potential saving: about
                    ₹{r.saving_rupees}/month
                  </small>
                )}
              </div>
            </div>
          ))}

          {!d?.recommendations?.length && (
            <p className="muted">
              Add appliances to receive personalized recommendations.
            </p>
          )}
        </div>

        <div className="panel">
          <h3>Usage budget</h3>

          <p className="muted">
            Set a monthly electricity consumption limit.
          </p>

          <form onSubmit={save}>

            <label>
              Monthly budget (kWh)

              <input
                type="number"
                min="1"
                value={budget.monthly_kwh}
                onChange={e =>
                  setBudget({
                    ...budget,
                    monthly_kwh: e.target.value
                  })
                }
                required
              />
            </label>

            <label>
              Alert threshold (%)

              <input
                type="number"
                min="1"
                max="100"
                value={budget.alert_percent}
                onChange={e =>
                  setBudget({
                    ...budget,
                    alert_percent: e.target.value
                  })
                }
                required
              />
            </label>

            <button className="btn primary">
              Save budget
            </button>

          </form>

          <div className="callout">
            <b>Alert logic</b>
            <p>
              An electricity warning appears automatically
              when consumption reaches your configured threshold.
            </p>
          </div>
        </div>

      </div>

      <div className="panel">
        <h3>AI prediction & anomaly status</h3>

        <p className="muted">
          Advanced forecasting requires at least seven
          days of historical usage.
        </p>

        <div className="status-line">
          <span className="status-dot" />
          Local analysis available
        </div>
      </div>

    </section>
  );
}
