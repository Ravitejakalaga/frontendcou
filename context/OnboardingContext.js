'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../lib/auth';
import { useRouter } from 'next/navigation';

const OnboardingContext = createContext();

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}

export function OnboardingProvider({ children }) {
  const router = useRouter();
  const [onboardingData, setOnboardingData] = useState({
    step: 1,
    category: 'IT',
    personalInfo: {},
    preferences: {},
    profileId: null
  });

  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  const updateOnboardingData = (newData) => {
    setOnboardingData(prev => ({
      ...prev,
      ...newData
    }));
  };

  // Check authentication status
  const checkAuthentication = async (skipRedirect = false) => {
    try {
      const { authenticated, user } = await auth.checkAuth();
      
      setIsAuthenticated(authenticated);
      setUser(user);
      setLoading(false);
      setError(null);

      if (!authenticated && !skipRedirect) {
        router.push('/?error=Please sign in to access this page');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setIsAuthenticated(false);
      setUser(null);
      setLoading(false);
      setError(error.message || 'Authentication failed');
    }
  };

  // Check auth on mount
  useEffect(() => {
    checkAuthentication(true);
  }, []);

  const value = {
    onboardingData,
    updateOnboardingData,
    loading,
    isAuthenticated,
    user,
    error,
    checkAuthentication
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
} 