// app/components/AuthForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { initiateOAuthLogin } from "../../lib/auth";
import { useOnboarding } from "../../context/OnboardingContext";
import Image from "next/image";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://backendcou-3.onrender.com";

const FRONTEND_BASE =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL || "https://frontendcou-smoky.vercel.app/";

export default function AuthForm() {
  const router = useRouter();
  const { login, register } = useOnboarding();

  const [email, setEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState<"student" | "mentor">(
    "student"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setRoleCookies = (role: "student" | "mentor") => {
    // Mirror your other flows: store explicit true/false
    const isStudent = role === "student";
    const isInstructor = role === "mentor";
    document.cookie = `temp_is_student=${isStudent ? "true" : "false"}; path=/`;
    document.cookie = `temp_is_instructor=${isInstructor ? "true" : "false"}; path=/`;
  };

  // Sends a magic link using backend; optionally include `next` so verify redirects to frontend
  const sendMagic = async (targetEmail: string, role: "student" | "mentor") => {
  setRoleCookies(role);

  // Where FastAPI should redirect AFTER verify - go to verified page and stay there
  const roleParam = selectedRole === "student" ? "student" : "mentor";
  const nextUrl = `${FRONTEND_BASE}/auth/verified?email=${encodeURIComponent(targetEmail)}&verified=true&role=${roleParam}`;
  
  console.log("[AuthForm] Magic link redirect URL:", nextUrl);

  const formData = new FormData();
  formData.append("email_form", targetEmail);
  formData.append("next", nextUrl);

// Use custom API route to handle ngrok browser warning
const requestUrl = `/api/magic-link`;
console.log("[AuthForm] Making request to:", requestUrl);
console.log("[AuthForm] Request data:", { email: targetEmail, next: nextUrl });

try {
  console.log("[AuthForm] About to make fetch request...");
  console.log("[AuthForm] Request URL:", requestUrl);
  console.log("[AuthForm] FormData contents:");
  for (let [key, value] of formData.entries()) {
    console.log(`  ${key}: ${value}`);
  }
  
  // Also log the full request details
  console.log("[AuthForm] Full request details:", {
    url: requestUrl,
    method: "POST",
    email: targetEmail,
    role: selectedRole,
    nextUrl: nextUrl
  });

  const res = await fetch(requestUrl, {
    method: "POST",
    body: formData
  });

  console.log("[AuthForm] Fetch completed");
  console.log("[AuthForm] Response object:", res);
  console.log("[AuthForm] Response status:", res.status);
  console.log("[AuthForm] Response statusText:", res.statusText);
  console.log("[AuthForm] Response ok:", res.ok);

  if (!res.ok) {
    console.error("[AuthForm] Request failed:", res.status, res.statusText);
    console.error("[AuthForm] Response headers:", Object.fromEntries(res.headers.entries()));
    
    let errorMessage = `Request failed: ${res.status} ${res.statusText}`;
    try {
      const responseText = await res.text();
      console.error("[AuthForm] Raw error response:", responseText);
      
      // Try to parse as JSON
      if (responseText) {
        try {
          const data = JSON.parse(responseText);
          console.error("[AuthForm] Parsed error response:", data);
          errorMessage = data.detail || data.message || data.error || errorMessage;
        } catch (jsonError) {
          console.error("[AuthForm] Could not parse as JSON:", jsonError);
          errorMessage = responseText || errorMessage;
        }
      }
    } catch (e) {
      console.error("[AuthForm] Could not read error response:", e);
    }
    throw new Error(errorMessage);
  }

  console.log("[AuthForm] Magic link request successful");
} catch (error) {
  console.error("[AuthForm] Network or other error:", error);
  throw new Error(`Network error: ${error.message}`);
}
};

 const handleEmailContinue = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!email || !email.includes("@")) {
    setError("Please enter a valid email address");
    return;
  }

  setLoading(true);
  setError(null);

  try {
    await sendMagic(email, selectedRole);
    router.push(
      `/auth/sent?email=${encodeURIComponent(email)}&role=${selectedRole}`
    );
  } catch (err: any) {
    setError(err.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
};
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("[AuthForm] Google login button clicked");

      // If an email is present, also send a magic link (your requirement)
      if (email && email.includes("@")) {
        console.log("[AuthForm] Sending magic link before Google OAuth", { email, selectedRole });
        await sendMagic(email, selectedRole);
      } else {
        // Still set role cookies so OAuth can use them
        setRoleCookies(selectedRole);
        console.log("[AuthForm] Set role cookies for OAuth", { selectedRole });
      }

      // Optionally still kick off your Google OAuth flow.
      // If you want ONLY magic-link on click, comment this out:
      console.log("[AuthForm] Initiating Google OAuth login");
      initiateOAuthLogin("google", "/components/auth");

      // router.push(
      //   `/auth/sent?email=${encodeURIComponent(email)}&role=${selectedRole}`
      // );
      console.log("[AuthForm] Google OAuth login initiated (should redirect)");
    } catch (error: any) {
      console.error("[AuthForm] Google login error:", error);
      setError(error.message || "Failed to initialize Google login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Left Column */}
      <div
        style={{
          flex: 1,
          background:
            "linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #C084FC 100%)",
          padding: "80px 60px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          color: "white",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ zIndex: 2, position: "relative" }}>
          <h1
            style={{
              fontSize: "48px",
              fontWeight: 600,
              lineHeight: 1.2,
              marginBottom: 20,
            }}
          >
            Learn and grow with help from world-class mentors
          </h1>
          <p
            style={{
              fontSize: 18,
              opacity: 0.9,
              lineHeight: 1.6,
              marginBottom: 40,
            }}
          >
            Build an epic career with expert mentors from all over the world,
            let&apos;s start today.
          </p>
        </div>

        <Image
          src="/student.png"
          alt="Student"
          width={300}
          height={300}
          style={{ position: "absolute", bottom: 50, right: 250 }}
        />
      </div>

      {/* Right Column */}
      <div
        style={{
          flex: 1,
          padding: "80px 60px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          backgroundColor: "#FAFAFA",
        }}
      >
        <div style={{ maxWidth: 400, margin: "0 auto", width: "100%" }}>
          <h2
            style={{
              fontSize: 32,
              fontWeight: 600,
              textAlign: "center",
              margin: "0 0 8px 0",
              color: "#1F2937",
            }}
          >
            New Here? Join Now — Or Sign In
          </h2>

          <p
            style={{
              textAlign: "center",
              color: "#6B7280",
              margin: "0 0 40px 0",
              fontSize: 16,
            }}
          >
            Goal-driven, long-term mentorship that delivers measurable growth.
          </p>

          {error && (
            <div
              style={{
                color: "#EF4444",
                fontSize: 14,
                marginBottom: 20,
                padding: 12,
                backgroundColor: "rgba(239, 68, 68, 0.1)",
                borderRadius: 8,
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          {/* Role Selection */}
          <div style={{ marginBottom: 32 }}>
            <p
              style={{
                fontSize: 14,
                color: "#6B7280",
                marginBottom: 12,
                textAlign: "center",
              }}
            >
              Please Select Login as
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => setSelectedRole("mentor")}
                style={{
                  flex: 1,
                  padding: "14px 24px",
                  border:
                    selectedRole === "mentor"
                      ? "2px solid #8B5CF6"
                      : "2px solid #E5E7EB",
                  borderRadius: 12,
                  background: selectedRole === "mentor" ? "#F3F4F6" : "white",
                  color: selectedRole === "mentor" ? "#8B5CF6" : "#6B7280",
                  fontWeight: 500,
                  cursor: "pointer",
                  fontSize: 16,
                }}
              >
                Mentor
              </button>
              <button
                type="button"
                onClick={() => setSelectedRole("student")}
                style={{
                  flex: 1,
                  padding: "14px 24px",
                  border:
                    selectedRole === "student"
                      ? "2px solid #8B5CF6"
                      : "2px solid #E5E7EB",
                  borderRadius: 12,
                  background: selectedRole === "student" ? "#F3F4F6" : "white",
                  color: selectedRole === "student" ? "#8B5CF6" : "#6B7280",
                  fontWeight: 500,
                  cursor: "pointer",
                  fontSize: 16,
                }}
              >
                Student
              </button>
            </div>
          </div>

          {/* Social Login */}
          <div style={{ marginBottom: 24 }}>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              style={{
                width: "100%",
                padding: 16,
                border: "1px solid #E5E7EB",
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                cursor: loading ? "not-allowed" : "pointer",
                backgroundColor: "white",
                fontSize: 16,
                fontWeight: 500,
                opacity: loading ? 0.6 : 1,
              }}
            >
              {/* Google Icon */}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M23.766 12.2764C23.766 11.4607 23.6999 10.6406 23.5588 9.83807H12.24V14.4591H18.7217C18.4528 15.9494 17.5885 17.2678 16.323 18.1056V21.1039H20.19C22.4608 19.0139 23.766 15.9274 23.766 12.2764Z" fill="#4285F4"/>
                <path d="M12.24 24.0008C15.4764 24.0008 18.2058 22.9382 20.1944 21.1039L16.3274 18.1055C15.2516 18.8375 13.8626 19.252 12.24 19.252C9.07376 19.252 6.39287 17.1399 5.4352 14.3003H1.44141V17.3912C3.50483 21.4434 7.67758 24.0008 12.24 24.0008Z" fill="#34A853"/>
                <path d="M5.43523 14.3003C5.20693 13.5681 5.07764 12.7954 5.07764 12.0008C5.07764 11.2063 5.20693 10.4336 5.43523 9.70132V6.61035H1.44141C0.557865 8.23835 0 10.0716 0 12.0008C0 13.9301 0.557865 15.7633 1.44141 17.3913L5.43523 14.3003Z" fill="#FBBC05"/>
                <path d="M12.24 4.74966C14.0217 4.74966 15.6257 5.36715 16.8581 6.54066L20.2764 3.12234C18.2058 1.18807 15.4764 0 12.24 0C7.67758 0 3.50483 2.55733 1.44141 6.61032L5.43521 9.70129C6.39287 6.86173 9.07376 4.74966 12.24 4.74966Z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </div>

          {/* Divider */}
          <div style={{ position: "relative", margin: "24px 0" }}>
            <div
              style={{
                position: "absolute",
                top: "50%",
                width: "100%",
                borderTop: "1px solid #E5E7EB",
              }}
            />
            <div
              style={{
                position: "relative",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  padding: "0 16px",
                  backgroundColor: "#FAFAFA",
                  color: "#6B7280",
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                OR
              </span>
            </div>
          </div>

          {/* Email Form */}
          <form onSubmit={handleEmailContinue}>
            <div style={{ marginBottom: 24 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  border: "1px solid #D1D5DB",
                  borderRadius: 8,
                  fontSize: 16,
                  outline: "none",
                  transition: "all 0.2s",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#8B5CF6";
                  e.currentTarget.style.boxShadow =
                    "0 0 0 3px rgba(139, 92, 246, 0.1)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#D1D5DB";
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>

            <button
              type="submit"
              // disabled={loading || !email}
              style={{
                width: "100%",
                padding: 16,
                backgroundColor: "#8B5CF6",
                color: "white",
                border: "none",
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 600,
                cursor: loading || !email ? "not-allowed" : "pointer",
                opacity: loading || !email ? 0.6 : 1,
                marginBottom: 24,
              }}
            >
              {loading ? "Processing..." : "Continue"}
            </button>
          </form>

          <p
            style={{
              fontSize: 12,
              color: "#6B7280",
              textAlign: "center",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            By continuing, you agree to the{" "}
            <a href="#" style={{ color: "#8B5CF6", textDecoration: "underline" }}>
              Terms of use
            </a>
            ,{" "}
            <a href="#" style={{ color: "#8B5CF6", textDecoration: "underline" }}>
              Privacy and Policy
            </a>{" "}
            Cloud OU.
          </p>
        </div>
      </div>
    </div>
  );
}
