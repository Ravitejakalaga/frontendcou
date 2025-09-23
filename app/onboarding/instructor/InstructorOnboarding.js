"use client";
import { useState, useEffect } from "react";
import { useOnboarding } from "../../../context/OnboardingContext";
import Image from "next/image";
import { supabase } from "../../../lib/supabase";
import AuthForm from "../../../components/auth/AuthForm";
import { api } from "../../../lib/api";
import { v4 as uuidv4 } from "uuid";

// Constants for dropdown options
const IT_ROLES = [
  "Software Engineer",
  "Senior Developer",
  "Tech Lead",
  "Solution Architect",
  "DevOps Engineer",
  "Data Scientist",
  "AI/ML Engineer",
  "Cloud Architect",
  "Security Expert",
  "Other",
];

const NON_IT_ROLES = [
  "Business Analyst",
  "Project Manager",
  "Product Manager",
  "Digital Marketing Expert",
  "Finance Professional",
  "HR Professional",
  "Operations Manager",
  "Management Consultant",
  "Other",
];

const TEACHING_ROLES = {
  IT: [
    { role: "Private Tutoring", description: "1-on-1 technical mentoring" },
    {
      role: "Corporate Training",
      description: "Technical workshops and training",
    },
    { role: "Software Engineer", description: "Hands-on coding mentorship" },
    { role: "Project Manager", description: "Project management coaching" },
    { role: "Architect", description: "System design and architecture" },
  ],
  NON_IT: [
    { role: "Private Tutoring", description: "Business skills coaching" },
    { role: "Corporate Training", description: "Professional development" },
    { role: "Domain Expert", description: "Specialized field training" },
    { role: "Project Manager", description: "Project management coaching" },
    { role: "Business Consultant", description: "Strategic consulting" },
  ],
};

const EXPERIENCE_LEVELS = [
  "Entry Level (1-3 years)",
  "Intermediate (3-5 years)",
  "Senior (5-8 years)",
  "Expert (8+ years)",
];

const TEACHING_INTERESTS = [
  { id: "tutoring", label: "Tutoring", color: "teal" },
  { id: "mentoring", label: "1-1 Mentoring | Career Advisor", color: "teal" },
  { id: "project_assistance", label: "1-1 Project Assistance", color: "teal" },
  { id: "mock_interviews", label: "Mock Interviews", color: "teal" },
  { id: "personal_brand", label: "Create your own brand", color: "teal" },
  { id: "content_creation", label: "Create Content and Sell", color: "teal" },
];

function Step1Form({ category }) {
  const { onboardingData, updateOnboardingData } = useOnboarding();
  const [formData, setFormData] = useState({
    category: category,
    experience: "",
    currentRole: "",
    teachingMode: "",
    expertiseType: "",
  });
  const [error, setError] = useState("");
  const [showTeachingMode, setShowTeachingMode] = useState(false);
  const [showExpertiseOptions, setShowExpertiseOptions] = useState(false);

  useEffect(() => {
    setFormData({
      category: category,
      experience: "",
      currentRole: "",
      teachingMode: "",
      expertiseType: "",
    });
    setShowTeachingMode(false);
    setShowExpertiseOptions(false);
  }, [category]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "currentRole" && value && formData.experience) {
      setShowTeachingMode(true);
    }

    if (error) setError("");
  };

  const handleTeachingMode = (mode) => {
    setFormData((prev) => ({ ...prev, teachingMode: mode }));
    setShowExpertiseOptions(true);
  };

  const handleSubmit = async (expertiseType) => {
    try {
      if (!formData.experience || !formData.currentRole) {
        setError("Please select both experience and current role");
        return;
      }

      if (!formData.teachingMode) {
        setError("Please select teaching mode (Full Time or Part Time)");
        return;
      }

      // Generate a random user_id
      const randomUserId = uuidv4();

      // Create instructor preferences according to table structure
      if (!supabase) {
        setError("Service unavailable. Please try again later.");
        return;
      }
      const { data: preferenceData, error: submitError } = await supabase
        .from("instructors_preferences")
        .insert({
          category: formData.category,
          years_experience: formData.experience,
          role_name: formData.currentRole,
          teaching_mode: formData.teachingMode,
          expertise_type: expertiseType,
          user_id: randomUserId,
        })
        .select()
        .single();

      if (submitError || !preferenceData) {
        throw submitError || new Error("Failed to create preferences");
      }

      // Update context with the new data including the random user_id
      updateOnboardingData({
        step: 2,
        preferenceId: preferenceData.id,
        userId: randomUserId,
        category: formData.category,
        experience: formData.experience,
        currentRole: formData.currentRole,
        teachingMode: formData.teachingMode,
        expertiseType: expertiseType,
      });
    } catch (err) {
      console.error("Error details:", err);
      setError("Failed to save preferences. Please try again.");
    }
  };

  const roles = category === "IT" ? IT_ROLES : NON_IT_ROLES;

  return (
    <div className="space-y-4 mt-4">
      <div>
        <h3 className="text-lg font-medium mb-4">About Yourself</h3>
        <div className="space-y-3">
          <div className="relative">
            <select
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              className="block w-full p-2 border rounded-md bg-white form-select"
              style={{
                WebkitAppearance: "none",
                MozAppearance: "none",
                appearance: "none",
                backgroundImage: "none",
              }}
            >
              <option value="">Select Experience</option>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
          {formData.experience && (
            <div className="relative">
              <select
                name="currentRole"
                value={formData.currentRole}
                onChange={handleChange}
                className="block w-full p-2 border rounded-md bg-white form-select"
                style={{
                  WebkitAppearance: "none",
                  MozAppearance: "none",
                  appearance: "none",
                  backgroundImage: "none",
                }}
              >
                <option value="">Current Role</option>
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      {showTeachingMode && (
        <div className="space-y-3">
          <button
            onClick={() => handleTeachingMode("FULL_TIME")}
            className={`w-full p-2 ${
              formData.teachingMode === "FULL_TIME"
                ? "bg-teal-700"
                : "bg-teal-600"
            } text-white rounded-md hover:bg-teal-700 transition-colors`}
          >
            Full Time
          </button>
          <button
            onClick={() => handleTeachingMode("PART_TIME")}
            className={`w-full p-2 ${
              formData.teachingMode === "PART_TIME"
                ? "bg-teal-700"
                : "bg-teal-600"
            } text-white rounded-md hover:bg-teal-700 transition-colors`}
          >
            Part Time
          </button>
        </div>
      )}

      {showExpertiseOptions && (
        <div className="space-y-3">
          {formData.category === "IT" ? (
            <>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSubmit("CODING")}
                  className="flex-1 p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
                >
                  Coding
                </button>
                <button
                  onClick={() => handleSubmit("NON_CODING")}
                  className="flex-1 p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
                >
                  Non Coding
                </button>
              </div>
              <button
                onClick={() => handleSubmit("NO_CODE_LOW_CODE")}
                className="w-full p-2 bg-purple-200 text-purple-700 rounded-md hover:bg-purple-300"
              >
                No Code Low Code
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleSubmit("LEADERSHIP")}
                className="w-full p-2 bg-purple-400 text-white rounded-md hover:bg-purple-500"
              >
                Leadership
              </button>
              <button
                onClick={() => handleSubmit("MANAGEMENT")}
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
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [experienceLevels, setExperienceLevels] = useState({});
  const [otherRoles, setOtherRoles] = useState({});
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [error, setError] = useState("");
  const [skillInput, setSkillInput] = useState("");

  const roles = [
    ...TEACHING_ROLES[category === "IT" ? "IT" : "NON_IT"],
    { role: "Other", description: "Add your own teaching role" },
  ];

  const handleRoleSelect = (role) => {
    const newSelectedRoles = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role];
    setSelectedRoles(newSelectedRoles);
  };

  const handleExperienceChange = (role, level) => {
    setExperienceLevels((prev) => ({
      ...prev,
      [role]: level,
    }));
  };

  const handleOtherRoleChange = (role, value) => {
    setOtherRoles((prev) => ({
      ...prev,
      [role]: value,
    }));
  };

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      setSelectedSkills((prev) => [...prev, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSelectedSkills((prev) =>
      prev.filter((skill) => skill !== skillToRemove)
    );
  };

  const handleSubmit = async () => {
    try {
      if (selectedRoles.length === 0) {
        setError("Please select at least one teaching role");
        return;
      }

      // Create role_type object in the required format
      const roleTypeObj = {};
      selectedRoles.forEach((role) => {
        const roleName =
          role === "Other"
            ? otherRoles[role]?.toLowerCase()
            : role.toLowerCase();
        const expLevel = experienceLevels[role] || "";
        if (roleName) {
          roleTypeObj[roleName] = expLevel;
        }
      });

      // Create instructor target roles according to table structure
      if (!supabase) {
        setError("Service unavailable. Please try again later.");
        return;
      }
      const { data, error: submitError } = await supabase
        .from("instructors_target_roles")
        .insert({
          instructor_preference_id: onboardingData.preferenceId,
          role_type: JSON.stringify(roleTypeObj), // Convert to text
          selected_skills: selectedSkills.join(","), // Convert array to comma-separated text
          interests: "", // Will be set in step 3
          chat_message: "", // Will be set in step 3
          user_id: String(onboardingData.userId), // Ensure user_id is string
        })
        .select();

      if (submitError) {
        console.error("Error details:", submitError);
        throw new Error(submitError.message);
      }

      // Move to next step
      updateOnboardingData({
        step: 3,
        selectedRoles,
        experienceLevels,
        otherRoles,
        selectedSkills,
      });
    } catch (error) {
      console.error("Error saving target roles:", error);
      setError("Failed to save roles. Please try again.");
    }
  };

  return (
    <div className="space-y-6 overflow-visible">
      <h3 className="text-lg font-medium mb-4">Prior Roles</h3>

      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      <div className="space-y-4 overflow-visible">
        {roles.map(({ role, description }) => (
          <div key={role} className="space-y-2">
            <div className="flex items-center gap-4">
              <button
                onClick={() => handleRoleSelect(role)}
                className={`flex-1 p-2 ${
                  selectedRoles.includes(role)
                    ? "bg-purple-600"
                    : "bg-purple-400"
                } text-white rounded-md hover:bg-purple-500`}
              >
                {role}
              </button>
              {selectedRoles.includes(role) && (
                <div className="relative inline-block w-52">
                  <select
                    value={experienceLevels[role] || ""}
                    onChange={(e) =>
                      handleExperienceChange(role, e.target.value)
                    }
                    className="w-full p-2 border rounded-md bg-white"
                  >
                    <option value="">Select Experience</option>
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {selectedRoles.includes(role) && role === "Other" && (
                <input
                  type="text"
                  value={otherRoles[role] || ""}
                  onChange={(e) => handleOtherRoleChange(role, e.target.value)}
                  placeholder="Enter role name"
                  className="flex-1 p-2 border rounded-md"
                />
              )}
            </div>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        ))}
      </div>

      {/* Add Skills Section */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Add Your Teaching Skills
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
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
        {selectedSkills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {selectedSkills.map((skill, index) => (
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

      {/* Continue Button */}
      <div className="pt-6 mt-8 border-t border-gray-200">
        <button
          onClick={handleSubmit}
          className="w-full p-3 bg-rose-500 text-white rounded-md hover:bg-rose-600 transition-colors font-medium"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

function Step3Form({ onSuccess }) {
  const { onboardingData } = useOnboarding();
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [chatMessage, setChatMessage] = useState("");
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleInterestSelection = async (interest) => {
    try {
      const newInterests = selectedInterests.includes(interest)
        ? selectedInterests.filter((i) => i !== interest)
        : [...selectedInterests, interest];

      setSelectedInterests(newInterests);

      // Get the interest labels
      const interestLabels = newInterests
        .map((id) => TEACHING_INTERESTS.find((item) => item.id === id)?.label)
        .filter(Boolean);

      // Update instructor target roles with new interests
      if (!supabase) {
        setError("Service unavailable. Please try again later.");
        return;
      }
      const { error: updateError } = await supabase
        .from("instructors_target_roles")
        .update({
          interests: interestLabels.join(","), // Convert array to comma-separated text
          chat_message: chatMessage?.trim() || "",
        })
        .eq("instructor_preference_id", onboardingData.preferenceId)
        .select();

      if (updateError) {
        console.error("Error details:", updateError);
        throw new Error(updateError.message || "Failed to update interests");
      }
    } catch (error) {
      console.error("Error saving interests:", error);
      setError("Failed to save interests. Please try again.");
    }
  };

  const handleFinish = async () => {
    try {
      if (
        selectedInterests.length > 0 ||
        (chatMessage.trim() && chatMessage !== "Not Sure! Chat with us..")
      ) {
        const interestLabels = selectedInterests
          .map((id) => TEACHING_INTERESTS.find((item) => item.id === id)?.label)
          .filter(Boolean);

        // Update existing instructor target roles record
        if (!supabase) {
          setError("Service unavailable. Please try again later.");
          return;
        }
        const { data, error: submitError } = await supabase
          .from("instructors_target_roles")
          .update({
            interests: interestLabels.join(","), // Convert array to comma-separated text
            chat_message:
              chatMessage?.trim() === "Not Sure! Chat with us.."
                ? ""
                : chatMessage?.trim() || "",
          })
          .eq("instructor_preference_id", onboardingData.preferenceId)
          .select();

        if (submitError) {
          console.error("Error details:", submitError);
          throw new Error(
            submitError.message || "Failed to complete onboarding"
          );
        }

        console.log("Successfully completed onboarding");
      }

      // Set success states
      onSuccess(true);
      setShowSuccess(true);

      // Wait 4 seconds before redirecting
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 4000);
    } catch (error) {
      console.error("Error completing onboarding:", error);
      setError(
        error.message || "Failed to complete registration. Please try again."
      );
      onSuccess(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="text-center mt-8">
        <div className="mb-6">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
            <svg
              className="h-6 w-6 text-green-600"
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
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Registration Successful!
        </h2>
        <p className="text-gray-600 mb-8">
          Thank you for registering. Redirecting you to the home page...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium">Select Your Interests</h3>
        <a
          href="/"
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
          <span>Home</span>
        </a>
      </div>

      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded-md">
          {error}
        </div>
      )}

      {TEACHING_INTERESTS.map((interest) => (
        <button
          key={interest.id}
          onClick={() => handleInterestSelection(interest.id)}
          className={`w-full p-2 ${
            selectedInterests.includes(interest.id)
              ? "bg-teal-700"
              : "bg-teal-600"
          } text-white rounded-md hover:bg-teal-700 transition-colors`}
        >
          {interest.label}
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
  return `/instructor_quote${step}.png`;
};

const getStepBackground = (step) => {
  switch (step) {
    case 1:
      return "from-teal-500 to-teal-600";
    case 2:
      return "from-purple-500 to-purple-600";
    case 3:
      return "from-[#c5e515] to-[#a4bd11]";
    default:
      return "from-gray-500 to-gray-600";
  }
};

function InstructorOnboardingContent() {
  const { onboardingData, updateOnboardingData } = useOnboarding();
  const [selectedCategory, setSelectedCategory] = useState("IT");
  const [isSuccess, setIsSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    updateOnboardingData({
      step: 1,
      category,
      personalInfo: {},
      preferences: {},
      profileId: null,
      expertiseType: "",
      selectedRoles: [],
      experienceLevels: {},
    });
  };

  const handleSuccess = (value) => {
    setIsSuccess(value);
  };

  const renderStepContent = () => {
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

  return (
    <div className="h-screen bg-gray-50">
      <div className="flex h-full">
        {/* Left Side - IT/Non-IT Selection */}
        <div className="w-20 bg-white border-r">
          <button
            onClick={() => handleCategoryChange("IT")}
            className={`h-1/2 w-full border-b p-4 flex items-center justify-center transition-colors
              ${
                selectedCategory === "IT"
                  ? "bg-teal-600 text-white"
                  : "bg-white text-gray-600 hover:bg-teal-50"
              }`}
          >
            IT
          </button>
          <button
            onClick={() => handleCategoryChange("NON_IT")}
            className={`h-1/2 w-full p-4 flex items-center justify-center transition-colors
              ${
                selectedCategory === "NON_IT"
                  ? "bg-teal-600 text-white"
                  : "bg-white text-gray-600 hover:bg-teal-50"
              }`}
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
                <h1 className="text-3xl font-bold text-gray-900">
                  Find what's right for you
                </h1>
                <p className="mt-2 text-gray-600">
                  Answer 3 quick sections to get recommendations
                </p>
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
                          ${
                            onboardingData.step > step ||
                            (step === 3 && isSuccess)
                              ? "bg-teal-600 text-white"
                              : onboardingData.step === step
                              ? "bg-teal-600 text-white"
                              : "bg-gray-200 text-gray-600"
                          }`}
                      >
                        {onboardingData.step > step ||
                        (step === 3 && isSuccess) ? (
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
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        ) : (
                          step
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Form Content - Shifted right to accommodate step numbers */}
                <div className="pl-16">{renderStepContent()}</div>
              </div>
            </div>
          </div>

          {/* Auth Form Side */}
          <div className="hidden lg:block lg:w-1/2 bg-white p-8 border-l">
            <div className="h-full flex items-center justify-center">
              <div className="w-full max-w-md">
                <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
                  {onboardingData.step === 1
                    ? "Become an Instructor!"
                    : onboardingData.step === 2
                    ? "Create Your Account"
                    : "Complete Your Profile"}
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

export default InstructorOnboardingContent;
