import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import WeHelpYouGetStarted from './WeHelpYouGetStarted';
import TailoredForYourRole from './TailoredForYourRole';
import UnlimitedEditsRevisions from './UnlimitedEditsRevisions';
import ProvenExperience from './ProvenExperience';
import WhyFirstStepResumeWriting from './WhyFirstStepResumeWriting';
import GetStartedResumeWriting from './GetStartedResumeWriting';
import Footer from '../../Footer';

const ResumeWriting: React.FC = () => {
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
    <>
      <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-slate-50 to-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate('/products-services')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors font-medium mb-8"
          >
            <ArrowLeft size={20} />
            <span className="font-['Geologica'] text-sm">Back to Products & Services</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div>
              <div className="mb-4">
                <span className="text-sm font-semibold text-[#357a7a] uppercase tracking-wider">
                  Resume Writing
                </span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight font-['Geologica']">
                Resume Writing
                <br />
                Expert-Crafted Resumes, Built From the Ground Up
              </h1>
              
              <div className="space-y-4 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>
                  Writing a resume can be overwhelming—especially when you're not sure where to start.
                </p>
                <p>
                  At FirstStep, we don't just edit resumes.
                </p>
                <p>
                  We help you build your resume from scratch, with structured guidance, expert input, and unlimited refinement—so your resume clearly reflects your skills, experience, and career goals.
                </p>
              </div>

              <button
                onClick={handleGetStarted}
                className="px-8 py-3.5 bg-[#357a7a] hover:bg-[#2a6262] text-white font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2 shadow-md hover:shadow-lg"
              >
                <span>👉</span>
                Get Started with Resume Writing for $49
              </button>
            </div>

            {/* Right Column - Visual */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg">
                {/* Resume Mockup */}
                <div className="bg-slate-100 rounded-lg p-6 shadow-xl">
                  <div className="bg-white rounded border-2 border-amber-200 shadow-lg p-6 relative">
                    {/* Pen */}
                    <div className="absolute -right-4 top-8 w-12 h-1 bg-gradient-to-r from-slate-400 to-slate-500 rounded-full transform rotate-12"></div>
                    
                    {/* Resume Content */}
                    <div className="space-y-4">
                      <h2 className="text-xl font-bold text-slate-900 uppercase tracking-wider mb-4">
                        Professional Resume
                      </h2>
                      
                      <div className="border-t-2 border-slate-300 pt-4">
                        <div className="h-3 bg-slate-200 rounded w-3/4 mb-2"></div>
                        <div className="h-2 bg-slate-100 rounded w-full mb-1"></div>
                        <div className="h-2 bg-slate-100 rounded w-2/3"></div>
                      </div>
                      
                      <div className="pt-2">
                        <div className="h-2.5 bg-slate-300 rounded w-20 mb-3"></div>
                        <div className="h-2 bg-slate-100 rounded w-full mb-1"></div>
                        <div className="h-2 bg-slate-100 rounded w-5/6 mb-1"></div>
                        <div className="h-2 bg-slate-100 rounded w-4/5"></div>
                      </div>
                      
                      <div className="pt-2">
                        <div className="h-2.5 bg-slate-300 rounded w-24 mb-3"></div>
                        <div className="h-2 bg-slate-100 rounded w-full mb-1"></div>
                        <div className="h-2 bg-slate-100 rounded w-3/4"></div>
                      </div>
                      
                      <div className="pt-2">
                        <div className="h-2.5 bg-slate-300 rounded w-16 mb-3"></div>
                        <div className="flex gap-2">
                          <div className="h-2 bg-slate-100 rounded w-20"></div>
                          <div className="h-2 bg-slate-100 rounded w-24"></div>
                          <div className="h-2 bg-slate-100 rounded w-20"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="py-12 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-slate-900 mb-2 font-['Geologica']">
                350+
              </div>
              <div className="text-sm text-slate-600 uppercase tracking-wider font-medium">
                Candidates Across Industries
              </div>
            </div>
            
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-slate-900 mb-2 font-['Geologica']">
                500+
              </div>
              <div className="text-sm text-slate-600 uppercase tracking-wider font-medium">
                Customized Resumes Created
              </div>
            </div>
            
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-slate-900 mb-2 font-['Geologica']">
                Top Tier
              </div>
              <div className="text-sm text-slate-600 uppercase tracking-wider font-medium">
                Roles Secured at Leading Firms
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* We Help You Get Started Section */}
      <WeHelpYouGetStarted />

      {/* Tailored for Your Role Section */}
      <TailoredForYourRole />

      {/* Unlimited Edits and Revisions Section */}
      <UnlimitedEditsRevisions />

      {/* Proven Experience Section */}
      <ProvenExperience />

      {/* Why FirstStep Resume Writing Section */}
      <WhyFirstStepResumeWriting />

      {/* Get Started Section */}
      <GetStartedResumeWriting />
      </div>

      {/* Footer - Full Width */}
      <Footer />
    </>
  );
};

export default ResumeWriting;

