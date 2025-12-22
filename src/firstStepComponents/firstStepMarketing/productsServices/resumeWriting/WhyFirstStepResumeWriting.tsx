import React from 'react';
import { Check } from 'lucide-react';
import ResumeHowItWorks from './ResumeHowItWorks';

const WhyFirstStepResumeWriting: React.FC = () => {
  const features = [
    'Built from scratch, not just edited',
    'Dedicated human-led guidance',
    'ATS-optimized and role-specific',
    'Supports all technologies and experience levels',
    'Multiple resume formats included',
    'Unlimited revisions',
    'Transparent, collaborative process',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-12 text-center font-['Geologica']">
          Why FirstStep Resume Writing?
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Features */}
          <div>
            <ul className="space-y-4">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                      <Check size={16} className="text-white" strokeWidth={3} />
                    </div>
                  </div>
                  <span className="text-lg text-slate-700 leading-relaxed">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Column - How It Works */}
          <ResumeHowItWorks />
        </div>
      </div>
    </section>
  );
};

export default WhyFirstStepResumeWriting;

