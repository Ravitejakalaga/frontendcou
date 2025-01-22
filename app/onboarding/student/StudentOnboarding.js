'use client';
import { useState, useEffect } from 'react';
import { useOnboarding } from '../../../context/OnboardingContext';
import StepNavigation from '../../../components/common/StepNavigation';
import Image from 'next/image';
import { supabase } from '../../../lib/supabase';
import AuthForm from '../../../components/auth/AuthForm';
import { api } from '../../../lib/api';

const IT_ROLES = [
  'Student',
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'DevOps Engineer',
  'Data Scientist',
  'Product Manager',
  'QA Engineer',
  'Other'
];

const NON_IT_ROLES = [
  'Student',
  'Business Analyst',
  'Project Manager',
  'Marketing Professional',
  'Sales Professional',
  'HR Professional',
  'Operations Manager',
  'Finance Professional',
  'Other'
];

const TARGET_ROLES_IT = [
  'AI Engineer',
  'ML Engineer',
  'Data Scientist',
  'Cloud Architect',
  'DevOps Engineer',
  'Full Stack Developer',
  'Blockchain Developer',
  'Security Engineer'
];

const TARGET_ROLES_NON_IT = [
  'Digital Marketing Manager',
  'Product Owner',
  'Business Intelligence Analyst',
  'Data Analyst',
  'Project Manager',
  'Scrum Master'
];

function Step1Form({ category }) {
  const { onboardingData, updateOnboardingData, user, isAuthenticated, loading, checkAuthentication } = useOnboarding();
  const [formData, setFormData] = useState({
    category: category,
    experience: '',
    currentRole: '',
    purpose: '',
    codingPreference: ''
  });
  const [error, setError] = useState('');
  const [showPurposeButtons, setShowPurposeButtons] = useState(false);
  const [showCodingOptions, setShowCodingOptions] = useState(false);

  useEffect(() => {
    setFormData({
      category: category,
      experience: '',
      currentRole: '',
      purpose: '',
      codingPreference: ''
    });
    setShowPurposeButtons(false);
    setShowCodingOptions(false);
  }, [category]);

  // Add effect to check user data
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      setError('Please sign in to continue');
    }
  }, [loading, isAuthenticated]);

  // Add effect to check for provider_user_id
  useEffect(() => {
    if (user && !user.provider_user_id) {
      console.log('Missing provider_user_id, rechecking auth...');
      checkAuthentication();
    }
  }, [user, checkAuthentication]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Show purpose buttons only when both experience and role are selected
    if (name === 'currentRole' && value && formData.experience) {
      setShowPurposeButtons(true);
    }
    
    if (error) setError('');
  };

  const handleSubmit = async (codingPreference) => {
    try {
      if (!user) {
        console.error('No user found');
        setError('Please sign in to continue');
        return;
      }

      if (!user.provider_user_id) {
        console.error('Missing provider_user_id, current user:', user);
        // Try to refresh auth state
        await checkAuthentication();
        setError('Unable to verify your account. Please try signing out and back in.');
        return;
      }

      if (!formData.experience || !formData.currentRole || !formData.purpose) {
        setError('Please fill in all required fields');
        return;
      }

      console.log('Creating student profile with user:', user);

      const profile = await api.createStudentProfile({
        user_id: user.provider_user_id,
        category: formData.category,
        experience: formData.experience,
        current_role: formData.currentRole,
        purpose: formData.purpose,
        coding_preference: codingPreference
      });

      console.log('Successfully created student profile:', profile);

      // Update context with the new data
      updateOnboardingData({
        step: 2,
        preferenceId: profile.id,
        category: formData.category,
        experience: formData.experience,
        currentRole: formData.currentRole,
        purpose: formData.purpose,
        codingPreference
      });
    } catch (err) {
      console.error('Error details:', err);
      const errorMessage = err.message?.includes('User not found') 
        ? 'Unable to find your user account. Please try signing out and back in.'
        : err.message?.includes('Failed to create')
        ? 'Failed to create profile. Please try again.'
        : err.message || 'An unexpected error occurred. Please try again.';
      setError(errorMessage);
    }
  };

  const handlePurposeSelection = (purpose) => {
    setFormData(prev => ({ ...prev, purpose }));
    setShowCodingOptions(true);
  };

  return (
    <div className="space-y-6 mt-8">
      <div>
        <h3 className="text-lg font-medium mb-6">About Yourself</h3>
        <div className="space-y-4">
          <div className="relative">
            <select 
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              className="block w-full p-2 border rounded-md bg-white form-select"
              style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundImage: 'none' }}
            >
              <option value="">Select Experience</option>
              <option value="0">0 years</option>
              <option value="1-2">1-2 years</option>
              <option value="2-3">2-3 years</option>
              <option value="3-5">3-5 years</option>
              <option value="5-10">5-10 years</option>
              <option value="10+">10+ years</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          {formData.experience && (
            <div className="relative">
              <select
                name="currentRole"
                value={formData.currentRole}
                onChange={handleChange}
                className="block w-full p-2 border rounded-md bg-white form-select"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none', backgroundImage: 'none' }}
              >
                <option value="">Current Role</option>
                {(category === 'IT' ? IT_ROLES : NON_IT_ROLES).map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      {showPurposeButtons && (
        <div className="space-y-4">
          <button 
            onClick={() => handlePurposeSelection('JOB')}
            className={`w-full p-2 ${
              formData.purpose === 'JOB' ? 'bg-teal-700' : 'bg-teal-600'
            } text-white rounded-md hover:bg-teal-700 transition-colors`}
          >
            I need a job
          </button>
          <button 
            onClick={() => handlePurposeSelection('CAREER_GROWTH')}
            className={`w-full p-2 ${
              formData.purpose === 'CAREER_GROWTH' ? 'bg-teal-700' : 'bg-teal-600'
            } text-white rounded-md hover:bg-teal-700 transition-colors`}
          >
            Better Salary / Career
          </button>
        </div>
      )}

      {showCodingOptions && (
        <div className="space-y-4">
          {category === 'IT' ? (
            <>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleSubmit('CODING')}
                  className="flex-1 p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
                >
                  Coding
                </button>
                <button 
                  onClick={() => handleSubmit('NON_CODING')}
                  className="flex-1 p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
                >
                  Non Coding
                </button>
              </div>
              <button 
                onClick={() => handleSubmit('NO_CODE_LOW_CODE')}
                className="w-full p-2 bg-purple-200 text-purple-700 rounded-md hover:bg-purple-300"
              >
                No Code Low Code
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => handleSubmit('LEADERSHIP')}
                className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
              >
                Leadership
              </button>
              <button 
                onClick={() => handleSubmit('MANAGEMENT')}
                className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
              >
                Management
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Step2Form({ category }) {
  const { onboardingData, updateOnboardingData } = useOnboarding();
  const [formData, setFormData] = useState({
    targetRole: '',
    isGuided: false,
    selectedSkills: [],
    otherRole: ''
  });
  const [error, setError] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const handleSubmit = async (role = null) => {
    try {
      console.log('Starting handleSubmit with role:', role);
      console.log('Current formData:', formData);
      console.log('Current onboardingData:', onboardingData);

      if (!role && !formData.targetRole && !formData.isGuided && !formData.otherRole) {
        setError('Please either select a target role or choose the guided path');
        return;
      }

      if (!onboardingData.preferenceId) {
        console.error('Missing preferenceId in onboardingData:', onboardingData);
        setError('Missing preference ID. Please complete step 1 first.');
        return;
      }

      // Use otherRole if selected
      const finalRole = role || (formData.targetRole === 'Other' ? formData.otherRole : formData.targetRole);

      if (!finalRole) {
        setError('Please select a target role');
        return;
      }

      // Ensure selected_skills is an array of strings
      const selectedSkills = Array.isArray(formData.selectedSkills) 
        ? formData.selectedSkills.map(skill => String(skill).trim()).filter(Boolean)
        : [];

      const requestData = {
        learner_preference_id: onboardingData.preferenceId,
        target_role: String(finalRole).trim(),
        is_guided_path: Boolean(formData.isGuided),
        selected_skills: selectedSkills
      };

      console.log('Submitting target role with data:', requestData);

      const data = await api.createLearnerTargetRole(requestData);

      console.log('Successfully saved target role:', data);

      // Only update the context if the API call was successful
      updateOnboardingData({
        step: 3,
        targetRole: finalRole,
        isGuided: Boolean(formData.isGuided),
        selectedSkills: selectedSkills
      });
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      console.error('Error stack:', error.stack);
      // Show a more user-friendly error message
      const errorMessage = error.message && error.message.includes('Server error:')
        ? error.message
        : 'Failed to save career path. Please try again.';
      setError(errorMessage);
    }
  };

  const handleTargetRoleSelect = () => {
    if (!formData.targetRole) {
      setError('Please select a target role');
      return;
    }

    if (formData.targetRole === 'Other' && !formData.otherRole) {
      setError('Please enter your target role');
      return;
    }

    handleSubmit();
  };

  const handleRoleChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, targetRole: value }));
    setShowOtherInput(value === 'Other');
    setError('');
  };

  const targetRoles = [
    ...(category === 'IT' ? TARGET_ROLES_IT : TARGET_ROLES_NON_IT),
    'Other'
  ];

  const showAIOptions = category === 'IT';

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      setFormData(prev => ({
        ...prev,
        selectedSkills: [...prev.selectedSkills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      selectedSkills: prev.selectedSkills.filter(skill => skill !== skillToRemove)
    }));
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      <div className="pb-8 border-b border-gray-200">
        <button 
          onClick={() => {
            setShowSuggestions(false);
            setFormData(prev => ({ ...prev, isGuided: false }));
          }}
          className="w-full p-2 bg-teal-600 text-white rounded-md mb-4"
        >
          I know, I want to become
        </button>
        {!showSuggestions && (
          <div className="space-y-4">
            <select
              value={formData.targetRole}
              onChange={handleRoleChange}
              className="w-full p-2 border rounded-md"
            >
              <option value="">Target Role</option>
              {targetRoles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>

            {showOtherInput && (
              <input
                type="text"
                value={formData.otherRole}
                onChange={(e) => setFormData(prev => ({ ...prev, otherRole: e.target.value }))}
                placeholder="Enter your target role"
                className="w-full p-2 border rounded-md"
              />
            )}

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Add Required Skills
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                  placeholder="Enter a skill"
                  className="flex-1 p-2 border rounded-md"
                />
                <button
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
                >
                  Add
                </button>
              </div>
              {formData.selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.selectedSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 bg-teal-100 text-teal-700 rounded"
                    >
                      {skill}
                      <button
                        onClick={() => handleRemoveSkill(skill)}
                        className="ml-1 text-teal-600 hover:text-teal-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleTargetRoleSelect}
              className="w-full p-2 bg-rose-500 text-white rounded-md hover:bg-rose-600 transition-colors"
            >
              Continue
            </button>
          </div>
        )}
      </div>

      <div className="pt-4">
        <button 
          onClick={() => {
            setShowSuggestions(true);
            setFormData(prev => ({ ...prev, isGuided: true, targetRole: '' }));
          }}
          className="w-full p-2 bg-teal-600 text-white rounded-md mb-4"
        >
          I am not sure, guide me for 2025 and beyond
        </button>

        <button 
          onClick={() => {
            setShowSuggestions(true);
            setFormData(prev => ({ ...prev, purpose: 'LEARNING', targetRole: '' }));
          }}
          className="w-full p-2 bg-teal-600 text-white rounded-md"
        >
          Learn for fun
        </button>

        {showSuggestions && showAIOptions && (
          <div className="space-y-2">
            <button 
              onClick={() => handleSubmit('AI_PROMPT_ENGINEER')}
              className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
            >
              AI: Prompt Engineer
            </button>
            <button 
              onClick={() => handleSubmit('GEN_AI_ENGINEER')}
              className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
            >
              Gen AI Engineer
            </button>
            <button 
              onClick={() => handleSubmit('MLOPS_ENGINEER')}
              className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
            >
              MLOps Engineer
            </button>
          </div>
        )}

        {showSuggestions && !showAIOptions && (
          <div className="space-y-2">
            <button 
              onClick={() => handleSubmit('DIGITAL_MARKETING_SPECIALIST')}
              className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
            >
              Digital Marketing Specialist
            </button>
            <button 
              onClick={() => handleSubmit('BUSINESS_ANALYST')}
              className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
            >
              Business Analyst
            </button>
            <button 
              onClick={() => handleSubmit('PROJECT_MANAGER')}
              className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
            >
              Project Manager
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Step3Form({ onSuccess }) {
  const { onboardingData } = useOnboarding();
  const [error, setError] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const navigationLinks = [
    {
      id: 'trending',
      label: 'Trending Courses 2025',
      href: '/'
    },
    {
      id: 'demanding',
      label: 'Most Demanding Job Roles',
      href: '/'
    },
    {
      id: 'high_paying',
      label: 'Highly Paid Job Roles',
      href: '/'
    },
    {
      id: 'leadership',
      label: 'Leadership Courses',
      href: '/'
    },
    {
      id: 'interview',
      label: 'Interview Q&A',
      href: '/'
    }
  ];

  const handleNavigation = (href) => {
    window.location.href = href;
  };

  const handleFinish = async () => {
    try {
      // Set success states
      onSuccess(true);
      setShowSuccess(true);
      
      // Wait 4 seconds before redirecting
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 4000);
    } catch (err) {
      console.error('Error completing onboarding:', err);
      setError('Failed to complete. Please try again.');
      onSuccess(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="text-center mt-8">
        <div className="mb-6">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Registration Successful!</h2>
        <p className="text-gray-600 mb-8">
          Thank you for registering. Redirecting you to the dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Navigation</h3>
        <a 
          href="/dashboard"
          className="text-teal-600 hover:text-teal-700 flex items-center gap-2 text-sm font-medium"
        >
          <svg 
            className="w-4 h-4" 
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
          <span>Dashboard</span>
        </a>
      </div>

      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      {navigationLinks.map(link => (
        <button 
          key={link.id}
          onClick={() => handleNavigation(link.href)}
          className="w-full p-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors"
        >
          {link.label}
        </button>
      ))}

      {/* Chat input box */}
      <div className="flex items-center gap-2 p-2 border rounded-md bg-white">
        <input
          type="text"
          value={chatMessage}
          onChange={(e) => setChatMessage(e.target.value)}
          placeholder="Not Sure! Chat with us.."
          className="flex-1 outline-none text-gray-600"
        />
        <span className="text-gray-400">✈️</span>
      </div>

      <div className="pt-8 mt-8 border-t border-gray-200">
        <button
          onClick={handleFinish}
          className="w-full p-3 bg-rose-500 text-white rounded-md hover:bg-rose-600 transition-colors font-medium"
        >
          Finish
        </button>
      </div>
    </div>
  );
}

const getStepImage = (step) => {
  return `/learner_quote${step}.png`;
};

const getStepBackground = (step) => {
  switch (step) {
    case 1:
      return 'from-teal-500 to-teal-600';
    case 2:
      return 'from-purple-500 to-purple-600';
    case 3:
      return 'from-[#c5e515] to-[#a4bd11]';
    default:
      return 'from-gray-500 to-gray-600';
  }
};

function StudentOnboardingContent() {
  const { onboardingData, updateOnboardingData, loading, isAuthenticated, user } = useOnboarding();
  const [selectedCategory, setSelectedCategory] = useState('IT');
  const [isSuccess, setIsSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // If not authenticated, show loading or redirect
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-teal-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null; // The context will handle redirection
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    updateOnboardingData({
      step: 1,
      category,
      personalInfo: {},
      preferences: {},
      profileId: null,
      codingPreference: '',
      purpose: '',
      targetRole: '',
      selectedSkills: []
    });
  };

  const handleSuccess = (value) => {
    setIsSuccess(value);
  };

  const renderStepContent = () => {
    if (!mounted) return null;

    switch (onboardingData.step) {
      case 1:
        return <Step1Form category={selectedCategory} />;
      case 2:
        return <Step2Form category={selectedCategory} />;
      case 3:
        return <Step3Form onSuccess={handleSuccess} />;
      default:
        return null;
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="h-screen bg-gray-50" suppressHydrationWarning>
      <div className="flex h-full">
        {/* Left Side - IT/Non-IT Selection */}
        <div className="w-20 bg-white border-r">
          <button
            onClick={() => handleCategoryChange('IT')}
            className={`h-1/2 w-full border-b p-2 flex items-center justify-center transition-colors text-sm
              ${selectedCategory === 'IT' 
                ? 'bg-teal-600 text-white' 
                : 'bg-white text-gray-600 hover:bg-teal-50'}`}
          >
            IT
          </button>
          <button
            onClick={() => handleCategoryChange('NON_IT')}
            className={`h-1/2 w-full p-2 flex items-center justify-center transition-colors text-sm
              ${selectedCategory === 'NON_IT' 
                ? 'bg-teal-600 text-white' 
                : 'bg-white text-gray-600 hover:bg-teal-50'}`}
          >
            Non IT
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Form Side - Updated Design */}
          <div className="w-full lg:w-1/2 bg-white p-6">
            <div className="max-w-2xl mx-auto relative">
              {/* Home Button */}
              <div className="absolute right-0 top-0">
                <a 
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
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
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                  <span>Dashboard</span>
                </a>
              </div>

              <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Find what's right for you</h1>
                <p className="mt-2 text-gray-600">Answer 3 quick sections to get recommendations</p>
              </div>

              {/* Vertical Steps */}
              <div className="relative">
                {/* Step Numbers */}
                <div className="absolute left-0 top-0 h-full">
                  <div className="flex flex-col items-center">
                    {[1, 2, 3].map((step) => (
                      <div 
                        key={step}
                        className={`w-8 h-8 rounded-full flex items-center justify-center mb-24 
                          ${(onboardingData.step > step || (step === 3 && isSuccess)) ? 'bg-teal-600 text-white' : 
                            onboardingData.step === step ? 'bg-teal-600 text-white' : 
                            'bg-gray-200 text-gray-600'}`}
                      >
                        {(onboardingData.step > step || (step === 3 && isSuccess)) ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          step
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Content - Shifted right to accommodate step numbers */}
                <div className="pl-16">
                  {renderStepContent()}
                </div>
              </div>
            </div>
          </div>

          {/* Auth Form Side */}
          <div className="hidden lg:block lg:w-1/2 bg-white p-8 border-l">
            <div className="h-full flex items-center justify-center">
              <div className="w-full max-w-md">
                <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                  {onboardingData.step === 1 ? 'Join Us Today!' : 
                   onboardingData.step === 2 ? 'Create Your Account' :
                   'Complete Your Profile'}
                </h2>
                <AuthForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentOnboardingContent; 