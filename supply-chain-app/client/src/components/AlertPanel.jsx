import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

export default function AlertPanel({ alert, hubs, onClose }) {
  const [reroutes, setReroutes] = useState([]);
  const [aiText, setAiText] = useState('');
  const [loadingAI, setLoadingAI] = useState(true);

  const hub = hubs.find(h => h.hubId === alert.hubId);
  const time = new Date(alert.timestamp).toLocaleTimeString();

  useEffect(() => {
    if (!alert.hubId) return;

    axios.get(`${API}/hubs/${alert.hubId}/reroute`)
      .then(res => setReroutes(res.data.recommendations || []))
      .catch(() => setReroutes([]));

    setLoadingAI(true);
    setAiText('');

    // Placeholder — Gemini API wired on Day 8
    setTimeout(() => {
      setAiText(
        `${alert.hubName} is experiencing severe congestion at ${alert.congestionLevel}% capacity. ` +
        `${alert.affectedShipments.length} shipment${alert.affectedShipments.length > 1 ? 's are' : ' is'} at risk of delay — immediate rerouting is recommended.`
      );
      setLoadingAI(false);
    }, 1200);
  }, [alert]);

  return (
    <div className="alert-overlay">
      <div className="alert-header">
        <div>
          <div className="alert-title-row">
            <div className="alert-icon">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round">
                <path d="M8 2L14 13H2L8 2Z"/>
                <path d="M8 7V10M8 12V12.5"/>
              </svg>
            </div>
            <span className="alert-title">Disruption Detected</span>
          </div>
          <div className="alert-hub">{alert.hubName}</div>
          <div className="alert-time">{time}</div>
        </div>
        <button className="close-btn" onClick={onClose}>✕</button>
      </div>

      <div className="alert-body">

        <div className="congestion-section">
          <div className="section-label">Congestion Level</div>
          <div className="congestion-bar-track">
            <div
              className="congestion-bar-fill"
              style={{ width: `${alert.congestionLevel}%` }}
            />
          </div>
          <div className="congestion-label">
            <span>0%</span>
            <span>{alert.congestionLevel}% — Critical</span>
          </div>
        </div>

        <div className="affected-section">
          <div className="section-label">
            {alert.affectedShipments.length} Shipments Affected
          </div>
          {alert.affectedShipments.map(s => (
            <div key={s.shipmentId} className="affected-ship">
              <div>
                <div className="affected-ship-id">{s.shipmentId}</div>
                <div className="affected-ship-route">
                  {s.origin?.city} → {s.destination?.city}
                </div>
              </div>
              <div style={{
                fontSize: '11px', fontWeight: 600,
                color: s.carrier ? '#94a3b8' : '#64748b'
              }}>
                {s.carrier}
              </div>
            </div>
          ))}
        </div>

        {reroutes.length > 0 && (
          <div className="reroute-section">
            <div className="section-label">Reroute Options</div>
            {reroutes.map((r, i) => (
              <div key={i} className="reroute-card">
                <div className="reroute-name">{r.name}</div>
                <div className="reroute-meta">
                  <span className="reroute-tag time">+{Math.round(r.extraTimeMins / 60)}h</span>
                  <span className="reroute-tag cost">+${r.extraCostUSD}</span>
                  <span className="reroute-tag reliability">{r.reliabilityScore}% reliable</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="ai-section">
          <div className="ai-label">AI Analysis · Gemini</div>
          {loadingAI ? (
            <div className="ai-loading">
              <div className="spinner" />
              Generating analysis...
            </div>
          ) : (
            <div className="ai-text">{aiText}</div>
          )}
        </div>

      </div>
    </div>
  );
}