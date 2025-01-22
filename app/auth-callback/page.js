'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth } from '../../lib/auth';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      const maxRetries = 3;
      let retries = 0;

      while (retries < maxRetries) {
        try {
          console.log(`Auth check attempt ${retries + 1} of ${maxRetries}`);
          
          // Wait for auth check
          const { authenticated, user } = await auth.checkAuth();
          console.log('Auth check result:', { authenticated, user });
          
          if (!authenticated || !user) {
            console.log('Not authenticated yet, retrying...');
            // Wait a bit before retrying
            await delay(1000);
            retries++;
            continue;
          }

          // Get the redirect path from query params
          const redirectPath = searchParams.get('redirect') || '/dashboard';
          console.log('Redirecting to:', redirectPath);
          
          // Use replace to avoid adding to history stack
          router.replace(redirectPath);
          return;
        } catch (error) {
          console.error(`Auth check attempt ${retries + 1} failed:`, error);
          if (error.message.includes('Unable to connect to the server')) {
            // If backend is not running, redirect immediately
            router.replace('/?error=' + encodeURIComponent('Backend server is not running - Please try again later'));
            return;
          }
          await delay(1000);
          retries++;
        }
      }

      // If we get here, all retries failed
      console.error('Authentication failed after all retries');
      router.replace('/?error=' + encodeURIComponent('Authentication failed - Please try logging in again'));
    };

    checkAuthAndRedirect();
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Completing authentication...</p>
        <p className="mt-2 text-sm text-gray-500">This may take a few moments</p>
      </div>
    </div>
  );
} 