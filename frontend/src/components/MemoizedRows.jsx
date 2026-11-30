import React from 'react';
import { plural } from '../lib/format';
import { useApp } from '../context/AppContext';

export const MemoizedStockistRow = React.memo(({ stockist, regionName, onDetails, onDeactivate }) => {
  const { t } = useApp() || {};
  return (
    <tr>
      <td>
        <div style={{ fontWeight: 'bold' }}>{stockist.name}</div>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{stockist.user_name} ({stockist.user_phone})</div>
      </td>
      <td>{regionName}</td>
      <td>₹{(stockist.gmv_30d || 0).toFixed(2)}</td>
      <td>{stockist.pending_orders_count || 0}</td>
      <td>{stockist.commission_rate}%</td>
      <td>
        <span className={`badge ${stockist.is_active !== false ? 'badge-success' : 'badge-danger'}`}>
          {stockist.is_active !== false ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {onDetails && (
            <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => onDetails(stockist)}>
              {t ? t('Details', 'विवरण', 'বিবরণ') : 'Details'}
            </button>
          )}
          {onDeactivate && (
            <button className={`btn ${stockist.is_active !== false ? 'btn-danger' : 'btn-secondary'}`} style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => onDeactivate(stockist)}>
              {stockist.is_active !== false ? 'Deactivate' : 'Reactivate'}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
});
MemoizedStockistRow.displayName = 'MemoizedStockistRow';

export const MemoizedCustomerRow = React.memo(({ customer, regionName }) => {
  return (
    <tr>
      <td style={{ fontWeight: 'bold' }}>{customer.name}</td>
      <td>{customer.phone}</td>
      <td>{regionName}</td>
      <td>{customer.points_balance || 0} {plural(customer.points_balance || 0, 'pt', 'pts')}</td>
      <td>{customer.orders_count || 0}</td>
      <td>{customer.no_show_count || 0}</td>
    </tr>
  );
});
MemoizedCustomerRow.displayName = 'MemoizedCustomerRow';

export const MemoizedOrderRow = React.memo(({ order, stockistName }) => {
  return (
    <tr>
      <td style={{ fontWeight: 'bold' }}>#{order.id ? order.id.slice(-6) : '-'}</td>
      <td>{stockistName || order.stockist_name || order.stockist_id}</td>
      <td>₹{(parseFloat(order.total) || 0).toFixed(2)}</td>
      <td>
        <span className={`badge ${order.status === 'DELIVERED' ? 'badge-success' : order.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'}`}>
          {order.status}
        </span>
      </td>
      <td style={{ fontSize: '0.7rem' }}>{order.created_at ? new Date(order.created_at).toLocaleDateString() : '-'}</td>
    </tr>
  );
});
MemoizedOrderRow.displayName = 'MemoizedOrderRow';

export const MemoizedAuditLogRow = React.memo(({ log }) => {
  return (
    <tr>
      <td style={{ fontSize: '0.7rem' }}>{log.timestamp ? new Date(log.timestamp).toLocaleString() : '-'}</td>
      <td><span className="badge badge-secondary" style={{ fontSize: '0.65rem' }}>{log.action}</span></td>
      <td>{log.actor_id || log.user_id || 'System'}</td>
      <td style={{ fontSize: '0.7rem' }}>{log.target_table ? `${log.target_table}:${log.target_id || ''}` : '-'}</td>
    </tr>
  );
});
MemoizedAuditLogRow.displayName = 'MemoizedAuditLogRow';
