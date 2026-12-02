import { useState, useEffect } from 'react';
import { useSubmitFeedback, useUpdateFeedback } from '../../hooks/useFeedback.js';
import { AlertCircleIcon, CloseIcon, StarIcon } from '../common/Icons.jsx';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function FeedbackModal({
  isOpen,
  onClose,
  bookingId,
  menuId,
  mealType,
  mealContextText,
  existingFeedback,
  onSuccess,
}) {
  const [rating, setRating] = useState(existingFeedback?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState(null);
  const [comment, setComment] = useState(existingFeedback?.comment ?? '');
  const [errorMessage, setErrorMessage] = useState(null);

  const submitMutation = useSubmitFeedback();
  const updateMutation = useUpdateFeedback();

  useEffect(() => {
    if (existingFeedback) {
      setRating(existingFeedback.rating);
      setComment(existingFeedback.comment ?? '');
    } else {
      setRating(5);
      setComment('');
    }
    setErrorMessage(null);
  }, [existingFeedback, isOpen]);

  if (!isOpen) return null;

  const isSubmitting = submitMutation.isPending || updateMutation.isPending;
  const isEditing = Boolean(existingFeedback?.id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (rating < 1 || rating > 5) {
      setErrorMessage('Please select a star rating between 1 and 5');
      return;
    }

    try {
      if (isEditing && existingFeedback?.id) {
        await updateMutation.mutateAsync({
          id: existingFeedback.id,
          payload: {
            rating: Number(rating),
            comment: comment.trim() || null,
          },
        });
      } else {
        const payload = {
          bookingId,
          rating: Number(rating),
          comment: comment.trim() || null,
        };
        if (menuId) payload.menuId = menuId;
        if (mealType) payload.mealType = mealType;

        await submitMutation.mutateAsync(payload);
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to save feedback');
      setErrorMessage(msg);
    }
  };

  const activeRating = hoverRating ?? rating;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-mess-ink/40 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl bg-mess-surface border border-mess-border p-6 shadow-[0_8px_24px_rgba(29,41,57,0.14)] animate-modal-enter">
        <div className="flex items-start justify-between border-b border-mess-border pb-4">
          <div>
            <h2 id="feedback-modal-title" className="text-lg font-medium text-mess-ink">
              {isEditing ? 'Edit Meal Feedback' : 'Rate Your Meal'}
            </h2>
            <p className="text-xs text-mess-inkMuted mt-0.5">{mealContextText}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-mess-inkMuted hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150 ease-unslop"
            aria-label="Close dialog"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-mess-negative"
            >
              <AlertCircleIcon size={16} className="text-mess-negative mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Star Rating Picker */}
          <div>
            <label className="block text-xs font-medium text-mess-inkSecondary mb-2">
              Your Rating (1 to 5 Stars)
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1.5 rounded-lg hover:bg-mess-raised active:scale-95 motion-reduce:active:scale-100 transition-[background-color,transform] duration-150 ease-out"
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >
                  <StarIcon
                    size={24}
                    filled={star <= activeRating}
                    className={
                      star <= activeRating ? 'text-mess-accent' : 'text-mess-inkMuted/40'
                    }
                  />
                </button>
              ))}
              <span className="ml-3 text-sm font-medium text-mess-ink">
                {RATING_LABELS[activeRating]}
              </span>
            </div>
          </div>

          {/* Comment Box */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="feedback-comment"
                className="text-xs font-medium text-mess-inkSecondary"
              >
                Comments (Optional)
              </label>
              <span className="text-xs font-mono tabular-nums text-mess-inkMuted">
                {comment.length} / 500
              </span>
            </div>
            <textarea
              id="feedback-comment"
              rows={3}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the food quality, taste, and mess queue experience?"
              className="w-full rounded-lg border border-mess-border bg-mess-bg/70 p-3 text-sm text-mess-ink placeholder:text-mess-inkMuted focus:bg-mess-surface focus:border-mess-accent focus:outline-none focus:ring-2 focus:ring-mess-accent/15 transition-colors duration-150 ease-unslop"
            />
          </div>

          {/* Modal Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-mess-border">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 rounded-lg border border-mess-border bg-mess-surface px-4 text-xs font-medium text-mess-inkSecondary hover:bg-mess-raised hover:text-mess-ink transition-colors duration-150 ease-unslop disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-9 rounded-lg bg-mess-accent px-5 text-xs font-medium text-mess-accentInk hover:bg-mess-accentHover active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Feedback' : 'Submit Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
