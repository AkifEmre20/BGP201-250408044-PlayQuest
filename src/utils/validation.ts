import { MAX_COMMENT_LENGTH, MAX_RATING, MIN_RATING } from '@/constants/review';

const MIN_PASSWORD_LENGTH = 6;

/** Giriş/kayıt formunu denetler; hata varsa mesajını, yoksa null döndürür. */
export function validateAuthForm(email: string, password: string): string | null {
  if (email.trim().length === 0) {
    return 'E-posta adresi gerekli.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return 'Şifre en az 6 karakter olmalı.';
  }
  return null;
}

/** Yorum formunu denetler; hata varsa mesajını, yoksa null döndürür. */
export function validateReviewForm(rating: number | null, comment: string): string | null {
  if (rating === null) {
    return 'Yorum yapmadan önce 1-10 arası bir puan ver.';
  }
  if (comment.trim().length === 0) {
    return 'Yorum alanı boş olamaz.';
  }
  return null;
}

export function isValidRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= MIN_RATING &&
    value <= MAX_RATING
  );
}

export function assertValidRating(value: number): void {
  if (!isValidRating(value)) {
    throw new Error('Puan 1 ile 10 arasında olmalı.');
  }
}

/** Yorumu kaydetmeden önce boşlukları temizler ve uzunluğu sınırlar. */
export function normalizeComment(value: string): string {
  const comment = value.trim().slice(0, MAX_COMMENT_LENGTH);
  if (comment.length === 0) {
    throw new Error('Yorum boş olamaz.');
  }
  return comment;
}
