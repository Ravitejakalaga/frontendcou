"use client";
import Link from "next/link";

export default function StepNavigation({ currentStep, isCompleted = false }) {
  const steps = [
    { id: 1, title: "Step 1: As of today" },
    { id: 2, title: "Step 2: Upskill" },
    { id: 3, title: "Step 3: Navigation" },
  ];

  return (
    <div className="mb-12">
      {/* Home Link - Made icon bigger */}
      <div className="flex justify-end mb-4">
        <Link
          href="/"
          className="text-teal-600 hover:text-teal-700 flex items-center gap-2 text-sm font-medium"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
          <span>Home</span>
        </Link>
      </div>

      {/* Updated Steps Navigation */}
      <div className="relative">
        <div className="flex justify-between items-center px-8">
          {steps.map((step, index) => {
            const isStepCompleted =
              currentStep > step.id || (step.id === 3 && isCompleted);
            const isCurrent = currentStep === step.id;

            return (
              <div
                key={step.id}
                className="flex flex-col items-center relative z-10"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center
                  ${isStepCompleted ? "bg-[#c5e515]" : ""}
                  ${
                    isCurrent && !isStepCompleted
                      ? "border-2 border-[#c5e515] bg-white"
                      : ""
                  }
                  ${!isStepCompleted && !isCurrent ? "bg-gray-200" : ""}`}
                >
                  {isStepCompleted ? (
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    <span
                      className={`text-sm ${
                        isCurrent ? "text-[#c5e515]" : "text-gray-400"
                      }`}
                    >
                      {step.id}
                    </span>
                  )}
                </div>
                <div className="text-center mt-2">
                  <span
                    className={`text-xs ${
                      isStepCompleted || isCurrent
                        ? "text-[#c5e515]"
                        : "text-gray-300"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Connecting line - Modified to show progress */}
        <div className="absolute top-4 left-0 w-full z-0">
          <div className="mx-auto w-[calc(100%-160px)] h-[0.5px] bg-gray-200">
            <div
              className="h-full bg-[#c5e515] transition-all duration-300"
              style={{
                width: isCompleted
                  ? "100%"
                  : currentStep === 3
                  ? "50%"
                  : currentStep > 1
                  ? "50%"
                  : "0%",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
