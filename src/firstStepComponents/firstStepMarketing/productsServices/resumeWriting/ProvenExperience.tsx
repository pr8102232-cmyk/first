import React from 'react';
import { Check } from 'lucide-react';

const ProvenExperience: React.FC = () => {
  const achievements = [
    '350+ candidates across industries and experience levels',
    'Create 500+ customized resumes',
    'Support candidates interviewing and securing roles at top companies',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 text-center font-['Geologica']">
          Proven Experience, Real Impact
        </h2>
        
        <p className="text-lg text-slate-600 text-center mb-8 max-w-2xl mx-auto">
          We've already helped:
        </p>

        <ul className="space-y-4 max-w-3xl mx-auto mb-8">
          {achievements.map((achievement, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                  <Check size={16} className="text-white" strokeWidth={3} />
                </div>
              </div>
              <span className="text-base text-slate-700 leading-relaxed">
                {achievement}
              </span>
            </li>
          ))}
        </ul>

        <p className="text-lg text-slate-600 text-center max-w-2xl mx-auto">
          Our focus is on clarity, accuracy, and alignment with hiring expectations.
        </p>
      </div>
    </section>
  );
};

export default ProvenExperience;

