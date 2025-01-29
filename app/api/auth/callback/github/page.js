'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOnboarding } from '/context/OnboardingContext';

export default function GitHubCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const onboarding = useOnboarding();
  const { setToken, setIsAuthenticated, fetchUserData } = onboarding;
  
  const [error, setError] = useState(null);
  const isProcessingRef = useRef(false);
  const [isLoading, setIsLoading] = useState(true);
  const abortControllerRef = useRef(null);
  const timeoutIdRef = useRef(null);
  const processedCodeRef = useRef(null);

  // Cleanup function
  const cleanup = () => {
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    isProcessingRef.current = false;
  };

  useEffect(() => {
    // Clear any existing session storage on mount
    sessionStorage.removeItem('used_github_code');
    
    return () => {
      cleanup();
      sessionStorage.removeItem('used_github_code');
    };
  }, []);

  useEffect(() => {
    const code = searchParams.get('code');
    
    // Early return conditions
    if (!code) {
      setIsLoading(false);
      return;
    }

    // Check if we've already processed this code in this component instance
    if (processedCodeRef.current === code) {
      console.log('Code already processed in this instance:', code);
      setIsLoading(false);
      return;
    }

    // Check if code was used in a previous session
    const usedCode = sessionStorage.getItem('used_github_code');
    if (usedCode === code) {
      console.log('Code was used in a previous session:', code);
      setError('This authentication code has already been used');
      setIsLoading(false);
      return;
    }

    const processCallback = async () => {
      // Set the code as being processed
      processedCodeRef.current = code;
      sessionStorage.setItem('used_github_code', code);
      
      // Create new AbortController for this attempt
      abortControllerRef.current = new AbortController();
      
      try {
        isProcessingRef.current = true;
        setIsLoading(true);
        
        const state = searchParams.get('state');

        // Set timeout for the entire process
        timeoutIdRef.current = setTimeout(() => {
          if (abortControllerRef.current) {
            abortControllerRef.current.abort();
          }
          throw new Error('Authentication request timed out');
        }, 30000);

        const response = await fetch('http://localhost:8000/api/v1/auth/github/callback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            code,
            redirect_uri: 'http://localhost:3000/api/auth/callback/github',
            state
          }),
          signal: abortControllerRef.current.signal
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || 'Authentication failed');
        }

        const data = await response.json();
        console.log('Authentication successful:', data);

        // Set authentication state
        setToken(data.access_token);
        setIsAuthenticated(true);
        
        // Use fetchUserData instead of directly setting user
        await fetchUserData();

        // Handle redirect
        let redirectPath = '/dashboard';
        if (state) {
          try {
            const stateData = JSON.parse(decodeURIComponent(state));
            if (stateData.redirectPath) {
              redirectPath = stateData.redirectPath;
            }
          } catch (e) {
            console.warn('Error parsing state:', e);
          }
        }

        router.push(redirectPath);
      } catch (error) {
        console.error('Authentication error:', error);
        setError(error.message);
        if (setToken) setToken(null);
        if (setIsAuthenticated) setIsAuthenticated(false);
        // Only remove the code from storage if it's an expired/invalid code error
        if (error.message.includes('expired') || error.message.includes('invalid')) {
          sessionStorage.removeItem('used_github_code');
          processedCodeRef.current = null;
        }
        router.push('/?error=' + encodeURIComponent(error.message));
      } finally {
        cleanup();
        setIsLoading(false);
      }
    };

    // Only process if we're not already processing
    if (!isProcessingRef.current) {
      processCallback();
    } else {
      setIsLoading(false);
    }

    return () => cleanup();
  }, [router, searchParams, setToken, setIsAuthenticated, fetchUserData]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4 text-red-600">Authentication Error</h1>
          <p className="text-gray-600">{error}</p>
          <button 
            onClick={() => {
              sessionStorage.removeItem('used_github_code');
              processedCodeRef.current = null;
              router.push('/');
            }}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">Authenticating...</h1>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
        </div>
      </div>
    );
  }

  return null;
} 