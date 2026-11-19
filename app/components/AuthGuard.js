'use client';

/**
 * AuthGuard — Public Portal Mode.
 * All features are fully public without requiring authentication.
 * Passes children through directly.
 */
export default function AuthGuard({ children }) {
  return children;
}

