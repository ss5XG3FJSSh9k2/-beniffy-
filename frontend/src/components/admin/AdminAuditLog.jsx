import React from 'react';
import { useApp } from '../../context/AppContext';

export default function AdminAuditLog() {
  const {
    adminAuditLogs, adminTab, auditFilterAction, auditFilterAdmin, auditFilterEntityType, setAuditFilterAction, setAuditFilterAdmin, setAuditFilterEntityType
  } = useApp();
  return (
    <>
              {adminTab === 'audit_log' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Admin Audit Log</h2>
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                    <input 
                      type="text" 
                      placeholder="Filter by Admin ID..." 
                      className="text-input" 
                      style={{ width: '180px', fontSize: '0.75rem', padding: '0.25rem 0.5rem' }} 
                      value={auditFilterAdmin} 
                      onChange={e => setAuditFilterAdmin(e.target.value)} 
                    />
                    <input 
                      type="text" 
                      placeholder="Filter by Entity Type..." 
                      className="text-input" 
                      style={{ width: '180px', fontSize: '0.75rem', padding: '0.25rem 0.5rem' }} 
                      value={auditFilterEntityType} 
                      onChange={e => setAuditFilterEntityType(e.target.value)} 
                    />
                    <input 
                      type="text" 
                      placeholder="Filter by Action..." 
                      className="text-input" 
                      style={{ width: '180px', fontSize: '0.75rem', padding: '0.25rem 0.5rem' }} 
                      value={auditFilterAction} 
                      onChange={e => setAuditFilterAction(e.target.value)} 
                    />
                  </div>

                  <div className="table-scroll">
<table className="admin-table">
                    <thead>
                      <tr>
                        <th>Timestamp</th>
                        <th>Admin User</th>
                        <th>Action</th>
                        <th>Entity Type</th>
                        <th>Entity ID</th>
                        <th>Reason</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminAuditLogs
                        .filter(log => !auditFilterAdmin || (log.admin_user_id || '').toLowerCase().includes(auditFilterAdmin.toLowerCase()))
                        .filter(log => !auditFilterEntityType || (log.entity_type || '').toLowerCase().includes(auditFilterEntityType.toLowerCase()))
                        .filter(log => !auditFilterAction || (log.action || '').toLowerCase().includes(auditFilterAction.toLowerCase()))
                        .map(log => (
                          <tr key={log.id}>
                            <td style={{ fontSize: '0.7rem' }}>{new Date(log.created_at).toLocaleString()}</td>
                            <td style={{ fontWeight: 'bold' }}>{log.admin_user_id}</td>
                            <td><span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{log.action}</span></td>
                            <td>{log.entity_type}</td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{log.entity_id}</td>
                            <td style={{ fontSize: '0.75rem' }}>{log.reason || 'N/A'}</td>
                            <td style={{ fontSize: '0.65rem', fontFamily: 'monospace', maxWidth: '250px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                              {JSON.stringify({ before: log.before, after: log.after })}
                            </td>
                          </tr>
                        ))}
                      {adminAuditLogs.length === 0 && (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                            No audit log entries recorded.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
</div>
                </div>
              )}


    </>
  );
}
