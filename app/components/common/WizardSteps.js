'use client';

export default function WizardSteps({ currentStep, totalSteps = 3 }) {
  return (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {[...Array(totalSteps)].map((_, index) => (
        <div key={index} className="flex items-center">
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center text-sm
            ${index + 1 === currentStep 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-200 text-gray-600'}
          `}>
            {index + 1}
          </div>
          {index < totalSteps - 1 && (
            <div className="w-16 h-[2px] bg-gray-200 mx-2" />
          )}
        </div>
      ))}
    </div>
  );
} 