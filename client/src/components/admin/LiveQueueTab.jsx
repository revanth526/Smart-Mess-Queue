import { useState } from 'react';
import { useAvailableMenus } from '../../hooks/useBookings.js';
import {
  useLiveQueue,
  useCreateWalkIn,
  useStartServing,
  useCompleteServing,
  useMarkNoShow,
} from '../../hooks/useQueue.js';
import { AlertCircleIcon, CheckIcon } from '../common/Icons.jsx';

const extractErrorMessage = (err, fallback) => {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error?.message ||
    (err instanceof Error ? err.message : fallback)
  );
};

export function LiveQueueTab() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [activeMenuId, setActiveMenuId] = useState('');
  const [walkInLabel, setWalkInLabel] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Fetch menus for the selected date
  const { data: menus } = useAvailableMenus({
    date: selectedDate,
  });

  // Auto-select first menu if none selected
  const effectiveMenuId = activeMenuId || (menus && menus.length > 0 ? menus[0].id : '');

  const { data: queueData, isLoading: loadingQueue } = useLiveQueue(effectiveMenuId);

  const createWalkInMutation = useCreateWalkIn();
  const startServingMutation = useStartServing();
  const completeServingMutation = useCompleteServing();
  const markNoShowMutation = useMarkNoShow();

  const handleWalkIn = async (e) => {
    e.preventDefault();
    if (!effectiveMenuId) return;
    setFeedback(null);
    try {
      await createWalkInMutation.mutateAsync({
        menuId: effectiveMenuId,
        studentIdentifier: walkInLabel.trim() || undefined,
      });
      setWalkInLabel('');
      setFeedback({ type: 'success', message: 'Walk-in added to queue!' });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to add walk-in');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleStartServing = async (id) => {
    setFeedback(null);
    try {
      await startServingMutation.mutateAsync(id);
      setFeedback({ type: 'success', message: 'Now serving entry' });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to start serving');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleCompleteServing = async (id) => {
    setFeedback(null);
    try {
      await completeServingMutation.mutateAsync(id);
      setFeedback({ type: 'success', message: 'Meal marked as served!' });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to complete serving');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleMarkNoShow = async (id) => {
    if (!window.confirm('Mark this entry as No-Show?')) return;
    setFeedback(null);
    try {
      await markNoShowMutation.mutateAsync(id);
      setFeedback({ type: 'success', message: 'Entry marked as no-show' });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to mark no-show');
      setFeedback({ type: 'error', message: msg });
    }
  };

  return (
    <div className="space-y-6">
      {/* Session Selector & Walk-in Bar */}
      <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-medium text-mess-ink">Live Mess Queue Counter</h2>
            <p className="text-sm text-mess-inkMuted">
              Manage real-time dining queue and serving flow
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label
                htmlFor="queue-date-input"
                className="block text-xs font-medium text-mess-inkSecondary"
              >
                Date
              </label>
              <input
                id="queue-date-input"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setActiveMenuId('');
                }}
                className="mt-1 h-9 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
              />
            </div>

            <div>
              <label
                htmlFor="queue-meal-select"
                className="block text-xs font-medium text-mess-inkSecondary"
              >
                Meal Session
              </label>
              <select
                id="queue-meal-select"
                value={effectiveMenuId}
                onChange={(e) => setActiveMenuId(e.target.value)}
                className="mt-1 h-9 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
              >
                {menus && menus.length > 0 ? (
                  menus.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.mealType} ({m.date.slice(0, 10)})
                    </option>
                  ))
                ) : (
                  <option value="">No active menu found</option>
                )}
              </select>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-lg p-3 text-sm border animate-fadeIn ${
              feedback.type === 'success'
                ? 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30'
                : 'bg-red-50 text-mess-negative border-red-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckIcon size={16} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>

      {!effectiveMenuId ? (
        <div className="rounded-xl border border-dashed border-mess-border bg-mess-surface p-12 text-center text-sm text-mess-inkMuted">
          No meal menu selected. Please create or select a menu to view the live queue.
        </div>
      ) : loadingQueue ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]"
              >
                <div className="h-3 w-24 rounded bg-mess-raised" />
                <div className="mt-3 h-7 w-12 rounded bg-mess-raised" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="h-56 rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] space-y-3"
              >
                <div className="h-5 w-36 rounded bg-mess-raised" />
                <div className="h-16 rounded-xl bg-mess-bg/70 border border-mess-border" />
                <div className="h-16 rounded-xl bg-mess-bg/70 border border-mess-border" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Currently serving</span>
              <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-accentText">
                {queueData?.currentlyServing?.length || 0}
              </div>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">In waiting line</span>
              <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-ink">
                {queueData?.totalWaitingCount || 0}
              </div>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Checked in</span>
              <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-ink">
                {queueData?.checkedIn?.length || 0}
              </div>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Meals served</span>
              <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-positiveText">
                {queueData?.servedCount || 0}
              </div>
            </div>
          </div>

          {/* Walk-in Entry Action Bar */}
          <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
            <form onSubmit={handleWalkIn} className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-mess-ink">Add Walk-in:</span>
              <input
                type="text"
                value={walkInLabel}
                onChange={(e) => setWalkInLabel(e.target.value)}
                placeholder="Identifier (e.g. Roll No or Guest #)"
                className="flex-1 min-w-[200px] h-9 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
              />
              <button
                type="submit"
                disabled={createWalkInMutation.isPending}
                className="h-9 rounded-lg bg-mess-accent px-4 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
              >
                {createWalkInMutation.isPending ? 'Adding...' : '+ Insert into Queue'}
              </button>
            </form>
          </div>

          {/* Serving & Waiting Columns */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Currently Serving Section */}
            <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <div className="flex items-center justify-between border-b border-mess-border pb-3">
                <h3 className="text-base font-medium text-mess-ink">Serving Counter</h3>
                <span className="inline-flex items-center rounded-md bg-mess-accentSoft border border-mess-accent/30 px-2.5 py-0.5 text-xs font-mono tabular-nums text-mess-accentText">
                  {queueData?.currentlyServing?.length || 0} Active
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {queueData?.currentlyServing && queueData.currentlyServing.length > 0 ? (
                  queueData.currentlyServing.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-mess-accent/40 bg-mess-accentSoft/60 p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-medium font-mono tabular-nums text-mess-accentText">
                            #{entry.sequenceNumber}
                          </span>
                          <span className="rounded-md bg-mess-surface border border-mess-border px-2 py-0.5 text-xs font-mono text-mess-inkSecondary">
                            {entry.entryType}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-medium text-mess-ink">
                          {entry.studentIdentifier ||
                            entry.student?.name ||
                            entry.student?.rollNo ||
                            'Student'}
                        </p>
                        <p className="text-xs text-mess-inkMuted font-mono tabular-nums">
                          Serving started:{' '}
                          {entry.servingStartedAt
                            ? new Date(entry.servingStartedAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                              })
                            : 'Just now'}
                        </p>
                      </div>

                      <button
                        onClick={() => handleCompleteServing(entry.id)}
                        disabled={completeServingMutation.isPending}
                        className="h-9 rounded-lg bg-mess-positiveText px-4 text-xs font-medium text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-positive/40 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-unslop disabled:opacity-50 shrink-0"
                      >
                        ✓ Complete Serving
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-mess-border p-8 text-center text-sm text-mess-inkMuted">
                    Counter is idle. Call next student from the waiting line.
                  </div>
                )}
              </div>
            </div>

            {/* Waiting Line Section */}
            <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <div className="flex items-center justify-between border-b border-mess-border pb-3">
                <h3 className="text-base font-medium text-mess-ink">Waiting Line</h3>
                <span className="inline-flex items-center rounded-md bg-mess-raised border border-mess-border px-2.5 py-0.5 text-xs font-mono tabular-nums text-mess-inkSecondary">
                  {queueData?.waiting?.length || 0} in queue
                </span>
              </div>

              <div className="mt-4 space-y-2.5 max-h-[500px] overflow-y-auto">
                {queueData?.waiting && queueData.waiting.length > 0 ? (
                  queueData.waiting.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-mess-border bg-mess-bg/40 p-3 hover:bg-mess-raised/40 transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-8 w-10 shrink-0 items-center justify-center rounded-md bg-mess-raised border border-mess-border text-xs font-mono font-medium tabular-nums text-mess-ink">
                          #{entry.sequenceNumber}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-mess-ink truncate">
                              {entry.studentIdentifier ||
                                entry.student?.name ||
                                entry.student?.rollNo ||
                                'Student'}
                            </span>
                            <span className="text-[11px] rounded bg-mess-surface border border-mess-border px-1.5 py-0.5 text-mess-inkMuted font-mono shrink-0">
                              {entry.entryType}
                            </span>
                          </div>
                          <p className="text-xs text-mess-inkMuted font-mono tabular-nums">
                            Position in queue: {idx + 1}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleStartServing(entry.id)}
                          disabled={startServingMutation.isPending}
                          className="h-8 rounded-lg bg-mess-accent px-3 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
                        >
                          Start Serving
                        </button>
                        <button
                          onClick={() => handleMarkNoShow(entry.id)}
                          disabled={markNoShowMutation.isPending}
                          className="h-8 rounded-lg border border-mess-border bg-mess-surface px-2.5 text-xs font-medium text-mess-inkSecondary hover:bg-red-50 hover:text-mess-negative hover:border-red-200 transition-colors duration-150"
                        >
                          No-Show
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl border border-dashed border-mess-border p-8 text-center text-sm text-mess-inkMuted">
                    No students currently waiting in line.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
