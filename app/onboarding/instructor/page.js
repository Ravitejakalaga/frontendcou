'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import InstructorOnboardingContent from './InstructorOnboarding';
import { useOnboarding } from '../../../context/OnboardingContext';

export default function InstructorOnboardingPage() {
  const router = useRouter();
  const { loading, isAuthenticated, user, error } = useOnboarding();

  useEffect(() => {
    if (!loading && !isAuthenticated && error) {
      router.push(`/?error=${encodeURIComponent(error)}`);
    }
  }, [loading, isAuthenticated, error, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-teal-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-teal-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Please sign in to access this page'}</p>
          <button 
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-rose-500 text-white rounded hover:bg-rose-600 transition-colors"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return <InstructorOnboardingContent />;
} 