import React from 'react';
import { Check, UserCog } from 'lucide-react';

const WeHelpYouGetStarted: React.FC = () => {
  const steps = [
    'Understand your background, education, and experience',
    'Clarify your target roles and industries',
    'Identify relevant skills, tools, and achievements',
    'Gather everything needed to start building your resume',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <UserCog size={20} className="text-[#357a7a]" />
              <span className="text-sm font-semibold text-[#357a7a] uppercase tracking-wider">
                Personal Guidance
              </span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 leading-tight font-['Geologica']">
              We Help You Get Started (Even If You Have Nothing)
            </h2>
            
            <p className="text-lg text-slate-600 mb-4 leading-relaxed">
              Many candidates come to us unsure how to begin. That's okay.
            </p>
            
            <p className="text-lg text-slate-600 mb-6 leading-relaxed">
              A dedicated FirstStep team member will schedule a one-on-one call to:
            </p>

            <ul className="space-y-4 mb-8">
              {steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                      <Check size={16} className="text-white" strokeWidth={3} />
                    </div>
                  </div>
                  <span className="text-base text-slate-700 leading-relaxed">
                    {step}
                  </span>
                </li>
              ))}
            </ul>

            {/* Quote/Note */}
            <div className="flex items-start gap-4 pl-4 border-l-4 border-[#357a7a]">
              <p className="text-base text-slate-600 italic leading-relaxed">
                You don't need a perfect draft—we help you create one from the ground up.
              </p>
            </div>
          </div>

          {/* Right Column - Visual */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg">
              <div className="bg-[#357a7a] rounded-xl p-8 shadow-xl">
                {/* Desk Illustration */}
                <div className="relative h-64 flex items-end justify-center">
                  {/* Plants */}
                  <div className="absolute left-4 bottom-0">
                    <div className="w-12 h-16 bg-white rounded-full flex items-end justify-center pb-2">
                      <div className="w-8 h-8 bg-green-400 rounded-full"></div>
                    </div>
                  </div>
                  
                  {/* Books Stack 1 */}
                  <div className="absolute left-16 bottom-0">
                    <div className="w-8 h-12 bg-slate-200 rounded-sm"></div>
                    <div className="w-8 h-12 bg-slate-100 rounded-sm -mt-2"></div>
                  </div>
                  
                  {/* Capsule */}
                  <div className="absolute left-28 bottom-0">
                    <div className="w-6 h-16 bg-white rounded-full"></div>
                  </div>
                  
                  {/* Laptop */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 bottom-0">
                    <div className="w-32 h-20 bg-white rounded-lg shadow-lg relative">
                      {/* Screen */}
                      <div className="absolute inset-2 bg-blue-50 rounded flex items-center justify-center">
                        <div className="w-full h-full p-2">
                          <div className="grid grid-cols-2 gap-1 h-full">
                            <div className="bg-blue-200 rounded"></div>
                            <div className="bg-blue-300 rounded"></div>
                            <div className="bg-blue-300 rounded"></div>
                            <div className="bg-blue-200 rounded"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Books Stack 2 */}
                  <div className="absolute right-16 bottom-0">
                    <div className="w-8 h-12 bg-slate-200 rounded-sm"></div>
                    <div className="w-8 h-12 bg-slate-100 rounded-sm -mt-2"></div>
                  </div>
                  
                  {/* Plant 2 */}
                  <div className="absolute right-4 bottom-0">
                    <div className="w-12 h-16 bg-white rounded-full flex items-end justify-center pb-2">
                      <div className="w-8 h-8 bg-green-400 rounded-full"></div>
                    </div>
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

export default WeHelpYouGetStarted;

