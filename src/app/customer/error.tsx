'use client';

import { ErrorState } from '@/components/wissal/ErrorState';
import { useCustomer } from '@/context/customer-context';
import { useEffect } from 'react';

export default function CustomerError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = useCustomer();

  useEffect(() => {
    console.error('Customer Interface Error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-background">
      <ErrorState error={error} reset={reset} lang={lang || 'ar'} />
    </div>
  );
}
