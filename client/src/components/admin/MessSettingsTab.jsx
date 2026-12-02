import React, { useState } from 'react';
import { useMessConfig, useUpdateMess, useUpdateMealConfig } from '../../hooks/useAdmin.js';
import { AlertCircleIcon, CheckIcon } from '../common/Icons.jsx';

export function MessSettingsTab() {
  const { data, isLoading, error } = useMessConfig();
  const updateMessMutation = useUpdateMess();
  const updateMealConfigMutation = useUpdateMealConfig();

  const [isEditingMess, setIsEditingMess] = useState(false);
  const [messName, setMessName] = useState('');
  const [messLocation, setMessLocation] = useState('');
  const [messCapacity, setMessCapacity] = useState(500);

  const [editingMealId, setEditingMealId] = useState(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [slotDuration, setSlotDuration] = useState(20);
  const [slotCapacity, setSlotCapacity] = useState(50);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="rounded-xl bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] border border-mess-border space-y-4">
          <div className="h-5 w-44 rounded bg-mess-raised" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="h-12 rounded-lg bg-mess-raised/70" />
            <div className="h-12 rounded-lg bg-mess-raised/70" />
            <div className="h-12 rounded-lg bg-mess-raised/70" />
          </div>
        </div>
        <div className="rounded-xl bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] border border-mess-border space-y-3">
          <div className="h-5 w-56 rounded bg-mess-raised" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-mess-bg/60 border border-mess-border" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="py-8 text-center text-sm text-mess-negative">
        Failed to load mess settings.
      </div>
    );
  }

  const { mess, mealConfigs } = data;

  const handleStartEditMess = () => {
    setMessName(mess.name);
    setMessLocation(mess.location || '');
    setMessCapacity(mess.totalCapacity);
    setIsEditingMess(true);
  };

  const handleSaveMess = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      await updateMessMutation.mutateAsync({
        name: messName,
        location: messLocation || null,
        totalCapacity: Number(messCapacity),
      });
      setIsEditingMess(false);
      setFeedbackMsg({ type: 'success', text: 'Mess details updated successfully.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update mess';
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  const handleStartEditMeal = (cfg) => {
    setEditingMealId(cfg.id);
    setStartTime(cfg.startTime);
    setEndTime(cfg.endTime);
    setSlotDuration(cfg.slotDurationMinutes);
    setSlotCapacity(cfg.defaultSlotCapacity);
  };

  const handleSaveMealConfig = async (e, id) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      await updateMealConfigMutation.mutateAsync({
        id,
        payload: {
          startTime,
          endTime,
          slotDurationMinutes: Number(slotDuration),
          defaultSlotCapacity: Number(slotCapacity),
        },
      });
      setEditingMealId(null);
      setFeedbackMsg({ type: 'success', text: 'Meal configuration updated.' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update meal config';
      setFeedbackMsg({ type: 'error', text: msg });
    }
  };

  return (
    <div className="space-y-6">
      {feedbackMsg && (
        <div
          className={`flex items-start gap-2 rounded-lg p-3.5 text-sm border animate-fadeIn ${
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

      {/* Mess Details Card */}
      <div className="rounded-xl bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] border border-mess-border">
        <div className="flex items-center justify-between pb-4 border-b border-mess-border">
          <div>
            <h2 className="text-lg font-medium text-mess-ink">Dining Hall Details</h2>
            <p className="text-sm text-mess-inkMuted">Physical facility information</p>
          </div>
          {!isEditingMess && (
            <button
              onClick={handleStartEditMess}
              className="h-9 rounded-lg bg-mess-accent px-3.5 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
            >
              Edit Details
            </button>
          )}
        </div>

        {isEditingMess ? (
          <form onSubmit={handleSaveMess} className="mt-4 space-y-4">
            <div>
              <label htmlFor="mess-name" className="block text-xs font-medium text-mess-inkSecondary">
                Mess Name
              </label>
              <input
                id="mess-name"
                type="text"
                value={messName}
                onChange={(e) => setMessName(e.target.value)}
                required
                className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
              />
            </div>
            <div>
              <label
                htmlFor="mess-location"
                className="block text-xs font-medium text-mess-inkSecondary"
              >
                Location
              </label>
              <input
                id="mess-location"
                type="text"
                value={messLocation}
                onChange={(e) => setMessLocation(e.target.value)}
                className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
              />
            </div>
            <div>
              <label
                htmlFor="mess-capacity"
                className="block text-xs font-medium text-mess-inkSecondary"
              >
                Total Capacity
              </label>
              <input
                id="mess-capacity"
                type="number"
                min="1"
                value={messCapacity}
                onChange={(e) => setMessCapacity(Number(e.target.value))}
                required
                className="mt-1 block w-full h-10 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={updateMessMutation.isPending}
                className="h-9 rounded-lg bg-mess-accent px-4 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsEditingMess(false)}
                className="h-9 rounded-lg border border-mess-border bg-mess-surface px-4 text-sm font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <span className="block text-xs font-medium text-mess-inkMuted">Name</span>
              <span className="mt-0.5 block text-base font-medium text-mess-ink">{mess.name}</span>
            </div>
            <div>
              <span className="block text-xs font-medium text-mess-inkMuted">Location</span>
              <span className="mt-0.5 block text-base font-medium text-mess-ink">
                {mess.location || 'Not set'}
              </span>
            </div>
            <div>
              <span className="block text-xs font-medium text-mess-inkMuted">Total Capacity</span>
              <span className="mt-0.5 block text-base font-medium font-mono tabular-nums text-mess-ink">
                {mess.totalCapacity} seats
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Meal Configurations List */}
      <div className="rounded-xl bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] border border-mess-border">
        <h2 className="text-lg font-medium text-mess-ink">Meal Timings & Slot Configuration</h2>
        <p className="text-sm text-mess-inkMuted mb-6">
          Configure meal window, slot interval, and capacity per slot
        </p>

        <div className="space-y-3">
          {mealConfigs.map((cfg) => {
            const isEditing = editingMealId === cfg.id;

            return (
              <div
                key={cfg.id}
                className="rounded-xl border border-mess-border bg-mess-bg/40 p-4 transition-colors duration-150"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-mess-raised border border-mess-border px-2.5 py-1 text-xs font-medium text-mess-ink">
                      {cfg.mealType}
                    </span>
                    <span className="text-sm font-mono font-medium tabular-nums text-mess-inkSecondary">
                      {cfg.startTime} – {cfg.endTime}
                    </span>
                  </div>
                  {!isEditing && (
                    <button
                      onClick={() => handleStartEditMeal(cfg)}
                      className="text-sm font-medium text-mess-accentText hover:text-mess-accentInk transition-colors"
                    >
                      Configure
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form
                    onSubmit={(e) => handleSaveMealConfig(e, cfg.id)}
                    className="mt-4 space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div>
                        <label
                          htmlFor={`start-time-${cfg.id}`}
                          className="block text-xs font-medium text-mess-inkSecondary"
                        >
                          Start Time (HH:mm)
                        </label>
                        <input
                          id={`start-time-${cfg.id}`}
                          type="text"
                          pattern="^([01]\d|2[0-3]):[0-5]\d$"
                          placeholder="07:30"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          required
                          className="mt-1 block w-full h-9 rounded-lg border border-mess-border bg-mess-surface px-2.5 text-sm font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`end-time-${cfg.id}`}
                          className="block text-xs font-medium text-mess-inkSecondary"
                        >
                          End Time (HH:mm)
                        </label>
                        <input
                          id={`end-time-${cfg.id}`}
                          type="text"
                          pattern="^([01]\d|2[0-3]):[0-5]\d$"
                          placeholder="09:30"
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          required
                          className="mt-1 block w-full h-9 rounded-lg border border-mess-border bg-mess-surface px-2.5 text-sm font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`slot-duration-${cfg.id}`}
                          className="block text-xs font-medium text-mess-inkSecondary"
                        >
                          Slot Duration (min)
                        </label>
                        <input
                          id={`slot-duration-${cfg.id}`}
                          type="number"
                          min="5"
                          max="120"
                          value={slotDuration}
                          onChange={(e) => setSlotDuration(Number(e.target.value))}
                          required
                          className="mt-1 block w-full h-9 rounded-lg border border-mess-border bg-mess-surface px-2.5 text-sm font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`slot-capacity-${cfg.id}`}
                          className="block text-xs font-medium text-mess-inkSecondary"
                        >
                          Slot Capacity
                        </label>
                        <input
                          id={`slot-capacity-${cfg.id}`}
                          type="number"
                          min="1"
                          value={slotCapacity}
                          onChange={(e) => setSlotCapacity(Number(e.target.value))}
                          required
                          className="mt-1 block w-full h-9 rounded-lg border border-mess-border bg-mess-surface px-2.5 text-sm font-mono tabular-nums text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={updateMealConfigMutation.isPending}
                        className="h-8 rounded-lg bg-mess-accent px-3.5 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mess-accent/40 transition-colors duration-150 disabled:opacity-50"
                      >
                        Save Config
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMealId(null)}
                        className="h-8 rounded-lg border border-mess-border bg-mess-surface px-3.5 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised transition-colors duration-150"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-4 text-xs text-mess-inkMuted sm:grid-cols-4">
                    <div>
                      <span>Slot Duration:</span>{' '}
                      <span className="font-mono font-medium tabular-nums text-mess-ink">
                        {cfg.slotDurationMinutes} mins
                      </span>
                    </div>
                    <div>
                      <span>Slot Capacity:</span>{' '}
                      <span className="font-mono font-medium tabular-nums text-mess-ink">
                        {cfg.defaultSlotCapacity} students
                      </span>
                    </div>
                    <div>
                      <span>Booking Cutoff:</span>{' '}
                      <span className="font-mono font-medium tabular-nums text-mess-ink">
                        {cfg.bookingCutoffMinutes} mins
                      </span>
                    </div>
                    <div>
                      <span>Avg Serving Time:</span>{' '}
                      <span className="font-mono font-medium tabular-nums text-mess-ink">
                        {cfg.averageServingTimeSeconds} secs
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
