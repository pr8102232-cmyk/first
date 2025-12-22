import React from 'react';
import { Check } from 'lucide-react';

const PortfolioIncludes: React.FC = () => {
  const features = [
    'Professional, responsive design (desktop & mobile friendly!)',
    'Sections for resume, experience, skills, and projects',
    'Shareable public URL',
    'Easy updates when your resume or experience changes',
    'Clean layout aligned with recruiter expectations',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4 font-['Geologica']">
              What's Included in Every Portfolio
            </h2>
            
            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
              Portfolios are designed to complement your job applications—not distract from them.
            </p>

            <div className="space-y-4">
              <p className="text-base font-semibold text-slate-700 mb-4">
                Every FirstStep website portfolio includes:
              </p>
              
              <ul className="space-y-4">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                        <Check size={16} className="text-white" strokeWidth={3} />
                      </div>
                    </div>
                    <span className="text-base text-slate-700 leading-relaxed">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column - Visual */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              {/* Main Card */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
                {/* Multi-panel Layout */}
                <div className="flex gap-3 h-64">
                  {/* Left Panel - Large */}
                  <div className="flex-1 bg-slate-100 rounded-lg border border-slate-200"></div>
                  
                  {/* Right Stacked Panels */}
                  <div className="w-1/3 flex flex-col gap-3">
                    {/* Top Panel - Teal */}
                    <div className="flex-1 bg-[#357a7a] rounded-lg"></div>
                    
                    {/* Bottom Panel - Light */}
                    <div className="flex-1 bg-slate-100 rounded-lg border border-slate-200"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PortfolioIncludes;

