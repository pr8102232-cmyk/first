import React from 'react';
import { GraduationCap, Briefcase, FileText, Target } from 'lucide-react';

const WhoShouldUsePortfolio: React.FC = () => {
  const categories = [
    {
      icon: <GraduationCap size={24} className="text-slate-700" />,
      title: 'Students & Graduates',
      description: 'Building their first professional presence.',
    },
    {
      icon: <Briefcase size={24} className="text-slate-700" />,
      title: 'Job Seekers',
      description: 'Applying to competitive roles.',
    },
    {
      icon: <FileText size={24} className="text-slate-700" />,
      title: 'Detail-Oriented Candidates',
      description: 'Who want more than a one-page resume.',
    },
    {
      icon: <Target size={24} className="text-slate-700" />,
      title: 'Professionals',
      description: 'Looking to organize and present experience clearly.',
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-12 text-center font-['Geologica']">
          Who Should Use a Portfolio?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {categories.map((category, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                  {category.icon}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 mb-2 font-['Geologica']">
                    {category.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {category.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhoShouldUsePortfolio;

