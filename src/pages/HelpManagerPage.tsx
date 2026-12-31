import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FeedbackBanner } from '../components/common/FeedbackBanner';
import {
  CardsSkeleton,
  InlineLoader,
  SyncProgressBar,
} from '../components/common/Loader';
import { StatusBadge } from '../components/common/StatusBadge';
import { AdminLayout } from '../components/layout/AdminLayout';
import { useAuth } from '../contexts/AuthContext';
import { HelpService } from '../services/helpService';
import type { ChatbotEffortInfo, HelpGuide, HelpItemType, UserRole } from '../types';

export const HelpManagerPage: React.FC = () => {
  const { token } = useAuth();
  const [guides, setGuides] = useState<HelpGuide[]>([]);
  const [roadmap, setRoadmap] = useState<ChatbotEffortInfo | null>(null);
  const [targetRole, setTargetRole] = useState<UserRole>('USER');
  const [type, setType] = useState<HelpItemType>('SHORTCUT');
  const [category, setCategory] = useState('Orders');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [shortcutLabel, setShortcutLabel] = useState('');
  const [shortcutAction, setShortcutAction] = useState('CustomerOrders');
  const [stepsText, setStepsText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; message: string } | null>(null);

  const loadGuides = useCallback(async () => {
    if (!token) {
      return;
    }
    setIsLoading(true);
    try {
      const [all, helpRes] = await Promise.all([
        HelpService.getAllGuides(token),
        HelpService.getChatbotRoadmap(token),
      ]);
      setGuides(all);
      setRoadmap(helpRes.chatbotRoadmap);
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to load help guides.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadGuides();
  }, [loadGuides]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      await HelpService.addHelpShortcut(token, {
        targetRole,
        type,
        category,
        title,
        summary,
        steps: stepsText
          .split('\n')
          .map(s => s.trim())
          .filter(Boolean),
        shortcutLabel: type === 'SHORTCUT' ? shortcutLabel || title : undefined,
        shortcutAction: type === 'SHORTCUT' ? shortcutAction : undefined,
        active: true,
      });
      setTitle('');
      setSummary('');
      setShortcutLabel('');
      setStepsText('');
      setFeedback({
        tone: 'success',
        message: 'Help shortcut instruction published to mobile app.',
      });
      await loadGuides();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Could not save shortcut.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (guide: HelpGuide) => {
    if (!token) {
      return;
    }
    try {
      await HelpService.updateHelpGuide(token, guide.id, { active: !guide.active });
      await loadGuides();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Update failed.',
      });
    }
  };

  const handleDelete = async (guide: HelpGuide) => {
    if (!token || !window.confirm(`Delete "${guide.title}"?`)) {
      return;
    }
    try {
      await HelpService.deleteHelpGuide(token, guide.id);
      await loadGuides();
    } catch (err) {
      setFeedback({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Delete failed.',
      });
    }
  };

  return (
    <AdminLayout
      title="Help & Shortcut Instructions"
      subtitle="Configure role-specific help guides & mobile shortcut chips pushed via /api/help/shortcuts"
      onRefresh={loadGuides}
      isRefreshing={isLoading}>
      {feedback && (
        <FeedbackBanner
          tone={feedback.tone}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid-2">
        <form onSubmit={handleCreate} className="panel stack-form">
          <h3>Add Help Shortcut Instruction</h3>
          <div className="form-row-2">
            <label className="field">
              <span>Target Role</span>
              <select
                value={targetRole}
                onChange={e => setTargetRole(e.target.value as UserRole)}
                className="select">
                <option value="USER">Customer (USER)</option>
                <option value="STORE_MANAGER">Store Manager</option>
                <option value="DELIVERY_PARTNER">Delivery Partner</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
            <label className="field">
              <span>Type</span>
              <select
                value={type}
                onChange={e => setType(e.target.value as HelpItemType)}
                className="select">
                <option value="SHORTCUT">SHORTCUT</option>
                <option value="INSTRUCTION">INSTRUCTION</option>
              </select>
            </label>
          </div>

          <div className="form-row-2">
            <label className="field">
              <span>Title</span>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Track Delivery PIN"
                className="input"
                required
              />
            </label>
            <label className="field">
              <span>Category</span>
              <input
                type="text"
                value={category}
                onChange={e => setCategory(e.target.value)}
                placeholder="Orders"
                className="input"
              />
            </label>
          </div>

          {type === 'SHORTCUT' && (
            <div className="form-row-2">
              <label className="field">
                <span>Mobile Shortcut Label</span>
                <input
                  type="text"
                  value={shortcutLabel}
                  onChange={e => setShortcutLabel(e.target.value)}
                  placeholder="My Orders"
                  className="input"
                />
              </label>
              <label className="field">
                <span>Target Screen Route</span>
                <input
                  type="text"
                  value={shortcutAction}
                  onChange={e => setShortcutAction(e.target.value)}
                  placeholder="CustomerOrders | ManageProducts | TrackDelivery"
                  className="input"
                />
              </label>
            </div>
          )}

          <label className="field">
            <span>Summary</span>
            <input
              type="text"
              value={summary}
              onChange={e => setSummary(e.target.value)}
              placeholder="One-sentence guidance shown to users"
              className="input"
              required
            />
          </label>

          <label className="field">
            <span>Ordered Steps (one per line)</span>
            <textarea
              value={stepsText}
              onChange={e => setStepsText(e.target.value)}
              placeholder={'Open My Orders\nVerify 4-digit PIN'}
              rows={3}
              className="input"
            />
          </label>

          <button type="submit" disabled={isSaving} className="btn btn--primary">
            <Plus size={16} />
            <span>{isSaving ? 'Publishing...' : 'Add Help Shortcut Instruction'}</span>
          </button>
        </form>

        <div className="panel">
          <h3>AI Chatbot Support Roadmap (Deferred)</h3>
          <p className="muted">
            Per product scope, a live conversational bot is deferred in favor of fast role shortcuts &amp; structured complaint tickets.
          </p>
          {isLoading && !roadmap ? (
            <InlineLoader label="Loading chatbot roadmap..." />
          ) : roadmap ? (
            <div className="roadmap-box">
              <div className="roadmap-meta">
                <StatusBadge value="PLANNED" tone="accent" />
                <strong>Total Effort: {roadmap.estimatedTotalEffort}</strong>
              </div>
              <ul className="roadmap-list">
                {roadmap.phases.map(p => (
                  <li key={p.phase}>
                    <strong>{p.phase}</strong> ({p.estimate})
                    <div className="muted small">{p.scope}</div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <div className="panel">
        <h3>Published Role Guides &amp; Shortcuts ({guides.length})</h3>
        {isLoading && guides.length > 0 && (
          <SyncProgressBar label="Refreshing published role guides..." />
        )}
        {isLoading && guides.length === 0 ? (
          <CardsSkeleton count={3} message="Loading help guides and shortcuts..." />
        ) : guides.length === 0 ? (
          <div className="empty-state">No help guides or shortcuts published yet.</div>
        ) : (
        <div className="ticket-grid">
          {guides.map(guide => (
            <div key={guide.id} className="ticket-card">
              <div className="ticket-card__head">
                <div className="badge-stack">
                  <StatusBadge value={guide.targetRole} />
                  <StatusBadge value={guide.type} tone={guide.type === 'SHORTCUT' ? 'accent' : 'info'} />
                  <StatusBadge value={guide.active ? 'OPEN_STORE' : 'CLOSED'} />
                </div>
                <div className="action-row">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(guide)}
                    className="btn btn--outline btn--sm">
                    {guide.active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(guide)}
                    className="btn-icon btn-icon--danger">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h4>{guide.title}</h4>
              <p className="muted small">
                {guide.category}
                {guide.shortcutAction ? ` • Route: ${guide.shortcutAction}` : ''}
              </p>
              <p className="ticket-card__desc">{guide.summary}</p>
            </div>
          ))}
        </div>
        )}
      </div>
    </AdminLayout>
  );
};
