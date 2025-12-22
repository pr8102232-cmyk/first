import React from 'react';
import { Check } from 'lucide-react';

const MockInterviewsIncludes: React.FC = () => {
  const includes = [
    '45-minute live mock interview',
    '15-minute review and discussion session',
    'Written feedback highlighting strengths and areas for improvement',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 text-center font-['Geologica']">
          What's Included in Each Mock Interview
        </h2>
        
        <p className="text-lg text-slate-600 text-center mb-8 max-w-2xl mx-auto">
          Each mock interview session includes:
        </p>

        <div className="max-w-3xl mx-auto">
          <ul className="space-y-4 mb-8">
            {includes.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                    <Check size={16} className="text-white" strokeWidth={3} />
                  </div>
                </div>
                <span className="text-lg text-slate-700 leading-relaxed">
                  {item}
                </span>
              </li>
            ))}
          </ul>

          <p className="text-base text-slate-600 text-center leading-relaxed">
            Sessions are structured to closely resemble real interview scenarios.
          </p>
        </div>
      </div>
    </section>
  );
};

export default MockInterviewsIncludes;

