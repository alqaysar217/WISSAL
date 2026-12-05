'use client';

import { ErrorState } from '@/components/wissal/ErrorState';
import { useERP } from '@/context/erp-context';
import { useEffect } from 'react';

export default function ERPError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = useERP();

  useEffect(() => {
    console.error('ERP Interface Error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-background">
      <ErrorState error={error} reset={reset} lang={lang || 'ar'} />
    </div>
  );
}
