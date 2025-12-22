import React from 'react';
import { useNavigate } from 'react-router-dom';

const GetStartedResumeWriting: React.FC = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    // Navigate to pricing or handle signup
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        const element = document.getElementById('pricing');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6 font-['Geologica']">
          Get Started with Resume Writing
        </h2>
        
        <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-2xl mx-auto">
          Let us help you build a resume that reflects your experience and supports your job search effectively.
        </p>

        <button
          onClick={handleGetStarted}
          className="px-8 py-3.5 bg-[#357a7a] hover:bg-[#2a6262] text-white font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2 shadow-md hover:shadow-lg mx-auto"
        >
          <span>👉</span>
          Start Your Resume Journey for $49
        </button>

        <p className="text-xs text-slate-500 mt-4">
          No hidden fees. 100% Satisfaction Guarantee.
        </p>
      </div>
    </section>
  );
};

export default GetStartedResumeWriting;

