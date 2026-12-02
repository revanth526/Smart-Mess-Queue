import { useOperationalMetrics } from '../../hooks/useFeedback.js';

export function OperationalOverviewBar({ messId }) {
  const { data: metrics, isLoading, error } = useOperationalMetrics(messId);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-xl bg-mess-surface border border-mess-border p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]"
          >
            <div className="h-3 w-24 rounded bg-mess-raised" />
            <div className="mt-3 h-6 w-16 rounded bg-mess-raised" />
            <div className="mt-2 h-3 w-20 rounded bg-mess-raised/70" />
          </div>
        ))}
      </div>
    );
  }

  if (error || !metrics) {
    return null; // Gracefully fall back if metrics endpoint is unavailable
  }

  const inServiceCount = metrics.servingCount + metrics.totalWaitingCount;

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-xs font-medium text-mess-inkMuted">
          Today&apos;s live operations overview
        </h2>
        <span className="inline-flex items-center gap-1.5 text-xs text-mess-inkMuted">
          <span className="h-1.5 w-1.5 rounded-full bg-mess-positive" aria-hidden="true" />
          Live metrics
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {/* Total Bookings */}
        <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35">
          <p className="text-xs font-medium text-mess-inkMuted">Today&apos;s Bookings</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-medium font-mono tabular-nums text-mess-ink">
              {metrics.totalBookings}
            </span>
            <span className="text-xs text-mess-inkMuted">reservations</span>
          </div>
          <div className="mt-1 text-xs text-mess-inkSecondary font-mono tabular-nums">
            {metrics.walkInCount} walk-in tokens
          </div>
        </div>

        {/* Live In-Service / Queue */}
        <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35">
          <p className="text-xs font-medium text-mess-inkMuted">In service / waiting</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-medium font-mono tabular-nums text-mess-accentText">
              {inServiceCount}
            </span>
            <span className="text-xs text-mess-inkMuted">students</span>
          </div>
          <div className="mt-1 text-xs text-mess-inkSecondary font-mono tabular-nums">
            {metrics.servingCount} serving, {metrics.totalWaitingCount} waiting
          </div>
        </div>

        {/* Meals Served */}
        <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35">
          <p className="text-xs font-medium text-mess-inkMuted">Meals completed</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-medium font-mono tabular-nums text-mess-positiveText">
              {metrics.servedCount}
            </span>
            <span className="text-xs text-mess-inkMuted">served</span>
          </div>
          <div className="mt-1 text-xs text-mess-inkSecondary font-mono tabular-nums">
            {metrics.checkedInCount} checked-in
          </div>
        </div>

        {/* Food Waste Percentage */}
        <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35">
          <p className="text-xs font-medium text-mess-inkMuted">Food prepared / waste</p>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span
              className={`text-2xl font-medium font-mono tabular-nums ${
                metrics.wastePercentage > 15
                  ? 'text-mess-negative'
                  : metrics.wastePercentage > 10
                    ? 'text-mess-warning'
                    : 'text-mess-ink'
              }`}
            >
              {metrics.wastePercentage}%
            </span>
            <span className="text-xs text-mess-inkMuted">waste rate</span>
          </div>
          <div className="mt-1 text-xs text-mess-inkSecondary font-mono tabular-nums">
            {metrics.foodWastedKg} kg / {metrics.foodPreparedKg} kg
          </div>
        </div>

        {/* Feedback Rating */}
        <div className="rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35">
          <p className="text-xs font-medium text-mess-inkMuted">Student satisfaction</p>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="text-2xl font-medium font-mono tabular-nums text-mess-accentText">
              {metrics.averageFeedbackRating > 0 ? metrics.averageFeedbackRating.toFixed(1) : '—'}
            </span>
            <span className="text-xs text-mess-inkMuted">/ 5.0</span>
          </div>
          <div className="mt-1 text-xs text-mess-inkSecondary font-mono tabular-nums">
            {metrics.feedbackCount ?? 0} {metrics.feedbackCount === 1 ? 'review' : 'reviews'}
          </div>
        </div>
      </div>
    </div>
  );
}
