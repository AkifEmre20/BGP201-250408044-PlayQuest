import { useState } from 'react';

import type { UseGameActivityResult } from '@/hooks/useGameActivity';
import type { GameReview } from '@/types';
import { validateReviewForm } from '@/utils/validation';

export type ReviewFormState = {
  commentText: string;
  setCommentText: (text: string) => void;
  /** Düzenlenen yorumun kimliği; yeni yorum yazılıyorsa null. */
  editingReviewId: string | null;
  isSubmitting: boolean;
  formError: string | null;
  setFormError: (message: string | null) => void;
  startEditing: (review: GameReview) => void;
  cancelEditing: () => void;
  submit: () => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
};

/** Yorum formunun durumunu ve ekleme/düzenleme/silme işlemlerini yönetir. */
export function useReviewForm(activity: UseGameActivityResult, canSubmit: boolean): ReviewFormState {
  const { userRating, rateGame, submitReview, editReview, removeReview } = activity;

  const [commentText, setCommentText] = useState('');
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function startEditing(review: GameReview) {
    setEditingReviewId(review.id);
    setCommentText(review.comment);
    setFormError(null);
    void rateGame(review.rating).catch(() => {
      // Puan ayrıca kaydedilemezse yorum güncellemesi yine de yapılabilir.
    });
  }

  function cancelEditing() {
    setEditingReviewId(null);
    setCommentText('');
    setFormError(null);
  }

  async function submit() {
    if (!canSubmit) {
      return;
    }
    const validationError = validateReviewForm(userRating, commentText);
    if (validationError !== null || userRating === null) {
      setFormError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingReviewId) {
        await editReview(editingReviewId, { rating: userRating, comment: commentText });
      } else {
        await submitReview({ rating: userRating, comment: commentText });
      }
      cancelEditing();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Yorum kaydedilemedi.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteReview(reviewId: string) {
    setIsSubmitting(true);
    try {
      await removeReview(reviewId);
      if (editingReviewId === reviewId) {
        cancelEditing();
      }
      setFormError(null);
    } catch {
      setFormError('Yorum silinemedi. İnternetini kontrol et.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    commentText,
    setCommentText,
    editingReviewId,
    isSubmitting,
    formError,
    setFormError,
    startEditing,
    cancelEditing,
    submit,
    deleteReview,
  };
}
