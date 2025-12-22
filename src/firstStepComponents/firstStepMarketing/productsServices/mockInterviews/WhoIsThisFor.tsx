import React from 'react';
import { GraduationCap, Briefcase, Target, RefreshCw } from 'lucide-react';

const WhoIsThisFor: React.FC = () => {
  const audiences = [
    {
      icon: GraduationCap,
      title: 'Students and recent graduates',
      description: 'Building confidence for your first professional interviews.',
    },
    {
      icon: Briefcase,
      title: 'Job seekers preparing for upcoming interviews',
      description: 'Practice and refine your interview skills before the real thing.',
    },
    {
      icon: Target,
      title: 'Candidates looking to improve confidence and clarity',
      description: 'Enhance your communication and presentation skills.',
    },
    {
      icon: RefreshCw,
      title: 'Professionals switching roles or technologies',
      description: 'Adapt your interview approach for new opportunities.',
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-12 text-center font-['Geologica']">
          Who Is This For?
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {audiences.map((audience, index) => {
            const IconComponent = audience.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                    <IconComponent size={24} className="text-[#357a7a]" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900 mb-2 font-['Geologica']">
                      {audience.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {audience.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhoIsThisFor;

