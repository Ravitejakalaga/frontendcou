"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useOnboarding } from "../context/OnboardingContext";
import AuthForm from "../components/auth/AuthForm";

export const dynamic = "force-dynamic";

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useOnboarding();

  const isSigningOut = searchParams?.get("signout") === "true";
  const error = searchParams?.get("error");

  const [selectedRole, setSelectedRole] = useState("student"); // "mentor" | "student"

  // 1) Initialize from session/cookies, default to "student"
  useEffect(() => {
    if (typeof window === "undefined") return;

    const existing = sessionStorage.getItem("user_type") || "student";
    const normalized = existing === "mentor" ? "mentor" : "student";

    setSelectedRole(normalized);
    sessionStorage.setItem("user_type", normalized);
    document.cookie = `temp_is_student=${normalized === "student"}; path=/`;
    document.cookie = `temp_is_mentor=${normalized === "mentor"}; path=/`;
  }, []);

  // 2) Click handler: update session + cookies
  const handleRoleClick = (role) => {
    const normalized = role === "mentor" ? "mentor" : "student";
    setSelectedRole(normalized);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("user_type", normalized);
      document.cookie = `temp_is_student=${normalized === "student"}; path=/`;
      document.cookie = `temp_is_mentor=${normalized === "mentor"}; path=/`;
    }
  };

  // 3) Handle auth params (?token=&user=)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const userStr = params.get("user");

    if (token && userStr) {
      try {
        const userData = JSON.parse(userStr);
        localStorage.setItem("access_token", token);
        localStorage.setItem("user", JSON.stringify(userData));

        if (userData.is_student === true) {
          handleRoleClick("student");
        } else if (userData.is_mentor === true) {
          handleRoleClick("mentor");
        }

        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete("token");
        newUrl.searchParams.delete("user");
        window.history.replaceState({}, "", newUrl.toString());

        router.replace("/dashboard");
      } catch (e) {
        console.error("Error processing authentication data:", e);
      }
    }
  }, [router]);

  // 4) Redirect if already logged in via context
  useEffect(() => {
    if (!loading && user && !isSigningOut) {
      router.replace("/dashboard");
    }
  }, [user, loading, isSigningOut, router]);

  // 5) Clear ?error=
  useEffect(() => {
    if (!error || typeof window === "undefined") return;
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete("error");
    window.history.replaceState({}, "", newUrl.toString());
  }, [error]);

  if (loading && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (user && !isSigningOut && !loading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <AuthForm
        // 👇 provide role props to AuthForm
        role={selectedRole} // "student" | "mentor"
        isStudent={selectedRole === "student"} // boolean
        isMentor={selectedRole === "mentor"} // boolean
        onSelectRole={handleRoleClick} // (role) => void
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          Loading...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
