import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import {
  useAvailableMenus,
  useMyBookings,
  useCreateBooking,
  useCancelBooking,
} from '../hooks/useBookings.js';
import { useCheckIn, useMyQueue, useMarkWaiting, useLiveQueue } from '../hooks/useQueue.js';
import { BookingStatus, MealType, QueueStatus } from '@shared/types';
import { FeedbackModal } from '../components/feedback/FeedbackModal.jsx';
import { AppShell } from '../components/common/AppShell.jsx';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  ListOrderedIcon,
  StarIcon,
  TicketIcon,
  UtensilsIcon,
} from '../components/common/Icons.jsx';

function formatMealBadge(mealType) {
  if (mealType === MealType.BREAKFAST) {
    return 'bg-mess-accentSoft text-mess-accentText border-mess-accent/30';
  }
  if (mealType === MealType.LUNCH) {
    return 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30';
  }
  return 'bg-mess-raised text-mess-inkSecondary border-mess-border';
}

export default function StudentBookingPage() {
  const { user, logout } = useAuth();
  const todayStr = new Date().toISOString().slice(0, 10);

  const [activeTab, setActiveTab] = useState('browse');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [feedbackModalBooking, setFeedbackModalBooking] = useState(null);

  const {
    data: menus,
    isLoading: loadingMenus,
    error: menuError,
  } = useAvailableMenus({
    date: selectedDate,
  });

  const { data: myBookings, isLoading: loadingBookings } = useMyBookings();
  const createBookingMutation = useCreateBooking();
  const cancelBookingMutation = useCancelBooking();

  // Queue state and mutations.
  const { data: myQueueData } = useMyQueue();
  const checkInMutation = useCheckIn();
  const markWaitingMutation = useMarkWaiting();

  // Active menu for live queue board — only compute after data is available
  const liveMenuId = myQueueData?.entry?.menuId || (menus && menus.length > 0 ? menus[0].id : undefined);

  // Only fetch the live queue board when the student is on the live-queue tab
  const { data: liveQueueBoard } = useLiveQueue(
    activeTab === 'live-queue' ? liveMenuId : undefined,
  );

  // Determine which menus the student already booked actively
  const activeStatuses = [
    BookingStatus.BOOKED,
    BookingStatus.CHECKED_IN,
    BookingStatus.WAITING,
    BookingStatus.SERVING,
    BookingStatus.SERVED,
    'COMPLETED',
  ];
  const activeBookedMenuIds = new Set(
    myBookings?.filter((b) => activeStatuses.includes(b.status)).map((b) => b.menuId),
  );

  const bookedCount =
    myBookings?.filter((b) => b.status === BookingStatus.BOOKED).length || 0;

  const navItems = [
    {
      id: 'browse',
      label: 'Book Meals',
      icon: UtensilsIcon,
    },
    {
      id: 'my-bookings',
      label: 'My Bookings',
      icon: CalendarIcon,
      badge: bookedCount > 0 ? bookedCount : undefined,
    },
    {
      id: 'live-queue',
      label: 'Live Queue',
      icon: TicketIcon,
      badge: myQueueData?.hasActiveEntry
        ? `#${myQueueData.entry?.sequenceNumber}`
        : undefined,
    },
  ];

  const handleBookSlot = async (menuId, slotId) => {
    setFeedback(null);
    try {
      await createBookingMutation.mutateAsync({ menuId, slotId });
      setSelectedSlotId(null);
      setSelectedMenuId(null);
      setFeedback({ type: 'success', message: 'Meal slot booked successfully' });
      setActiveTab('my-bookings');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to book slot');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleCheckIn = async (bookingId) => {
    setFeedback(null);
    try {
      await checkInMutation.mutateAsync(bookingId);
      setFeedback({ type: 'success', message: 'Checked in. You are now in the dining queue' });
      setActiveTab('live-queue');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to check in');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleJoinWaitingLine = async (entryId) => {
    setFeedback(null);
    try {
      await markWaitingMutation.mutateAsync(entryId);
      setFeedback({ type: 'success', message: 'You have entered the waiting line' });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to join line');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setFeedback(null);
    try {
      await cancelBookingMutation.mutateAsync(bookingId);
      setFeedback({ type: 'success', message: 'Booking cancelled' });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to cancel booking');
      setFeedback({ type: 'error', message: msg });
    }
  };

  const unratedCheckedIn = myBookings?.find(
    (b) =>
      [
        BookingStatus.CHECKED_IN,
        BookingStatus.WAITING,
        BookingStatus.SERVING,
        BookingStatus.SERVED,
        'COMPLETED',
      ].includes(b.status) && !b.feedback,
  );

  return (
    <AppShell
      portalTitle="Smart Mess Portal"
      portalSubtitle="Student Dining & Meal Booking"
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={setActiveTab}
      user={user}
      onLogout={logout}
      headerRight={
        <div className="flex items-center gap-3">
          {user?.rollNo && (
            <span className="hidden sm:inline-block text-xs font-mono text-mess-inkMuted">
              Roll No: {user.rollNo}
            </span>
          )}
          {myQueueData?.hasActiveEntry && myQueueData.entry && (
            <button
              type="button"
              onClick={() => setActiveTab('live-queue')}
              className="inline-flex items-center gap-2 h-8 px-3 rounded-lg bg-mess-accentSoft border border-mess-accent/30 text-xs font-medium text-mess-accentText hover:bg-mess-accent hover:text-mess-accentInk transition-colors duration-150 ease-unslop"
            >
              <span className="font-mono tabular-nums">
                Ticket #{myQueueData.entry.sequenceNumber}
              </span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6 animate-enter-calm">
        {/* Student Quick Status & Alerts */}
        {(myQueueData?.hasActiveEntry && myQueueData.entry) || unratedCheckedIn ? (
          <div className="space-y-3">
            {/* Active Queue Alert */}
            {myQueueData?.hasActiveEntry && myQueueData.entry && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 px-3 items-center justify-center rounded-lg bg-mess-accent text-sm font-mono font-medium tabular-nums text-mess-accentInk shrink-0">
                    #{myQueueData.entry.sequenceNumber}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-mess-ink">
                      You are in the dining queue
                    </h3>
                    <p className="text-xs text-mess-inkSecondary mt-0.5">
                      Status: <span className="font-medium text-mess-ink">{myQueueData.entry.status}</span>
                      {' · '}
                      Estimated wait:{' '}
                      <span className="font-mono tabular-nums">
                        {myQueueData.estimatedWaitMinutes ?? 0} mins
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('live-queue')}
                  className="inline-flex items-center gap-1.5 h-9 rounded-lg bg-mess-ink px-4 text-xs font-medium text-white hover:bg-mess-ink/90 transition-colors duration-150 ease-unslop self-start sm:self-auto"
                >
                  <span>Track Live Queue</span>
                  <ArrowRightIcon size={14} />
                </button>
              </div>
            )}

            {/* Pending Feedback Prompt */}
            {unratedCheckedIn && (
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-mess-border bg-mess-surface p-4 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-mess-accentSoft text-mess-accentText border border-mess-accent/30 shrink-0">
                    <StarIcon size={18} filled />
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-mess-ink">Rate your recent meal</h3>
                    <p className="text-xs text-mess-inkSecondary mt-0.5">
                      Share your rating for {unratedCheckedIn.menu?.mealType || 'your meal'} to help
                      the kitchen team improve quality.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedbackModalBooking(unratedCheckedIn)}
                  className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-mess-border bg-mess-raised px-4 text-xs font-medium text-mess-ink hover:bg-mess-accent hover:text-mess-accentInk hover:border-mess-accent transition-colors duration-150 ease-unslop self-start sm:self-auto"
                >
                  <StarIcon size={14} filled className="text-mess-accent" />
                  <span>Rate Meal Now</span>
                </button>
              </div>
            )}
          </div>
        ) : null}

        {/* Action Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl p-4 text-sm border animate-fadeIn ${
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

        {/* Tab 1: Browse & Book */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* Header & Date Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl bg-mess-surface p-4 border border-mess-border shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <div>
                <h2 className="text-base font-medium text-mess-ink">Daily meal schedule</h2>
                <p className="text-xs text-mess-inkMuted mt-0.5">
                  Choose a service window to reserve your seat in advance
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="service-date-select"
                  className="text-xs font-medium text-mess-inkSecondary whitespace-nowrap"
                >
                  Select Date:
                </label>
                <input
                  id="service-date-select"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="h-9 rounded-lg border border-mess-border bg-mess-bg/70 px-3 text-sm font-mono tabular-nums text-mess-ink focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150"
                />
              </div>
            </div>

            {loadingMenus ? (
              <div className="space-y-6 animate-pulse">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-mess-border bg-mess-surface p-5 sm:p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-mess-border pb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-6 w-24 rounded-md bg-mess-raised" />
                        <div className="h-5 w-44 rounded bg-mess-raised" />
                      </div>
                      <div className="h-4 w-24 rounded bg-mess-raised/70" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <div className="h-7 w-28 rounded-md bg-mess-raised/70" />
                      <div className="h-7 w-32 rounded-md bg-mess-raised/70" />
                      <div className="h-7 w-24 rounded-md bg-mess-raised/70" />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 pt-2">
                      {[...Array(4)].map((__, j) => (
                        <div
                          key={j}
                          className="h-16 rounded-lg bg-mess-bg/70 border border-mess-border"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : menuError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-mess-negative">
                Failed to load menus. Please try again.
              </div>
            ) : menus && menus.length > 0 ? (
              <div className="space-y-6">
                {menus.map((menu) => {
                  const hasActiveBooking = activeBookedMenuIds.has(menu.id);

                  return (
                    <section
                      key={menu.id}
                      className="rounded-xl border border-mess-border bg-mess-surface p-5 sm:p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-mess-border pb-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-md border px-2.5 py-1 text-xs font-medium ${formatMealBadge(
                              menu.mealType,
                            )}`}
                          >
                            {menu.mealType}
                          </span>
                          <h2 className="text-base font-medium text-mess-ink">
                            {new Date(menu.date).toLocaleDateString(undefined, {
                              weekday: 'long',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </h2>
                        </div>
                        {hasActiveBooking && (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-mess-positiveSoft px-2.5 py-1 text-xs font-medium text-mess-positiveText border border-mess-positive/30">
                            <CheckIcon size={14} />
                            <span>You have an active booking for this meal</span>
                          </span>
                        )}
                      </div>

                      {/* Dishes in this meal */}
                      <div className="mt-4">
                        <h3 className="text-xs font-medium text-mess-inkMuted mb-2">
                          Menu dishes
                        </h3>
                        {menu.dishes && menu.dishes.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {menu.dishes.map((dish) => (
                              <span
                                key={dish.id}
                                className="inline-flex items-center rounded-md bg-mess-raised/75 border border-mess-border px-2.5 py-1 text-xs font-medium text-mess-ink"
                              >
                                {dish.dishName}
                                {dish.dishCategory && (
                                  <span className="ml-1.5 text-mess-inkMuted font-normal">
                                    · {dish.dishCategory}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-mess-inkMuted">Dishes not listed yet.</p>
                        )}
                      </div>

                      {/* Time Slots Selection */}
                      <div className="mt-6 border-t border-mess-border pt-4">
                        <h3 className="text-xs font-medium text-mess-inkMuted mb-3">
                          Select a dining time slot
                        </h3>
                        {menu.slots && menu.slots.length > 0 ? (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {menu.slots.map((slot) => {
                              const remaining = Math.max(0, slot.capacity - slot.currentBookings);
                              const isFull = remaining === 0;
                              const now = new Date();
                              const slotDate = new Date(slot.startTime);
                              const rawDiff = slotDate.getTime() - now.getTime();
                              const effectiveDiff =
                                rawDiff > 4 * 3600 * 1000 && rawDiff < 8 * 3600 * 1000
                                  ? rawDiff - 5.5 * 3600 * 1000
                                  : rawDiff;
                              const isPast = effectiveDiff <= 0;
                              const isSelected =
                                selectedSlotId === slot.id && selectedMenuId === menu.id;

                              const startTimeFormatted = new Date(
                                slot.startTime,
                              ).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                              });
                              const endTimeFormatted = new Date(slot.endTime).toLocaleTimeString(
                                [],
                                {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: false,
                                },
                              );

                              return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  disabled={isFull || isPast || hasActiveBooking}
                                  onClick={() => {
                                    setSelectedSlotId(slot.id);
                                    setSelectedMenuId(menu.id);
                                  }}
                                  className={`rounded-lg border p-3 text-left transition-colors duration-150 ease-unslop ${
                                    isSelected
                                      ? 'border-mess-accent bg-mess-accentSoft ring-2 ring-mess-accent/30'
                                      : isFull || isPast || hasActiveBooking
                                        ? 'border-mess-border bg-mess-raised/40 opacity-55 cursor-not-allowed'
                                        : 'border-mess-border bg-mess-bg/50 hover:bg-mess-surface hover:border-mess-inkMuted/40'
                                  }`}
                                >
                                  <div className="font-mono font-medium text-mess-ink text-sm tabular-nums">
                                    {startTimeFormatted} – {endTimeFormatted}
                                  </div>
                                  <div className="mt-1.5 flex items-center justify-between text-xs">
                                    <span
                                      className={`font-medium tabular-nums ${
                                        isFull
                                          ? 'text-mess-negative'
                                          : remaining <= 5
                                            ? 'text-mess-warning'
                                            : 'text-mess-positiveText'
                                      }`}
                                    >
                                      {isFull ? 'Full' : `${remaining} seats left`}
                                    </span>
                                    <span className="font-mono text-mess-inkMuted tabular-nums">
                                      /{slot.capacity}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-mess-inkMuted">
                            No slots available for this meal.
                          </p>
                        )}
                      </div>

                      {/* Confirm Booking Action */}
                      {selectedMenuId === menu.id && selectedSlotId && (
                        <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg bg-mess-accentSoft p-4 border border-mess-accent/25 animate-fadeIn">
                          <div>
                            <span className="text-sm font-medium text-mess-ink">
                              Slot Selected
                            </span>
                            <p className="text-xs text-mess-inkSecondary mt-0.5">
                              Confirm to reserve your seat for this dining window.
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleBookSlot(menu.id, selectedSlotId)}
                              disabled={createBookingMutation.isPending}
                              className="h-9 rounded-lg bg-mess-accent px-4 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
                            >
                              Confirm Booking
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSlotId(null);
                                setSelectedMenuId(null);
                              }}
                              className="h-9 rounded-lg border border-mess-border bg-mess-surface px-3 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150 ease-unslop"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-mess-border p-12 text-center text-sm text-mess-inkMuted bg-mess-surface">
                No meal services scheduled for {selectedDate}.
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Bookings */}
        {activeTab === 'my-bookings' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-mess-ink">My Meal Bookings</h2>
              {myBookings && myBookings.length > 0 && (
                <span className="text-xs font-mono tabular-nums text-mess-inkMuted">
                  {myBookings.length} total
                </span>
              )}
            </div>

            {loadingBookings ? (
              <div className="space-y-3 animate-pulse">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-5 w-20 rounded-md bg-mess-raised" />
                        <div className="h-5 w-16 rounded-md bg-mess-raised/70" />
                      </div>
                      <div className="h-4 w-48 rounded bg-mess-raised" />
                      <div className="h-3 w-36 rounded bg-mess-raised/70" />
                    </div>
                    <div className="h-9 w-28 rounded-lg bg-mess-raised" />
                  </div>
                ))}
              </div>
            ) : myBookings && myBookings.length > 0 ? (
              <div className="space-y-3">
                {myBookings.map((b) => {
                  const isBooked = b.status === BookingStatus.BOOKED;

                  const slotStartFormatted = b.slot
                    ? new Date(b.slot.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })
                    : '—';
                  const slotEndFormatted = b.slot
                    ? new Date(b.slot.endTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })
                    : '—';

                  return (
                    <div
                      key={b.id}
                      className="rounded-xl border border-mess-border bg-mess-surface p-5 shadow-[0_1px_2px_rgba(29,41,57,0.05)] transition-colors duration-150 hover:border-mess-inkMuted/35 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-medium ${formatMealBadge(
                              b.menu?.mealType,
                            )}`}
                          >
                            {b.menu?.mealType}
                          </span>
                          <span className="font-medium text-mess-ink text-sm">
                            {b.menu?.date
                              ? new Date(b.menu.date).toLocaleDateString(undefined, {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })
                              : '—'}
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-mono border ${
                              isBooked
                                ? 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30'
                                : 'bg-mess-raised text-mess-inkSecondary border-mess-border'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>

                        <div className="text-xs text-mess-inkSecondary flex items-center gap-1.5">
                          <ClockIcon size={14} className="text-mess-inkMuted" />
                          <span>Time slot:</span>
                          <span className="font-mono font-medium text-mess-ink tabular-nums">
                            {slotStartFormatted} – {slotEndFormatted}
                          </span>
                        </div>

                        {b.menu?.dishes && b.menu.dishes.length > 0 && (
                          <div className="text-xs text-mess-inkMuted pt-0.5">
                            Dishes:{' '}
                            <span className="text-mess-inkSecondary">
                              {b.menu.dishes.map((d) => d.dishName).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>

                      {isBooked && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCheckIn(b.id)}
                            disabled={checkInMutation.isPending}
                            className="h-9 rounded-lg bg-mess-accent px-3.5 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
                          >
                            {checkInMutation.isPending ? 'Checking in...' : 'Check In'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b.id)}
                            disabled={cancelBookingMutation.isPending}
                            className="h-9 rounded-lg border border-red-200 bg-mess-surface px-3.5 text-xs font-medium text-mess-negative hover:bg-red-50 transition-colors duration-150 ease-unslop disabled:opacity-50"
                          >
                            Cancel Booking
                          </button>
                        </div>
                      )}

                      {[
                        BookingStatus.CHECKED_IN,
                        BookingStatus.WAITING,
                        BookingStatus.SERVING,
                        BookingStatus.SERVED,
                        'COMPLETED',
                      ].includes(b.status) && (
                        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                          {b.feedback ? (
                            <div className="flex items-center gap-2.5">
                              <div className="text-left sm:text-right">
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-mess-raised border border-mess-border px-2.5 py-1 text-xs font-medium text-mess-ink">
                                  <StarIcon size={13} filled className="text-mess-accent" />
                                  <span>Rated</span>
                                  <span className="font-mono tabular-nums">
                                    ({b.feedback.rating}/5)
                                  </span>
                                </span>
                                {b.feedback.comment && (
                                  <p className="text-xs text-mess-inkMuted max-w-xs truncate mt-1">
                                    "{b.feedback.comment}"
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => setFeedbackModalBooking(b)}
                                className="h-8 rounded-lg border border-mess-border bg-mess-surface px-2.5 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150"
                                aria-label="Edit Rating"
                              >
                                Edit Rating
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setFeedbackModalBooking(b)}
                              className="inline-flex items-center gap-1.5 h-9 rounded-lg border border-mess-border bg-mess-raised px-3.5 text-xs font-medium text-mess-ink hover:bg-mess-accent hover:text-mess-accentInk hover:border-mess-accent transition-colors duration-150 ease-unslop"
                            >
                              <StarIcon size={14} filled className="text-mess-accent" />
                              <span>Rate Meal</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-mess-border p-12 text-center text-sm text-mess-inkMuted bg-mess-surface">
                You have no meal bookings yet. Switch to Book Meals to reserve a time slot.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Live Queue */}
        {activeTab === 'live-queue' && (
          <div className="space-y-6">
            {/* Student's Personal Ticket — Primary Moment */}
            {myQueueData?.hasActiveEntry && myQueueData.entry ? (
              <div className="overflow-hidden rounded-2xl border border-mess-border bg-mess-surface shadow-[0_1px_2px_rgba(29,41,57,0.05),0_8px_24px_rgba(31,27,22,0.06)]">
                {/* Ticket Header */}
                <div className="px-6 py-5 border-b border-mess-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium text-mess-inkMuted">
                      Live dining ticket
                    </span>
                    <h3 className="text-2xl font-medium font-mono tabular-nums text-mess-ink mt-0.5">
                      Queue Ticket #{myQueueData.entry.sequenceNumber}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-2 self-start sm:self-auto rounded-md px-3 py-1.5 text-xs font-medium border ${
                      myQueueData.entry.status === QueueStatus.SERVING
                        ? 'bg-mess-positiveSoft text-mess-positiveText border-mess-positive/30'
                        : myQueueData.entry.status === QueueStatus.WAITING
                          ? 'bg-mess-accentSoft text-mess-accentText border-mess-accent/30'
                          : 'bg-mess-raised text-mess-inkSecondary border-mess-border'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        myQueueData.entry.status === QueueStatus.SERVING
                          ? 'bg-mess-positive'
                          : myQueueData.entry.status === QueueStatus.WAITING
                            ? 'bg-mess-accent'
                            : 'bg-mess-inkMuted'
                      }`}
                      aria-hidden="true"
                    />
                    {myQueueData.entry.status === QueueStatus.SERVING
                      ? 'NOW SERVING'
                      : myQueueData.entry.status === QueueStatus.WAITING
                        ? 'WAITING IN LINE'
                        : myQueueData.entry.status}
                  </span>
                </div>

                {/* Perforated Signature Divider */}
                <div className="relative flex items-center bg-mess-bg/40">
                  <div className="h-4 w-2 rounded-r-full bg-mess-bg border-y border-r border-mess-border shrink-0" />
                  <div className="flex-1 border-t border-dashed border-mess-inkMuted/25 mx-2" />
                  <div className="h-4 w-2 rounded-l-full bg-mess-bg border-y border-l border-mess-border shrink-0" />
                </div>

                <div className="p-6">
                  {myQueueData.entry.status === QueueStatus.CHECKED_IN && (
                    <div className="rounded-xl bg-mess-bg/70 border border-mess-border p-6 text-center">
                      <p className="inline-flex items-center gap-1.5 text-base font-medium text-mess-ink">
                        <CheckIcon size={18} className="text-mess-positive" />
                        <span>Check-in verified</span>
                      </p>
                      <p className="mt-1.5 text-sm text-mess-inkSecondary max-w-md mx-auto">
                        When you are ready to collect food at the counter, join the active waiting
                        line below.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleJoinWaitingLine(myQueueData.entry.id)}
                        disabled={markWaitingMutation.isPending}
                        className="mt-4 h-10 rounded-lg bg-mess-accent px-6 text-sm font-medium text-mess-accentInk hover:bg-mess-accentHover active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
                      >
                        {markWaitingMutation.isPending ? 'Entering line...' : 'Join Waiting Line'}
                      </button>
                    </div>
                  )}

                  {myQueueData.entry.status === QueueStatus.WAITING && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-xl bg-mess-bg/70 p-4 border border-mess-border">
                        <span className="text-xs font-medium text-mess-inkMuted flex items-center gap-1.5">
                          <ListOrderedIcon size={14} />
                          Position in line
                        </span>
                        <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-ink">
                          #{myQueueData.position}
                        </div>
                        <p className="text-xs text-mess-inkSecondary mt-1">
                          {myQueueData.aheadCount === 0
                            ? 'You are next in line'
                            : `${myQueueData.aheadCount} student(s) ahead`}
                        </p>
                      </div>

                      <div className="rounded-xl bg-mess-bg/70 p-4 border border-mess-border">
                        <span className="text-xs font-medium text-mess-inkMuted flex items-center gap-1.5">
                          <TicketIcon size={14} />
                          Currently serving
                        </span>
                        <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-accentText">
                          {myQueueData.currentlyServingSequence
                            ? `#${myQueueData.currentlyServingSequence}`
                            : '—'}
                        </div>
                        <p className="text-xs text-mess-inkSecondary mt-1">
                          Active ticket at counter
                        </p>
                      </div>

                      <div className="rounded-xl bg-mess-bg/70 p-4 border border-mess-border">
                        <span className="text-xs font-medium text-mess-inkMuted flex items-center gap-1.5">
                          <ClockIcon size={14} />
                          Estimated wait
                        </span>
                        <div className="mt-2 text-3xl font-medium font-mono tabular-nums text-mess-ink">
                          ~{myQueueData.estimatedWaitMinutes || 1} min
                        </div>
                        <p className="text-xs text-mess-inkSecondary mt-1">
                          Based on current service rate
                        </p>
                      </div>
                    </div>
                  )}

                  {myQueueData.entry.status === QueueStatus.SERVING && (
                    <div className="rounded-xl bg-mess-positiveSoft border border-mess-positive/30 p-6 text-center">
                      <h4 className="text-xl font-medium text-mess-positiveText font-mono tabular-nums">
                        Now Serving Ticket #{myQueueData.entry.sequenceNumber}
                      </h4>
                      <p className="mt-1.5 text-sm text-mess-inkSecondary">
                        Please proceed to the food service counter to collect your meal.
                      </p>
                    </div>
                  )}

                  {myQueueData.entry.status === QueueStatus.SERVED && (
                    <div className="rounded-xl bg-mess-bg/70 border border-mess-border p-4 text-center">
                      <p className="inline-flex items-center gap-1.5 text-sm font-medium text-mess-ink">
                        <CheckIcon size={16} className="text-mess-positive" />
                        <span>Meal served</span>
                      </p>
                      <p className="text-xs text-mess-inkMuted mt-1">
                        Thank you for dining with Smart Mess Queue.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-mess-border bg-mess-surface p-12 text-center text-mess-inkMuted">
                <p className="font-medium text-mess-ink text-sm">No active queue ticket</p>
                <p className="mt-1 text-xs text-mess-inkSecondary max-w-md mx-auto">
                  Switch to My Bookings and select Check In on your booked meal when you arrive at
                  the dining hall.
                </p>
              </div>
            )}

            {/* Public Live Queue Board */}
            <div className="rounded-xl border border-mess-border bg-mess-surface p-6 shadow-[0_1px_2px_rgba(29,41,57,0.05)]">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-mess-border pb-3">
                <div>
                  <h3 className="text-base font-medium text-mess-ink">
                    Dining hall queue status
                  </h3>
                  <p className="text-xs text-mess-inkMuted">Real-time counter summary</p>
                </div>
                <span className="inline-flex items-center gap-2 self-start sm:self-auto rounded-md bg-mess-raised px-2.5 py-1 text-xs font-medium text-mess-inkSecondary border border-mess-border">
                  <span className="h-1.5 w-1.5 rounded-full bg-mess-positive" aria-hidden="true" />
                  Live updates active
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-mess-border bg-mess-bg/60 p-4">
                  <span className="text-xs font-medium text-mess-inkMuted">Now serving</span>
                  <div className="mt-2 text-2xl font-medium font-mono tabular-nums text-mess-ink">
                    {liveQueueBoard?.currentlyServing && liveQueueBoard.currentlyServing.length > 0
                      ? liveQueueBoard.currentlyServing
                          .map((s) => `#${s.sequenceNumber}`)
                          .join(', ')
                      : 'Counter free'}
                  </div>
                </div>

                <div className="rounded-xl border border-mess-border bg-mess-bg/60 p-4">
                  <span className="text-xs font-medium text-mess-inkMuted">
                    Students in line
                  </span>
                  <div className="mt-2 text-2xl font-medium font-mono tabular-nums text-mess-ink">
                    {liveQueueBoard?.totalWaitingCount || 0}
                  </div>
                </div>

                <div className="rounded-xl border border-mess-border bg-mess-bg/60 p-4">
                  <span className="text-xs font-medium text-mess-inkMuted">
                    Meals served today
                  </span>
                  <div className="mt-2 text-2xl font-medium font-mono tabular-nums text-mess-positiveText">
                    {liveQueueBoard?.servedCount || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Student Feedback Dialog */}
        {feedbackModalBooking && (
          <FeedbackModal
            isOpen={Boolean(feedbackModalBooking)}
            onClose={() => setFeedbackModalBooking(null)}
            bookingId={feedbackModalBooking.id}
            menuId={feedbackModalBooking.menuId || feedbackModalBooking.menu?.id}
            mealType={feedbackModalBooking.menu?.mealType}
            mealContextText={`${feedbackModalBooking.menu?.mealType || 'Meal'} • ${
              feedbackModalBooking.menu?.date
                ? new Date(feedbackModalBooking.menu.date).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Completed Meal'
            }`}
            existingFeedback={feedbackModalBooking.feedback}
            onSuccess={() => {
              setFeedback({
                type: 'success',
                message: 'Your meal feedback has been recorded',
              });
            }}
          />
        )}
      </div>
    </AppShell>
  );
}
