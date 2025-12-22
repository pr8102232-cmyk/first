import React from 'react';

const HTW: React.FC = () => {
  const steps = [
    {
      number: 1,
      title: 'Explore',
      description: 'Explore portfolio categories and templates.',
    },
    {
      number: 2,
      title: 'Choose',
      description: 'Choose a design that fits your profile.',
    },
    {
      number: 3,
      title: 'Set Up',
      description: 'We help set up your portfolio using your resume and details.',
    },
    {
      number: 4,
      title: 'Share',
      description: 'Share your portfolio link with recruiters or include it in applications.',
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-12 text-center font-['Geologica']">
          How It Works
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              {/* Numbered Circle */}
              <div className="w-16 h-16 rounded-full border-2 border-[#357a7a] bg-white flex items-center justify-center mb-4">
                <span className="text-2xl font-bold text-slate-900 font-['Geologica']">
                  {step.number}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-slate-900 mb-3 font-['Geologica']">
                {step.title}
              </h3>

              {/* Description */}
              <p className="text-base text-slate-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HTW;


