'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '../../../../../lib/auth';

export default function GitHubCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get code and state from URL
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        const state = params.get('state');

        if (!code) {
          throw new Error('No code received from GitHub');
        }

        // Handle the callback
        await auth.handleGitHubCallback(code, state);
        
        // Redirect to home page
        router.push('/');
      } catch (error) {
        console.error('GitHub callback error:', error);
        router.push(`/?error=${encodeURIComponent(error.message)}`);
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Completing GitHub login...</p>
      </div>
    </div>
  );
} 