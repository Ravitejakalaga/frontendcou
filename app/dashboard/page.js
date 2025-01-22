'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { auth } from '../../lib/auth';

export default function DashboardPage() {
  const router = useRouter();
  const [authState, setAuthState] = useState({
    loading: true,
    isAuthenticated: false,
    user: null,
    error: null
  });

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const { authenticated, user } = await auth.checkAuth();
        
        if (!authenticated) {
          setAuthState({
            loading: false,
            isAuthenticated: false,
            error: 'Please sign in to access this page'
          });
          return;
        }

        setAuthState({
          loading: false,
          isAuthenticated: true,
          user,
          error: null
        });
      } catch (error) {
        setAuthState({
          loading: false,
          isAuthenticated: false,
          error: error.message || 'Authentication failed'
        });
      }
    };

    checkAuthentication();
  }, []);

  const handleSignOut = async () => {
    try {
      await auth.logout();
      window.location.href = '/?signout=true';
    } catch (error) {
      console.error('Sign out error:', error);
      setAuthState(prev => ({
        ...prev,
        error: 'Failed to sign out. Please try again.'
      }));
    }
  };

  if (authState.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-teal-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (!authState.isAuthenticated) {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-teal-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Profile Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-6">
            {authState.user?.avatar_url && (
              <div className="relative w-24 h-24 rounded-full overflow-hidden">
                <Image
                  src={authState.user.avatar_url}
                  alt="Profile"
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome, {authState.user?.full_name || authState.user?.username || 'User'}!
              </h1>
              <p className="text-gray-600 mt-2">
                Choose your path to get started
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Never Stop Learning Card */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-teal-500 to-teal-600 p-6">
              <h2 className="text-2xl font-bold text-white">Never Stop Learning</h2>
              <p className="text-teal-100 mt-2">Start your learning journey</p>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-6">
                Access personalized learning paths and grow your skills with expert guidance.
              </p>
              <button
                onClick={() => router.push('/onboarding/student')}
                className="w-full bg-teal-600 text-white py-3 px-4 rounded-md hover:bg-teal-700 transition-colors"
              >
                Start Learning
              </button>
            </div>
          </div>

          {/* Never Stop Earning Card */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6">
              <h2 className="text-2xl font-bold text-white">Never Stop Earning</h2>
              <p className="text-purple-100 mt-2">Begin your teaching journey</p>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-6">
                Share your expertise, mentor others, and earn while making an impact.
              </p>
              <button
                onClick={() => router.push('/onboarding/instructor')}
                className="w-full bg-purple-600 text-white py-3 px-4 rounded-md hover:bg-purple-700 transition-colors"
              >
                Start Teaching
              </button>
            </div>
          </div>
        </div>

        {/* Sign Out Button */}
        <div className="mt-8 text-center">
          <button
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-rose-500 text-white rounded-md hover:bg-rose-600 transition-colors"
          >
            <svg 
              className="w-5 h-5" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
              />
            </svg>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
} 