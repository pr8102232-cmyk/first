import React from 'react';

const ResumeHowItWorks: React.FC = () => {
  const steps = [
    {
      number: 1,
      title: 'Schedule a resume intake call with our team',
    },
    {
      number: 2,
      title: 'Share your background and career goals',
    },
    {
      number: 3,
      title: 'We draft your resume from the ground up',
    },
    {
      number: 4,
      title: 'Review, revise, and refine—without limits',
    },
    {
      number: 5,
      title: 'Receive final resumes in all required formats',
    },
  ];

  return (
    <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
      <h3 className="text-2xl font-bold text-slate-900 mb-8 font-['Geologica']">
        How It Works
      </h3>

      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-slate-200"></div>

        {/* Steps */}
        <div className="space-y-6">
          {steps.map((step, index) => (
            <div key={index} className="relative flex items-start gap-4">
              {/* Step Number Circle */}
              <div className="relative z-10 flex-shrink-0">
                <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                  <span className="text-white text-xs font-bold">
                    {step.number}
                  </span>
                </div>
              </div>

              {/* Step Content */}
              <div className="flex-1 pt-0.5">
                <p className="text-base text-slate-700 leading-relaxed">
                  {step.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResumeHowItWorks;

