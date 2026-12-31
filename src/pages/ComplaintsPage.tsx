import React, { useCallback, useEffect, useState } from 'react';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import { CardsSkeleton, SyncProgressBar } from '../components/common/Loader';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { HelpService } from '../services/helpService';
import type {
  ComplaintPriority,
  ComplaintStatus,
  HelpComplaint,
  UserRole,
} from '../types';
import { formatDateTime } from '../utils/formatters';

const STATUS_OPTIONS: ComplaintStatus[] = [
  'OPEN',
  'IN_REVIEW',
  'RESOLVED',
  'CLOSED',
];

export const ComplaintsPage: React.FC = () => {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState<HelpComplaint[]>([]);
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<ComplaintPriority | ''>('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [creditById, setCreditById] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadComplaints = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const list = await HelpService.getAllComplaints(token, {
        status: statusFilter,
        priority: priorityFilter,
        role: roleFilter,
      });
      setComplaints(list);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load complaints.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token, statusFilter, priorityFilter, roleFilter]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleUpdateTicket = async (
    ticket: HelpComplaint,
    nextStatus: ComplaintStatus,
  ) => {
    if (!token) {
      return;
    }
    setBusyId(ticket.id);
    setFeedback(null);
    const parsedCredit = Number(creditById[ticket.id] || '0');
    const validCredit =
      Number.isFinite(parsedCredit) && parsedCredit > 0 ? parsedCredit : undefined;
    try {
      await HelpService.updateComplaint(token, ticket.id, {
        status: nextStatus,
        adminNote: notesById[ticket.id] ?? ticket.adminNote,
        ...(validCredit ? { creditAmount: validCredit } : {}),
      });
      setCreditById(prev => ({ ...prev, [ticket.id]: '' }));
      setFeedback({
        tone: 'success',
        message: validCredit
          ? `Ticket ${ticket.ticketNumber} updated to ${nextStatus} + ₹${validCredit} wallet credit issued.`
          : `Ticket ${ticket.ticketNumber} updated to ${nextStatus}.`,
      });
      await loadComplaints();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to update complaint.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminLayout
      title="Complaints & Support Desk"
      subtitle="Triage, respond to, and resolve complaints raised by Customers, Managers, and Drivers"
      onRefresh={loadComplaints}
      isRefreshing={isLoading}>
      {feedback && (
        <FeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="panel">
        <div className="filter-bar">
          <div className="pill-group">
            <button
              type="button"
              onClick={() => setStatusFilter('')}
              className={`pill-btn${statusFilter === '' ? ' pill-btn--active' : ''}`}>
              ALL
            </button>
            {STATUS_OPTIONS.map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`pill-btn${statusFilter === st ? ' pill-btn--active' : ''}`}>
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value as ComplaintPriority | '')}
              className="select">
              <option value="">All Priorities</option>
              <option value="URGENT">URGENT</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value as UserRole | '')}
              className="select">
              <option value="">All Roles</option>
              <option value="USER">USER</option>
              <option value="STORE_MANAGER">STORE_MANAGER</option>
              <option value="DELIVERY_PARTNER">DELIVERY_PARTNER</option>
            </select>
          </div>
        </div>

        {isLoading && complaints.length > 0 && (
          <SyncProgressBar label="Refreshing complaint tickets..." />
        )}

        {isLoading && complaints.length === 0 ? (
          <CardsSkeleton count={4} message="Loading complaint tickets..." />
        ) : complaints.length === 0 ? (
          <div className="empty-state">No complaint tickets match your filters.</div>
        ) : (
          <div className="ticket-grid">
            {complaints.map(ticket => (
              <article key={ticket.id} className="ticket-card">
                <div className="ticket-card__head">
                  <div className="badge-stack">
                    <strong>{ticket.ticketNumber}</strong>
                    <StatusBadge value={ticket.priority} />
                    <StatusBadge value={ticket.status} />
                  </div>
                  <span className="muted small">{formatDateTime(ticket.createdAt)}</span>
                </div>

                <h4>{ticket.subject}</h4>
                <p className="muted small">
                  {ticket.userName} ({ticket.userRole}) • {ticket.userEmail}
                  {ticket.relatedOrderId ? ` • Order: ${ticket.relatedOrderId}` : ''}
                </p>
                <p className="ticket-card__desc">{ticket.description}</p>

                <div className="form-row-2">
                  <label className="field">
                    <span>Admin Resolution Note</span>
                    <input
                      type="text"
                      value={notesById[ticket.id] ?? ticket.adminNote ?? ''}
                      onChange={e =>
                        setNotesById(prev => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="Add response sent to user..."
                      className="input"
                    />
                  </label>
                  <label className="field">
                    <span>Goodwill Wallet Credit (₹)</span>
                    <input
                      type="number"
                      min={0}
                      value={creditById[ticket.id] ?? ''}
                      onChange={e =>
                        setCreditById(prev => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional e.g. 50"
                      className="input"
                    />
                  </label>
                </div>

                <div className="action-row">
                  {STATUS_OPTIONS.map(st => (
                    <button
                      key={st}
                      type="button"
                      disabled={busyId === ticket.id}
                      onClick={() => handleUpdateTicket(ticket, st)}
                      className={`btn btn--sm ${
                        ticket.status === st ? 'btn--primary' : 'btn--outline'
                      }`}>
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
