'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthForm from '../components/auth/AuthForm';
import { useOnboarding } from '../context/OnboardingContext';

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, checkAuthentication } = useOnboarding();
  const [mounted, setMounted] = useState(false);
  const isSigningOut = searchParams.get('signout') === 'true';

  useEffect(() => {
    setMounted(true);
    // If signing out, recheck auth state after a brief delay
    if (isSigningOut) {
      const timer = setTimeout(() => {
        checkAuthentication();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isSigningOut, checkAuthentication]);

  // Redirect to dashboard if user is authenticated and not signing out
  useEffect(() => {
    if (mounted && !loading && user && !isSigningOut) {
      router.push('/dashboard');
    }
  }, [user, mounted, router, loading, isSigningOut]);

  const handlePathClick = (path) => {
    // Store the path in URL
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('path', path);
    // Remove signout param if it exists
    newUrl.searchParams.delete('signout');
    window.history.replaceState({}, '', newUrl.toString());
    
    const authForm = document.querySelector('#auth-form');
    if (authForm) {
      authForm.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Don't render anything until mounted to prevent hydration issues
  if (!mounted) {
    return null;
  }

  // Show loading state only if we're still loading auth state and not signing out
  if (loading && !isSigningOut) {
    return (
      <div suppressHydrationWarning className="h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-teal-50">
        <div suppressHydrationWarning className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
      </div>
    );
  }

  // Only show home page content if user is not authenticated or is signing out
  if (user && !isSigningOut) {
    return null;
  }

  return (
    <div suppressHydrationWarning className="h-screen bg-gradient-to-br from-rose-50 to-teal-50 flex items-center justify-center">
      <div suppressHydrationWarning className="w-full max-w-4xl mx-4">
        <div suppressHydrationWarning className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div suppressHydrationWarning className="p-6">
            <div suppressHydrationWarning className="text-center mb-4">
              <h2 suppressHydrationWarning className="text-3xl font-bold text-gray-900 mb-2">Welcome to CloudOU</h2>
              <p suppressHydrationWarning className="text-lg text-gray-600">Choose your path to success</p>
            </div>

            <div suppressHydrationWarning className="grid md:grid-cols-2 gap-4 mb-4">
              <div 
                onClick={() => handlePathClick('student')}
                suppressHydrationWarning
                className="group relative bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer"
              >
                <div suppressHydrationWarning className="absolute top-0 right-0 -mt-3 -mr-3 bg-blue-400 rounded-full p-2 shadow-lg">
                  <Image 
                    src="/book.svg" 
                    alt="Book" 
                    width={20} 
                    height={20} 
                    priority
                  />
                </div>
                <h3 suppressHydrationWarning className="text-xl font-bold mb-1">Never Stop Learning</h3>
                <p suppressHydrationWarning className="text-blue-100 text-sm">Embark on your learning journey with expert guidance</p>
              </div>
              
              <div 
                onClick={() => handlePathClick('instructor')}
                suppressHydrationWarning
                className="group relative bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white transition-all duration-300 hover:scale-105 hover:shadow-lg cursor-pointer"
              >
                <div suppressHydrationWarning className="absolute top-0 right-0 -mt-3 -mr-3 bg-emerald-400 rounded-full p-2 shadow-lg">
                  <Image 
                    src="/gift.svg" 
                    alt="Gift" 
                    width={20} 
                    height={20}
                    priority
                  />
                </div>
                <h3 suppressHydrationWarning className="text-xl font-bold mb-1">Never Stop Earning</h3>
                <p suppressHydrationWarning className="text-emerald-100 text-sm">Share your expertise and grow your income</p>
              </div>
            </div>

            <div suppressHydrationWarning id="auth-form">
              <AuthForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 