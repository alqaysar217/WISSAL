'use client';

import { ErrorState } from '@/components/wissal/ErrorState';
import { useEffect } from 'react';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service if available
    console.error('Root Level Error Catch:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <ErrorState error={error} reset={reset} lang="ar" />
    </div>
  );
}
