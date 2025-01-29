'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useOnboarding } from '../../context/OnboardingContext';

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, logout, isAuthenticated } = useOnboarding();
  const [isPageLoading, setIsPageLoading] = useState(true);

  useEffect(() => {
    const handleInitialLoad = async () => {
      const token = searchParams.get('token');
      const userStr = searchParams.get('user');

      if (token) {
        // Store the token
        localStorage.setItem('access_token', token);
        
        // Store user data if available
        if (userStr) {
          try {
            const user = JSON.parse(userStr);
            localStorage.setItem('user', JSON.stringify(user));
          } catch (error) {
            console.error('Failed to parse user data:', error);
          }
        }

        // Clean up URL
        const url = new URL(window.location.href);
        url.searchParams.delete('token');
        url.searchParams.delete('user');
        router.replace(url.pathname);
      }

      // Wait for authentication check to complete
      if (!loading && !isAuthenticated) {
        router.push('/?error=' + encodeURIComponent('Authentication required'));
      }
      
      setIsPageLoading(false);
    };

    handleInitialLoad();
  }, [searchParams, router, isAuthenticated, loading]);

  // Profile Section with base64 image handling
  const ProfileSection = () => {
    if (!user) return null;

    return (
      <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
        <div className="flex items-center gap-6">
          {user.profile_image && (
            <ProfileImage imageData={user.profile_image} />
          )}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome, {user.full_name || user.username || user.display_name || 'User'}!
            </h1>
            <p className="text-gray-600 mt-2">
              Choose your path to get started
            </p>
          </div>
        </div>
      </div>
    );
  };

  if (loading || isPageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-teal-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-teal-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <ProfileSection />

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
            onClick={logout}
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

const ProfileImage = ({ imageData }) => {
  const [imageError, setImageError] = useState(false);

  if (!imageData) return null;

  const handleImageError = () => {
    console.error('Failed to load profile image');
    setImageError(true);
  };

  if (imageError) {
    return (
      <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center">
        <span className="text-gray-500 text-2xl">
          {user?.full_name?.[0] || user?.username?.[0] || '?'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-24 h-24 rounded-full overflow-hidden">
      {imageData.startsWith('data:image') ? (
        <img
          src={imageData}
          alt="Profile"
          className="w-full h-full object-cover"
          onError={handleImageError}
        />
      ) : (
        <Image
          src={imageData}
          alt="Profile"
          fill
          className="object-cover"
          onError={handleImageError}
        />
      )}
    </div>
  );
};