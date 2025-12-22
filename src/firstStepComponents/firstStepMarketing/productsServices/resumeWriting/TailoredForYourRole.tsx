import React from 'react';
import { Target, ArrowRight, Plus, Check } from 'lucide-react';
import MultipleFormatsIncluded from './MultipleFormatsIncluded';

const TailoredForYourRole: React.FC = () => {
  const supportItems = [
    {
      Icon: ArrowRight,
      text: 'All technologies and domains',
    },
    {
      Icon: Plus,
      text: 'Students, recent graduates, and experienced professionals',
    },
    {
      Icon: Check,
      text: 'Entry-level, mid-level, and senior roles',
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Card */}
          <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
            {/* Icon */}
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-6">
              <Target size={24} className="text-[#357a7a]" />
            </div>

            {/* Title */}
            <h3 className="text-2xl font-bold text-slate-900 mb-4 font-['Geologica']">
              Tailored for Your Role, Industry, and Experience Level
            </h3>

            {/* Description */}
            <p className="text-base text-slate-600 mb-6 leading-relaxed">
              We create ATS-optimized, role-specific resumes aligned with real job descriptions.
            </p>

            {/* Support Section */}
            <div className="mb-6">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
                We Support:
              </h4>
              <ul className="space-y-3">
                {supportItems.map((item, index) => {
                  const IconComponent = item.Icon;
                  return (
                    <li key={index} className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                          <IconComponent size={16} className="text-white" />
                        </div>
                      </div>
                      <span className="text-sm text-slate-700 leading-relaxed">
                        {item.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Closing Statement */}
            <p className="text-base text-slate-600 leading-relaxed">
              Each resume is customized to your target role—not generated from generic templates.
            </p>
          </div>

          {/* Right Card */}
          <MultipleFormatsIncluded />
        </div>
      </div>
    </section>
  );
};

export default TailoredForYourRole;

