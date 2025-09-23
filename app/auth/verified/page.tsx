"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useOnboarding } from "../../../context/OnboardingContext";
import Image from "next/image";

function VerifiedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setToken, setUser, setIsAuthenticated } = useOnboarding();
  
  console.log("[VerifiedPage] Component rendered", {
    url: typeof window !== 'undefined' ? window.location.href : 'server-side',
    searchParams: searchParams.toString()
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const email = searchParams.get("email");
  const verified = searchParams.get("verified");
  const role = searchParams.get("role");

  useEffect(() => {
    const handleMagicLinkVerification = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("[VerifiedPage] Page loaded - Processing magic link verification", { 
          email, 
          verified, 
          role,
          url: window.location.href 
        });

        if (!email || verified !== "true") {
          throw new Error("Invalid verification parameters");
        }

        // Get role from URL parameters (more reliable than cookies during redirect)
        let isStudent = role === "student";
        let isInstructor = role === "mentor";

        console.log("[VerifiedPage] Role from URL", { role, isStudent, isInstructor });

        // Fallback to cookies if role not in URL (for backward compatibility)
        if (!role) {
          const getCookie = (name: string) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) {
              return parts.pop()?.split(';').shift();
            }
            return null;
          };

          const cookieIsStudent = getCookie("temp_is_student") === "true";
          const cookieIsInstructor = getCookie("temp_is_instructor") === "true";
          
          if (cookieIsStudent || cookieIsInstructor) {
            isStudent = cookieIsStudent;
            isInstructor = cookieIsInstructor;
            console.log("[VerifiedPage] Using role from cookies as fallback", { isStudent, isInstructor });
          } else {
            // Default to student if no role information is found
            console.warn("[VerifiedPage] No role information found, defaulting to student");
            isStudent = true;
            isInstructor = false;
          }
        }

        // Create user data object based on role
        const userData = {
          id: `magic_link_user_${Date.now()}`, // Generate a temporary ID
          email: decodeURIComponent(email),
          display_name: decodeURIComponent(email).split('@')[0], // Use email prefix as display name
          is_student: isStudent,
          is_instructor: isInstructor,
          is_mentor: isInstructor, // Backend uses both is_instructor and is_mentor
        };

        // Generate a temporary token for magic link auth
        // In a real app, you might want to exchange this for a proper JWT
        const tempToken = `magic_link_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Store authentication data in context
        console.log("[VerifiedPage] Setting authentication state", { userData, tempToken });
        
        setToken(tempToken);
        setUser(userData);
        setIsAuthenticated(true);

        // Also store in localStorage for persistence
        localStorage.setItem("access_token", tempToken);
        localStorage.setItem("user", JSON.stringify(userData));

        // Set session storage
        sessionStorage.setItem("user_type", isStudent ? "student" : "mentor");
        sessionStorage.setItem("is_student", isStudent.toString());
        sessionStorage.setItem("is_instructor", isInstructor.toString());

        console.log("[VerifiedPage] Authentication data stored successfully", { userData });

        setSuccess(true);
        setLoading(false);

        // Clean up temporary cookies
        document.cookie = "temp_is_student=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
        document.cookie = "temp_is_instructor=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";

        // Stay on verified page; do not auto-redirect
        console.log("[VerifiedPage] Staying on verified page (no redirect)");

      } catch (err: any) {
        console.error("[VerifiedPage] Verification error:", err);
        setError(err.message || "Verification failed");
        setLoading(false);
      }
    };

    handleMagicLinkVerification();
  }, [email, verified, role, router, setToken, setUser, setIsAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row font-inter overflow-hidden">
        {/* Left side with gradient background */}
        <section className="w-full md:w-1/2 px-6 md:px-20 py-12 md:py-16 flex flex-col justify-center bg-gradient-to-b from-[#8B5CF6] to-[#E9D8FF]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 md:h-16 md:w-16 border-t-4 border-b-4 border-white mx-auto mb-6" />
            <h1 className="text-white font-extrabold text-2xl md:text-4xl leading-tight md:leading-[3.25rem] mb-4 md:mb-6">
              Verifying your email...
            </h1>
            <p className="text-white text-base md:text-lg opacity-90 leading-relaxed px-4">
              Please wait while we confirm your email address.
            </p>
          </div>
        </section>

        {/* Right side white background */}
        <section className="w-full md:w-1/2 px-6 md:px-10 py-8 md:py-[150px] flex flex-col items-center justify-center bg-white text-center">
          <div className="max-w-md w-full h-[250px] md:h-[400px] rounded-lg flex items-center justify-center">
            <Image
              src="/student.png"
              alt="Verification in progress"
              width={200}
              height={150}
              className="object-contain opacity-50 md:w-[300px] md:h-[200px]"
            />
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row font-inter overflow-hidden">
        {/* Left side with gradient background */}
        <section className="w-full md:w-1/2 px-6 md:px-20 py-12 md:py-16 flex flex-col justify-center bg-gradient-to-b from-[#8B5CF6] to-[#E9D8FF]">
          <div className="text-center">
            <div className="text-white text-4xl md:text-6xl mb-6">❌</div>
            <h1 className="text-white font-extrabold text-2xl md:text-4xl leading-tight md:leading-[3.25rem] mb-4 md:mb-6">
              Verification Failed
            </h1>
            <p className="text-white text-base md:text-lg opacity-90 leading-relaxed mb-6 md:mb-8 px-4">
              {error}
            </p>
            <button
              onClick={() => router.push("/")}
              className="bg-white text-purple-600 px-6 md:px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors touch-manipulation min-h-[44px] min-w-[44px]"
            >
              Try Again
            </button>
          </div>
        </section>

        {/* Right side white background */}
        <section className="w-full md:w-1/2 px-6 md:px-10 py-8 md:py-[150px] flex flex-col items-center justify-center bg-white text-center">
          <div className="max-w-md w-full h-[250px] md:h-[400px] rounded-lg flex items-center justify-center">
            <Image
              src="/student.png"
              alt="Verification failed"
              width={200}
              height={150}
              className="object-contain opacity-50 md:w-[300px] md:h-[200px]"
            />
          </div>
        </section>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col md:flex-row font-inter overflow-hidden">
        {/* Left side with gradient background */}
        <section className="w-full md:w-1/2 px-6 md:px-20 py-12 md:py-16 flex flex-col justify-center bg-gradient-to-b from-[#8B5CF6] to-[#E9D8FF]">
          <div className="text-center">
            <div className="text-white text-4xl md:text-6xl mb-6">✅</div>
            <h1 className="text-white font-extrabold text-2xl md:text-4xl leading-tight md:leading-[3.25rem] mb-4 md:mb-6">
              Email Verified!
            </h1>
            <p className="text-white text-base md:text-lg opacity-90 leading-relaxed px-4">
              Your email has been successfully verified.
            </p>
          </div>
        </section>

        {/* Right side white background */}
        <section className="w-full md:w-1/2 px-6 md:px-10 py-8 md:py-[150px] flex flex-col items-center justify-center bg-white text-center">
          <div className="max-w-md w-full h-[250px] md:h-[400px] rounded-lg flex items-center justify-center">
            <Image
              src="/student.png"
              alt="Email verified"
              width={200}
              height={150}
              className="object-contain md:w-[300px] md:h-[200px]"
            />
          </div>
        </section>
      </div>
    );
  }

  return null;
}

export default function VerifiedPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <VerifiedContent />
    </Suspense>
  );
}
