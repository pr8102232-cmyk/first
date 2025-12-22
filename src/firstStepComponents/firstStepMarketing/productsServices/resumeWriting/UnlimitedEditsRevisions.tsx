import React from 'react';
import { RefreshCw, Settings, TrendingUp, Check } from 'lucide-react';

const UnlimitedEditsRevisions: React.FC = () => {
  const features = [
    {
      Icon: RefreshCw,
      text: 'Unlimited revisions',
    },
    {
      Icon: Settings,
      text: 'Edits based on your feedback',
    },
    {
      Icon: TrendingUp,
      text: 'Adjustments for different roles or job descriptions',
    },
    {
      Icon: Check,
      text: "Ongoing improvements until you're confident in your resume",
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight font-['Geologica']">
              Unlimited Edits and Revisions
            </h2>
            
            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
              Your resume evolves—and we support that.
            </p>

            <ul className="space-y-4 mb-8">
              {features.map((feature, index) => {
                const IconComponent = feature.Icon;
                return (
                  <li key={index} className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                        <IconComponent size={16} className="text-white" />
                      </div>
                    </div>
                    <span className="text-base text-white leading-relaxed">
                      {feature.text}
                    </span>
                  </li>
                );
              })}
            </ul>

            <p className="text-lg text-slate-300 leading-relaxed">
              We work with you until the resume feels right.
            </p>
          </div>

          {/* Right Column - Visual */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              {/* Document/Process Mockup */}
              <div className="bg-slate-700/50 backdrop-blur-sm rounded-xl p-6 border border-slate-600/50 shadow-xl">
                {/* Profile Section */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center">
                    <div className="w-6 h-6 rounded-full bg-slate-400"></div>
                  </div>
                  <div className="flex-1">
                    <div className="h-3 bg-slate-500 rounded w-24 mb-1"></div>
                    <div className="h-2 bg-slate-600 rounded w-16"></div>
                  </div>
                </div>

                {/* Content Lines */}
                <div className="space-y-2 mb-6">
                  <div className="h-2 bg-slate-500/50 rounded w-full"></div>
                  <div className="h-2 bg-slate-500/50 rounded w-5/6"></div>
                  <div className="h-2 bg-slate-500/50 rounded w-4/5"></div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-[#357a7a] text-white text-sm font-semibold rounded-lg">
                    REVISION 3
                  </button>
                  <button className="px-4 py-2 bg-slate-600 border border-slate-500 text-slate-200 text-sm font-semibold rounded-lg">
                    APPROVED
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UnlimitedEditsRevisions;

