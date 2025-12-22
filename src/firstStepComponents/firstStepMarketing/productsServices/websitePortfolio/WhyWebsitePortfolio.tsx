import React from 'react';
import { Eye, Sparkles, Link2, CheckCircle, RefreshCw, Layers } from 'lucide-react';

const WhyWebsitePortfolio: React.FC = () => {
  const features = [
    {
      icon: <Eye size={24} className="text-[#357a7a]" />,
      title: 'Visual Format',
      description: 'Present your resume in a clean, visual format that is easy to scan.',
    },
    {
      icon: <Sparkles size={24} className="text-[#357a7a]" />,
      title: 'Highlight Projects',
      description: 'Highlight projects, experience, and achievements clearly with images and links.',
    },
    {
      icon: <Link2 size={24} className="text-[#357a7a]" />,
      title: 'Single Link',
      description: 'Share one professional link instead of multiple attached documents.',
    },
    {
      icon: <CheckCircle size={24} className="text-[#357a7a]" />,
      title: 'Stand Out',
      description: 'Stand out from candidates using only static PDFs.',
    },
    {
      icon: <RefreshCw size={24} className="text-[#357a7a]" />,
      title: 'Always Accessible',
      description: 'Keep your profile updated and accessible anytime, anywhere.',
    },
    {
      icon: <Layers size={24} className="text-[#357a7a]" />,
      title: 'Perfect Companion',
      description: 'Your portfolio works alongside your resume—it doesn\'t replace it.',
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4 text-center font-['Geologica']">
          Why a Website Portfolio?
        </h2>
        
        <p className="text-lg text-slate-600 text-center max-w-2xl mx-auto mb-12">
          Recruiters spend limited time reviewing profiles. A well-structured personal website helps you tell your story better.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 bg-white rounded-xl border border-slate-200 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2 font-['Geologica']">
                {feature.title}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyWebsitePortfolio;

