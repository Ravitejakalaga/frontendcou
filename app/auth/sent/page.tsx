"use client";

import Image from "next/image";
import { FaInbox } from "react-icons/fa";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function InboxContent() {
  const searchParams = useSearchParams();
  const rawEmail = searchParams.get("email") || "";
  const email = rawEmail ? decodeURIComponent(rawEmail) : "your email";

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-inter overflow-hidden">
      {/* Left side with gradient background */}
      <section className="w-full md:w-1/2 px-6 md:px-20 py-8 md:py-16 flex flex-col justify-start bg-gradient-to-b from-[#8B5CF6] to-[#E9D8FF]">
        <h1 className="text-white font-extrabold text-2xl md:text-4xl leading-tight md:leading-[3.25rem] max-w-md mb-4 md:mb-6">
          Learn and grow with
          <br />
          help from world-class mentors
        </h1>
        <p className="text-white text-base md:text-lg max-w-md mb-8 md:mb-16 opacity-90 leading-relaxed">
          Build an epic career with expert mentors from all over the world, let's start today.
        </p>
        <div className="max-w-md w-full h-[200px] md:h-[400px] rounded-lg flex items-center justify-center text-xl font-semibold select-none">
          <Image
            src="/student.png"
            alt="Mentorship Illustration"
            width={200}
            height={150}
            className="object-contain md:w-[300px] md:h-[200px]"
          />
        </div>
      </section>

      {/* Right side white background */}
      <section className="w-full md:w-1/2 px-6 md:px-10 py-8 md:py-[150px] flex flex-col items-center bg-white text-center">
        <FaInbox className="text-3xl md:text-4xl text-gray-700 mb-6" />

        <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2">
          Check your inbox
        </h2>

        <p className="text-gray-500 text-sm max-w-xs mb-6 md:mb-8 leading-relaxed">
          We&apos;ve sent you a magic link to{" "}
          <span className="font-normal">{email}</span>.
          <br />
          Please click the link to confirm your address.
        </p>

        <hr className="border-gray-200 w-full max-w-md mb-6 md:mb-8" />

        <div className="flex justify-center items-center gap-6 max-w-md w-full text-gray-700 text-sm mb-6 md:mb-8">
          <a
            href="https://mail.google.com/mail/u/0/#inbox"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:underline touch-manipulation min-h-[44px] min-w-[44px] justify-center"
          >
            {/* Google G SVG */}
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              className="w-5 h-5"
              aria-label="Google G logo"
            >
              <g>
                <path
                  fill="#4285F4"
                  d="M19.6 10.23c0-.68-.06-1.36-.18-2H10v3.79h5.43c-.23 1.23-.93 2.27-1.98 2.97v2.47h3.2c1.87-1.72 2.95-4.26 2.95-7.23z"
                />
                <path
                  fill="#34A853"
                  d="M10 20c2.7 0 4.97-.89 6.63-2.41l-3.2-2.47c-.89.6-2.03.96-3.43.96-2.64 0-4.87-1.78-5.67-4.18H1.05v2.62C2.7 17.98 6.08 20 10 20z"
                />
                <path
                  fill="#FBBC05"
                  d="M4.33 12.9c-.2-.6-.32-1.23-.32-1.9s.12-1.3.32-1.9V6.48H1.05A9.96 9.96 0 0 0 0 10c0 1.62.39 3.16 1.05 4.52l3.28-2.62z"
                />
                <path
                  fill="#EA4335"
                  d="M10 3.96c1.47 0 2.79.51 3.83 1.51l2.87-2.87C14.97 1.07 12.7 0 10 0 6.08 0 2.7 2.02 1.05 5.48l3.28 2.62C5.13 5.74 7.36 3.96 10 3.96z"
                />
              </g>
            </svg>
            Open Gmail
          </a>
        </div>

        <p className="text-gray-400 text-xs max-w-xs mb-1">
          Can&apos;t find the email? Please check the spam folder.
        </p>
        <p className="text-gray-400 text-xs max-w-xs">
          Wrong Email?{" "}
          <a className="text-purple-700 underline" href="/auth">
            Please re-enter your email address.
          </a>
        </p>
      </section>
    </div>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <InboxContent />
    </Suspense>
  );
}
