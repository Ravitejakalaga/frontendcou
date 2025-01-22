'use client';
import { useState } from 'react';
import { useOnboarding } from '../../context/OnboardingContext';
import { api } from '../../lib/api';

export default function InstructorPreferencesForm() {
  const { onboardingData, updateOnboardingData } = useOnboarding();
  const [skills, setSkills] = useState([{ skill: '', level: '' }]);
  const [teachingStyle, setTeachingStyle] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleAddSkill = () => {
    setSkills([...skills, { skill: '', level: '' }]);
  };

  const handleRemoveSkill = (index) => {
    const newSkills = skills.filter((_, i) => i !== index);
    setSkills(newSkills);
  };

  const handleSkillChange = (index, field, value) => {
    const newSkills = [...skills];
    newSkills[index] = { ...newSkills[index], [field]: value };
    setSkills(newSkills);
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      // Filter out empty skills
      const validSkills = skills.filter(s => s.skill.trim() !== '' && s.level !== '');

      const preferences = {
        teaching_style: teachingStyle,
        skills: validSkills
      };

      await api.updateInstructorPreferences(onboardingData.profileId, preferences);

      // Update context and move to next step
      updateOnboardingData({
        skills: validSkills,
        teachingStyle,
        step: 3
      });
    } catch (error) {
      console.error('Error saving data:', error);
      setSubmitError(error.message || 'Failed to save data. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrevious = () => {
    updateOnboardingData({ step: 1 });
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Skills & Teaching Style</h2>
        <p className="mt-2 text-gray-600">Tell us about your expertise and how you teach</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {submitError && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
            {submitError}
          </div>
        )}

        <div className="bg-white rounded-lg">
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Teaching Style:</h3>
            <select
              value={teachingStyle}
              onChange={(e) => setTeachingStyle(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-rose-500 focus:border-rose-500"
              required
            >
              <option value="">Select your teaching style</option>
              <option value="interactive">Interactive & Engaging</option>
              <option value="structured">Structured & Methodical</option>
              <option value="practical">Practical & Hands-on</option>
              <option value="adaptive">Adaptive & Flexible</option>
            </select>
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-6">Your Skills & Expertise:</h3>
          
          <div className="space-y-4">
            {skills.map((item, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={item.skill}
                    onChange={(e) => handleSkillChange(index, 'skill', e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-rose-500 focus:border-rose-500"
                    placeholder="Enter a skill you can teach (e.g., Python, Mathematics, Physics)"
                    required
                  />
                </div>
                <div className="flex-1">
                  <select
                    value={item.level}
                    onChange={(e) => handleSkillChange(index, 'level', e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-rose-500 focus:border-rose-500"
                    required
                  >
                    <option value="">Select Proficiency Level</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                {skills.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(index)}
                    className="mt-1 p-2 text-gray-400 hover:text-red-500"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddSkill}
              className="mt-4 text-sm text-rose-600 hover:text-rose-700 font-medium"
            >
              + Add Another Skill
            </button>
          </div>
        </div>

        <div className="flex justify-between pt-6">
          <button
            type="button"
            onClick={handlePrevious}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Previous Step
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className={`px-6 py-2 bg-rose-500 text-white rounded-md hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 ${
              isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting ? 'Saving...' : 'Next Step'}
          </button>
        </div>
      </form>
    </div>
  );
} 