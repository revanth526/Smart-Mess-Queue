import { useState } from 'react';
import { MealType } from '@shared/types';
import { useAdminFeedback, useFeedbackAnalytics } from '../../hooks/useFeedback.js';
import { StarIcon } from '../common/Icons.jsx';

export function AdminFeedbackTab() {
  const [selectedMealType, setSelectedMealType] = useState('ALL');
  const [selectedRating, setSelectedRating] = useState('ALL');

  const filterParams = {
    mealType: selectedMealType !== 'ALL' ? selectedMealType : undefined,
    rating: selectedRating !== 'ALL' ? Number(selectedRating) : undefined,
  };

  const {
    data: feedbackList,
    isLoading: loadingList,
    error: listError,
  } = useAdminFeedback(filterParams);

  const {
    data: analytics,
    isLoading: loadingAnalytics,
    error: analyticsError,
  } = useFeedbackAnalytics(
    selectedMealType !== 'ALL' ? { mealType: selectedMealType } : undefined,
  );

  return (
    <div className="space-y-6">
      {/* Analytics Summary Header */}
      {loadingAnalytics ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 animate-pulse">
          <div className="h-44 rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
            <div className="h-3 w-28 rounded bg-mess-raised" />
            <div className="mt-4 h-8 w-20 rounded bg-mess-raised" />
            <div className="mt-3 h-4 w-28 rounded bg-mess-raised/70" />
            <div className="mt-5 h-3 w-40 rounded bg-mess-raised/70" />
          </div>
          <div className="lg:col-span-2 h-44 rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] space-y-3">
            <div className="h-3 w-32 rounded bg-mess-raised" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-3 w-full rounded bg-mess-raised/70" />
            ))}
          </div>
        </div>
      ) : analyticsError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-mess-negative">
          Failed to load feedback analytics.
        </div>
      ) : analytics ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Average Rating Card */}
          <div className="flex flex-col justify-between rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
            <div>
              <span className="text-xs font-medium text-mess-inkMuted">Average Meal Rating</span>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-3xl font-medium font-mono tabular-nums text-mess-ink">
                  {analytics.averageRating > 0 ? analytics.averageRating.toFixed(1) : '0.0'}
                </span>
                <span className="text-sm font-mono text-mess-inkMuted">/ 5.0</span>
              </div>
              <div className="mt-2.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon
                    key={star}
                    size={16}
                    filled={star <= Math.round(analytics.averageRating)}
                    className={
                      star <= Math.round(analytics.averageRating)
                        ? 'text-mess-accent'
                        : 'text-mess-inkMuted/30'
                    }
                  />
                ))}
              </div>
            </div>
            <p className="mt-4 text-xs text-mess-inkSecondary font-mono tabular-nums">
              Based on {analytics.totalCount} verified student reviews
            </p>
          </div>

          {/* Star Distribution Breakdown */}
          <div className="lg:col-span-2 rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
            <span className="text-xs font-medium text-mess-inkMuted mb-4 block">
              Rating Distribution
            </span>
            <div className="space-y-2.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = analytics.distribution[star] || 0;
                const percentage =
                  analytics.totalCount > 0 ? Math.round((count / analytics.totalCount) * 100) : 0;

                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-14 font-medium text-mess-inkSecondary font-mono tabular-nums">
                      {star} Stars
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-mess-raised overflow-hidden">
                      <div
                        className="h-full rounded-full bg-mess-accent transition-[width] duration-300 ease-unslop"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-10 text-right font-mono tabular-nums text-mess-inkSecondary">
                      {percentage}%
                    </span>
                    <span className="w-8 text-right font-mono tabular-nums text-mess-inkMuted">
                      ({count})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Meal Breakdown Summary Cards */}
      {analytics && analytics.byMeal.length > 0 && (
        <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
          <h3 className="text-xs font-medium text-mess-inkMuted mb-3">
            Satisfaction by Meal Session
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {analytics.byMeal.map((meal) => (
              <div
                key={meal.mealType}
                className="rounded-lg bg-mess-bg/70 p-3.5 border border-mess-border"
              >
                <span className="text-xs font-medium text-mess-inkSecondary">
                  {meal.mealType}
                </span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span className="text-lg font-medium font-mono tabular-nums text-mess-ink">
                    {meal.averageRating > 0 ? meal.averageRating.toFixed(1) : '—'}
                  </span>
                  <StarIcon size={14} filled className="text-mess-accent" />
                </div>
                <p className="mt-0.5 text-xs font-mono tabular-nums text-mess-inkMuted">
                  {meal.feedbackCount} reviews
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters and List Table */}
      <div className="rounded-xl border border-mess-border bg-mess-surface shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
        <div className="border-b border-mess-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-base font-medium text-mess-ink">Student Reviews & Feedback</h3>
            <p className="text-xs text-mess-inkMuted">
              Real-time student feedback for completed meals
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Meal Type Filter */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="admin-filter-meal"
                className="text-xs font-medium text-mess-inkSecondary"
              >
                Meal:
              </label>
              <select
                id="admin-filter-meal"
                value={selectedMealType}
                onChange={(e) => setSelectedMealType(e.target.value)}
                className="h-8 rounded-lg border border-mess-border bg-mess-bg/70 px-2.5 text-xs text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
              >
                <option value="ALL">All Meals</option>
                <option value={MealType.BREAKFAST}>Breakfast</option>
                <option value={MealType.LUNCH}>Lunch</option>
                <option value={MealType.DINNER}>Dinner</option>
              </select>
            </div>

            {/* Rating Filter */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="admin-filter-stars"
                className="text-xs font-medium text-mess-inkSecondary"
              >
                Rating:
              </label>
              <select
                id="admin-filter-stars"
                value={selectedRating}
                onChange={(e) => setSelectedRating(e.target.value)}
                className="h-8 rounded-lg border border-mess-border bg-mess-bg/70 px-2.5 text-xs text-mess-ink focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15"
              >
                <option value="ALL">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>
        </div>

        {/* Feedback List Content */}
        {loadingList ? (
          <div className="p-12 text-center text-sm text-mess-inkMuted">
            Loading student reviews...
          </div>
        ) : listError ? (
          <div className="p-12 text-center text-sm text-mess-negative">
            Failed to load student feedback.
          </div>
        ) : !feedbackList || feedbackList.length === 0 ? (
          <div className="p-12 text-center text-sm text-mess-inkMuted">
            No feedback found for the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-mess-border bg-mess-raised/70 text-mess-inkSecondary">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Meal Session</th>
                  <th className="px-4 py-3 font-medium">Rating</th>
                  <th className="px-4 py-3 font-medium">Comment</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mess-border">
                {feedbackList.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-mess-raised/35 transition-colors duration-150"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-mess-ink">
                        {item.student?.name || 'Student'}
                      </div>
                      <div className="text-[11px] font-mono text-mess-inkMuted">
                        {item.student?.rollNo
                          ? `Roll: ${item.student.rollNo}`
                          : item.student?.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-md bg-mess-raised border border-mess-border px-2 py-0.5 text-[11px] font-medium text-mess-ink">
                        {item.menu?.mealType || 'Meal'}
                      </span>
                      <div className="mt-0.5 text-[11px] font-mono text-mess-inkMuted">
                        {item.menu?.date || '—'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1 font-mono font-medium tabular-nums text-mess-ink">
                        <span>{item.rating}</span>
                        <StarIcon size={13} filled className="text-mess-accent" />
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {item.comment ? (
                        <p className="text-mess-inkSecondary break-words">{item.comment}</p>
                      ) : (
                        <span className="text-mess-inkMuted">No comment provided</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-mess-inkMuted font-mono tabular-nums whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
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
