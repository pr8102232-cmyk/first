import React from 'react';
import { Check, Globe } from 'lucide-react';

const InterviewersAcrossGlobe: React.FC = () => {
  const features = [
    'Are actively working in different industries',
    'Have experience across multiple technologies',
    'Understand current interview expectations',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Globe size={32} className="text-[#357a7a]" />
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 font-['Geologica']">
                Interviewers from Across the Globe
              </h2>
            </div>
            
            <p className="text-lg text-slate-600 mb-6 leading-relaxed">
              You can book mock interviews with professionals who:
            </p>

            <ul className="space-y-4 mb-6">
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

            <p className="text-lg text-slate-600 leading-relaxed">
              This gives you exposure to diverse perspectives and interview styles.
            </p>
          </div>

          {/* Right Column - Visual */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              {/* Globe/Map Visualization */}
              <div className="bg-gradient-to-br from-slate-100 to-slate-50 rounded-xl p-8 border border-slate-200 shadow-lg">
                <div className="relative h-64 flex items-center justify-center">
                  {/* Globe Icon */}
                  <div className="w-48 h-48 rounded-full bg-gradient-to-br from-[#357a7a] to-[#2a6262] flex items-center justify-center shadow-xl">
                    <Globe size={96} className="text-white/80" />
                  </div>
                  
                  {/* Floating Icons representing different locations */}
                  <div className="absolute top-8 left-8 w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-blue-500"></div>
                  </div>
                  <div className="absolute top-16 right-12 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-green-500"></div>
                  </div>
                  <div className="absolute bottom-12 left-12 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-purple-500"></div>
                  </div>
                  <div className="absolute bottom-8 right-8 w-12 h-12 bg-white rounded-full shadow-md flex items-center justify-center">
                    <div className="w-8 h-8 rounded-full bg-orange-500"></div>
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

export default InterviewersAcrossGlobe;

