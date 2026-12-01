// i18n-ignore-file: dev-only DB inspector
import React from 'react';
import { useApp } from '../../context/AppContext';

export default function DbInspector() {
  const {
    dbState, dbTab, setDbTab
  } = useApp();
    const tableData = dbState ? dbState[dbTab] : [];
    
    return (
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1>Real-time System Database Inspector</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Visualizes row modifications written directly to the SQLite backend</p>
        </div>

        <div className="inspector-tabs" style={{ background: 'var(--bg-surface)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <button className={`role-tab ${dbTab === 'points_ledger' ? 'active' : ''}`} onClick={() => setDbTab('points_ledger')} style={{ borderRadius: '4px' }}>points_ledger (Ledger Row)</button>
          <button className={`role-tab ${dbTab === 'orders' ? 'active' : ''}`} onClick={() => setDbTab('orders')} style={{ borderRadius: '4px' }}>orders</button>
          <button className={`role-tab ${dbTab === 'products' ? 'active' : ''}`} onClick={() => setDbTab('products')} style={{ borderRadius: '4px' }}>products</button>
          <button className={`role-tab ${dbTab === 'commission_rates' ? 'active' : ''}`} onClick={() => setDbTab('commission_rates')} style={{ borderRadius: '4px' }}>commission_rates</button>
          <button className={`role-tab ${dbTab === 'vendors' ? 'active' : ''}`} onClick={() => setDbTab('vendors')} style={{ borderRadius: '4px' }}>vendors</button>
          <button className={`role-tab ${dbTab === 'anomaly_logs' ? 'active' : ''}`} onClick={() => setDbTab('anomaly_logs')} style={{ borderRadius: '4px' }}>anomaly_logs</button>
        </div>

        <div className="glass-card" style={{ background: 'var(--bg-surface)', padding: '1.5rem', minHeight: '300px', overflowX: 'auto' }}>
          {tableData && tableData.length > 0 ? (
            <pre style={{ color: 'var(--primary)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
              {JSON.stringify(tableData, null, 2)}
            </pre>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No rows recorded in "{dbTab}" table yet.
            </div>
          )}
        </div>
      </div>
    );
}
