import React from 'react';

const StepNavigation = ({ currentStep }) => {
  const steps = [
    { number: 1, label: 'STEP 1' },
    { number: 2, label: 'STEP 2' }
  ];

  return (
    <div className="relative">
      <div className="flex justify-between items-center px-8">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isCurrent = currentStep === step.number;
          
          return (
            <div key={step.number} className="flex flex-col items-center relative z-10">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center
                ${isCompleted || isCurrent ? 'bg-[#c5e515]' : 'bg-gray-200'}`}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className={`text-xs ${isCurrent ? 'text-white' : 'text-gray-400'}`}>
                    {step.number}
                  </span>
                )}
              </div>
              <div className="text-center mt-1">
                <span className={`text-xs ${isCompleted || isCurrent ? 'text-[#c5e515]' : 'text-gray-300'}`}>
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Connecting line */}
      <div className="absolute top-3 left-0 w-full z-0 px-8">
        <div className="w-full h-[0.5px] bg-gray-200">
          <div 
            className="h-full bg-[#c5e515] transition-all duration-300" 
            style={{ 
              width: currentStep > 1 ? '100%' : '0%'
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default StepNavigation; 