'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f8fafc',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div className="text-center">
        <div className="spinner-border text-success mb-3" role="status" />
        <div className="text-muted fw-semibold">Redirecting to TerraGrid Portal…</div>
      </div>
    </div>
  );
}
