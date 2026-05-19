'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../store/auth';
import QueryProvider from '../providers/query-provider';

export default function Providers({ children }: { children: React.ReactNode }) {
  const initializeAuth = useAuthStore((state) => state.initialize);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return <QueryProvider>{children}</QueryProvider>;
}
