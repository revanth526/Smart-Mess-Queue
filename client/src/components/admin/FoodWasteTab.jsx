import React, { useState } from 'react';
import {
  useFoodLogs,
  useFoodWasteAnalytics,
  useCreateFoodLog,
  useUpdateFoodLog,
} from '../../hooks/useFoodLog.js';
import { useMessConfig } from '../../hooks/useAdmin.js';
import { MealType } from '@shared/types';
import { FoodWasteCharts } from './charts/FoodWasteCharts.jsx';
import { AlertCircleIcon, CheckIcon } from '../common/Icons.jsx';

export function FoodWasteTab() {
  const todayStr = new Date().toISOString().slice(0, 10);

  // Filter state for historical logs & analytics
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterMealType, setFilterMealType] = useState('');

  // Form state
  const [editingLogId, setEditingLogId] = useState(null);
  const [formDate, setFormDate] = useState(todayStr);
  const [formMealType, setFormMealType] = useState(MealType.LUNCH);
  const [preparedKg, setPreparedKg] = useState('');
  const [servedKg, setServedKg] = useState('');
  const [wastedKg, setWastedKg] = useState('');
  const [notes, setNotes] = useState('');

  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Queries
  const { data: messConfig } = useMessConfig();
  const messId = messConfig?.mess.id || '';

  const { data: foodLogs, isLoading: loadingLogs } = useFoodLogs({
    messId: messId || undefined,
    startDate: filterStartDate || undefined,
    endDate: filterEndDate || undefined,
    mealType: filterMealType || undefined,
  });

  const {
    data: analytics,
    isLoading: loadingAnalytics,
    error: analyticsError,
  } = useFoodWasteAnalytics({
    messId: messId || undefined,
    startDate: filterStartDate || undefined,
    endDate: filterEndDate || undefined,
    mealType: filterMealType || undefined,
  });

  // Mutations
  const createLogMutation = useCreateFoodLog();
  const updateLogMutation = useUpdateFoodLog();

  // Derived Preview calculations (for interactive user guidance)
  const numPrep = typeof preparedKg === 'number' ? preparedKg : 0;
  const numServ = typeof servedKg === 'number' ? servedKg : 0;
  const numWast = typeof wastedKg === 'number' ? wastedKg : 0;
  const previewRemaining = Number((numPrep - numServ - numWast).toFixed(2));
  const previewWastePct = numPrep > 0 ? Number(((numWast / numPrep) * 100).toFixed(2)) : 0;
  const hasInvariantError =
    numPrep < 0 || numServ < 0 || numWast < 0 || numServ + numWast > numPrep;

  const handleEditClick = (log) => {
    setEditingLogId(log.id);
    setFormDate(log.date);
    setFormMealType(log.mealType);
    setPreparedKg(log.preparedKg);
    setServedKg(log.servedKg);
    setWastedKg(log.wastedKg);
    setNotes(log.notes || '');
    setFeedbackMsg(null);
  };

  const handleCancelEdit = () => {
    setEditingLogId(null);
    setFormDate(todayStr);
    setFormMealType(MealType.LUNCH);
    setPreparedKg('');
    setServedKg('');
    setWastedKg('');
    setNotes('');
    setFeedbackMsg(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);

    if (preparedKg === '' || servedKg === '' || wastedKg === '') {
      setFeedbackMsg({ type: 'error', text: 'Please fill in all quantity fields.' });
      return;
    }

    if (numPrep < 0 || numServ < 0 || numWast < 0) {
      setFeedbackMsg({ type: 'error', text: 'Quantities must be non-negative.' });
      return;
    }

    if (numServ + numWast > numPrep) {
      setFeedbackMsg({
        type: 'error',
        text: 'Validation error: Served + Wasted cannot exceed Prepared amount.',
      });
      return;
    }

    try {
      if (editingLogId) {
        await updateLogMutation.mutateAsync({
          id: editingLogId,
          payload: {
            preparedKg: numPrep,
            servedKg: numServ,
            wastedKg: numWast,
            notes: notes.trim() || null,
          },
        });
        setFeedbackMsg({ type: 'success', text: 'Food log record updated successfully!' });
        handleCancelEdit();
      } else {
        if (!messId) {
          setFeedbackMsg({ type: 'error', text: 'Mess information not loaded. Please wait.' });
          return;
        }

        await createLogMutation.mutateAsync({
          messId,
          date: formDate,
          mealType: formMealType,
          preparedKg: numPrep,
          servedKg: numServ,
          wastedKg: numWast,
          notes: notes.trim() || null,
        });

        setFeedbackMsg({ type: 'success', text: 'Food record logged successfully!' });
        setPreparedKg('');
        setServedKg('');
        setWastedKg('');
        setNotes('');
      }
    } catch (err) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error?.message ||
        err?.message ||
        'Failed to save food log record.';
      setFeedbackMsg({ type: 'error', text: errorMsg });
    }
  };

  return (
    <div className="space-y-8">
      {/* ── SECTION 1: Summary Analytics Cards ── */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-lg font-medium text-mess-ink">Food Waste & Production Analytics</h2>
            <p className="text-sm text-mess-inkMuted">
              Deterministic metrics derived from physical meal service preparation and waste logs.
            </p>
          </div>
        </div>

        {loadingAnalytics ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 animate-pulse">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-24 rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]"
              >
                <div className="h-3 w-20 rounded bg-mess-raised" />
                <div className="mt-3 h-6 w-16 rounded bg-mess-raised" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Prepared Food</span>
              <p
                data-testid="stat-prepared"
                className="mt-1.5 text-2xl font-medium font-mono tabular-nums text-mess-ink"
              >
                {analytics?.summary.totalPreparedKg ?? 0}{' '}
                <span className="text-xs font-normal text-mess-inkMuted">kg</span>
              </p>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Served Food</span>
              <p
                data-testid="stat-served"
                className="mt-1.5 text-2xl font-medium font-mono tabular-nums text-mess-positiveText"
              >
                {analytics?.summary.totalServedKg ?? 0}{' '}
                <span className="text-xs font-normal text-mess-inkMuted">kg</span>
              </p>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Wasted Food</span>
              <p
                data-testid="stat-wasted"
                className="mt-1.5 text-2xl font-medium font-mono tabular-nums text-mess-negative"
              >
                {analytics?.summary.totalWastedKg ?? 0}{' '}
                <span className="text-xs font-normal text-mess-inkMuted">kg</span>
              </p>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Remaining Food</span>
              <p
                data-testid="stat-remaining"
                className="mt-1.5 text-2xl font-medium font-mono tabular-nums text-mess-warning"
              >
                {analytics?.summary.totalRemainingKg ?? 0}{' '}
                <span className="text-xs font-normal text-mess-inkMuted">kg</span>
              </p>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Waste Rate</span>
              <p
                data-testid="stat-waste-pct"
                className="mt-1.5 text-2xl font-medium font-mono tabular-nums text-mess-accentText"
              >
                {analytics?.summary.wastePercentage ?? 0}%
              </p>
            </div>

            <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <span className="text-xs font-medium text-mess-inkMuted">Meal Records</span>
              <p
                data-testid="stat-records"
                className="mt-1.5 text-2xl font-medium font-mono tabular-nums text-mess-ink"
              >
                {analytics?.summary.recordCount ?? 0}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── SECTION 2: Food Waste Breakdown (By Meal Type) ── */}
      {analytics && analytics.byMeal.length > 0 && (
        <div className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
          <h3 className="text-xs font-medium text-mess-inkMuted mb-3">
            Waste Breakdown by Meal Session
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analytics.byMeal.map((m) => (
              <div
                key={m.mealType}
                className="rounded-lg border border-mess-border bg-mess-bg/60 p-4 space-y-1.5 text-sm"
              >
                <div className="flex justify-between items-center font-medium text-mess-ink">
                  <span>{m.mealType}</span>
                  <span className="rounded-md bg-mess-raised border border-mess-border px-2 py-0.5 text-xs font-mono tabular-nums text-mess-accentText">
                    {m.wastePercentage}% Waste
                  </span>
                </div>
                <div className="text-xs text-mess-inkSecondary space-y-1 pt-1 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="font-sans text-mess-inkMuted">Prepared:</span>
                    <span className="font-medium text-mess-ink">{m.totalPreparedKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-mess-inkMuted">Served:</span>
                    <span className="font-medium text-mess-positiveText">{m.totalServedKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-mess-inkMuted">Wasted:</span>
                    <span className="font-medium text-mess-negative">{m.totalWastedKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-mess-inkMuted">Remaining:</span>
                    <span className="font-medium text-mess-warning">{m.totalRemainingKg} kg</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION: Visual Food Waste Analytics Charts ── */}
      <FoodWasteCharts
        analytics={analytics}
        isLoading={loadingAnalytics}
        error={analyticsError}
      />

      {/* ── SECTION 3: Log / Update Food Waste Form ── */}
      <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-medium text-mess-ink">
              {editingLogId ? 'Update Food Service Log' : 'Log Food Preparation & Waste'}
            </h3>
            <p className="text-xs text-mess-inkMuted">
              Record verified kilograms for the meal service. Authoritative calculations are
              enforced server-side.
            </p>
          </div>
          {editingLogId && (
            <button
              onClick={handleCancelEdit}
              className="text-xs text-mess-inkSecondary hover:text-mess-ink underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        {feedbackMsg && (
          <div
            className={`mb-4 flex items-start gap-2 rounded-lg p-3 text-sm border animate-fadeIn ${
              feedbackMsg.type === 'success'
                ? 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30'
                : 'bg-red-50 text-mess-negative border-red-200'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <CheckIcon size={16} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircleIcon size={16} className="mt-0.5 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            <div>
              <label
                htmlFor="service-date-input"
                className="block text-xs font-medium text-mess-inkSecondary mb-1"
              >
                Service Date
              </label>
              <input
                id="service-date-input"
                aria-label="Service Date"
                type="date"
                disabled={Boolean(editingLogId)}
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 disabled:bg-mess-raised disabled:text-mess-inkMuted"
                required
              />
            </div>

            <div>
              <label
                htmlFor="meal-session-select"
                className="block text-xs font-medium text-mess-inkSecondary mb-1"
              >
                Meal Session
              </label>
              <select
                id="meal-session-select"
                aria-label="Meal Session"
                disabled={Boolean(editingLogId)}
                value={formMealType}
                onChange={(e) => setFormMealType(e.target.value)}
                className="w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 disabled:bg-mess-raised disabled:text-mess-inkMuted"
              >
                <option value={MealType.BREAKFAST}>BREAKFAST</option>
                <option value={MealType.LUNCH}>LUNCH</option>
                <option value={MealType.DINNER}>DINNER</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="prepared-kg-input"
                className="block text-xs font-medium text-mess-inkSecondary mb-1"
              >
                Prepared (kg)
              </label>
              <input
                id="prepared-kg-input"
                aria-label="Prepared Amount"
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 100"
                value={preparedKg}
                onChange={(e) => setPreparedKg(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                required
              />
            </div>

            <div>
              <label
                htmlFor="served-kg-input"
                className="block text-xs font-medium text-mess-inkSecondary mb-1"
              >
                Served (kg)
              </label>
              <input
                id="served-kg-input"
                aria-label="Served Amount"
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 80"
                value={servedKg}
                onChange={(e) => setServedKg(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                required
              />
            </div>

            <div>
              <label
                htmlFor="wasted-kg-input"
                className="block text-xs font-medium text-mess-inkSecondary mb-1"
              >
                Wasted (kg)
              </label>
              <input
                id="wasted-kg-input"
                aria-label="Wasted Amount"
                type="number"
                step="0.1"
                min="0"
                placeholder="e.g. 10"
                value={wastedKg}
                onChange={(e) => setWastedKg(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                required
              />
            </div>
          </div>

          {/* Interactive Live Calculation Preview Banner */}
          {(preparedKg !== '' || servedKg !== '' || wastedKg !== '') && (
            <div
              className={`rounded-lg p-3 text-xs flex flex-wrap items-center justify-between gap-3 border ${
                hasInvariantError
                  ? 'bg-red-50 text-mess-negative border-red-200'
                  : 'bg-mess-raised/70 text-mess-ink border-mess-border'
              }`}
            >
              <div className="flex items-center gap-4 font-mono tabular-nums">
                <span>
                  <strong className="font-sans font-medium">Preview Remaining:</strong>{' '}
                  {previewRemaining} kg
                </span>
                <span>
                  <strong className="font-sans font-medium">Preview Waste Rate:</strong>{' '}
                  {previewWastePct}%
                </span>
              </div>
              {hasInvariantError && (
                <span className="font-medium text-mess-negative">
                  Invalid: Served ({numServ}kg) + Wasted ({numWast}kg) exceeds Prepared ({numPrep}
                  kg)
                </span>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="waste-notes-input"
              className="block text-xs font-medium text-mess-inkSecondary mb-1"
            >
              Operational Notes (Optional)
            </label>
            <input
              id="waste-notes-input"
              type="text"
              maxLength={500}
              placeholder="e.g. Higher turnout due to campus festival, extra rice prepared."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            {editingLogId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="h-9 rounded-lg border border-mess-border bg-mess-surface px-4 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={
                createLogMutation.isPending || updateLogMutation.isPending || hasInvariantError
              }
              className="h-9 rounded-lg bg-mess-accent px-4 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
            >
              {editingLogId
                ? updateLogMutation.isPending
                  ? 'Updating...'
                  : 'Save Changes'
                : createLogMutation.isPending
                  ? 'Recording...'
                  : 'Log Food Record'}
            </button>
          </div>
        </form>
      </div>

      {/* ── SECTION 4: Historical Logs Table & Filters ── */}
      <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-medium text-mess-ink">Historical Food Logs</h3>
            <p className="text-xs text-mess-inkMuted">
              Verified records with immutable meal/session associations.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              aria-label="Filter Start Date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
              className="h-8 rounded-lg border border-mess-border bg-mess-bg/70 px-2.5 text-xs font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
            />
            <span className="text-xs text-mess-inkMuted">to</span>
            <input
              type="date"
              aria-label="Filter End Date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
              className="h-8 rounded-lg border border-mess-border bg-mess-bg/70 px-2.5 text-xs font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
            />
            <select
              aria-label="Filter Meal Session"
              value={filterMealType}
              onChange={(e) => setFilterMealType(e.target.value)}
              className="h-8 rounded-lg border border-mess-border bg-mess-bg/70 px-2.5 text-xs text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
            >
              <option value="">All Meals</option>
              <option value={MealType.BREAKFAST}>Breakfast</option>
              <option value={MealType.LUNCH}>Lunch</option>
              <option value={MealType.DINNER}>Dinner</option>
            </select>
            {(filterStartDate || filterEndDate || filterMealType) && (
              <button
                onClick={() => {
                  setFilterStartDate('');
                  setFilterEndDate('');
                  setFilterMealType('');
                }}
                className="text-xs text-mess-accentText hover:text-mess-accentInk font-medium ml-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {loadingLogs ? (
          <div className="rounded-lg border border-mess-border divide-y divide-mess-border animate-pulse">
            <div className="h-9 bg-mess-raised/70" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3 gap-4">
                <div className="h-4 w-24 rounded bg-mess-raised" />
                <div className="h-4 w-20 rounded bg-mess-raised/70" />
                <div className="h-4 w-16 rounded bg-mess-raised/70" />
                <div className="h-4 w-16 rounded bg-mess-raised/70" />
                <div className="h-4 w-32 rounded bg-mess-raised/70" />
              </div>
            ))}
          </div>
        ) : !foodLogs || foodLogs.length === 0 ? (
          <div className="p-8 text-center text-sm text-mess-inkMuted bg-mess-bg/50 rounded-xl border border-dashed border-mess-border">
            No food service logs found for the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-mess-border">
            <table className="min-w-full divide-y divide-mess-border text-left text-xs">
              <thead className="bg-mess-raised/70 text-mess-inkSecondary font-medium">
                <tr>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-3 py-2.5">Meal</th>
                  <th className="px-3 py-2.5 text-right">Prepared</th>
                  <th className="px-3 py-2.5 text-right">Served</th>
                  <th className="px-3 py-2.5 text-right">Wasted</th>
                  <th className="px-3 py-2.5 text-right">Remaining</th>
                  <th className="px-3 py-2.5 text-right">Waste %</th>
                  <th className="px-3 py-2.5">Service Context</th>
                  <th className="px-3 py-2.5">Notes</th>
                  <th className="px-3 py-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mess-border bg-mess-surface text-mess-inkSecondary">
                {foodLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-mess-raised/35 transition-colors duration-150"
                  >
                    <td className="px-3 py-3 font-mono tabular-nums font-medium text-mess-ink whitespace-nowrap">
                      {log.date}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="rounded-md bg-mess-raised border border-mess-border px-2 py-0.5 font-medium text-mess-ink">
                        {log.mealType}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums font-medium text-mess-ink">
                      {log.preparedKg} kg
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-mess-positiveText font-medium">
                      {log.servedKg} kg
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-mess-negative font-medium">
                      {log.wastedKg} kg
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-mess-warning font-medium">
                      {log.remainingKg} kg
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums font-medium text-mess-accentText">
                      {log.wastePercentage}%
                    </td>
                    <td className="px-3 py-3 text-xs text-mess-inkMuted">
                      {log.context ? (
                        <span className="font-mono tabular-nums">
                          {log.context.servedCount} served ({log.context.walkInCount} walk-ins,{' '}
                          {log.context.totalBookings} booked)
                        </span>
                      ) : (
                        <span>—</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-mess-inkMuted max-w-xs truncate">
                      {log.notes || '—'}
                    </td>
                    <td className="px-3 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleEditClick(log)}
                        className="rounded-md border border-mess-border bg-mess-surface px-2.5 py-1 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
