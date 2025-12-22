import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import WhyWebsitePortfolio from './WhyWebsitePortfolio';
import PortfolioTemplates from './PortfolioTemplates';
import PortfolioIncludes from './PortfolioIncludes';
import HowItWorks from './HTW';
import WhoShouldUsePortfolio from './WhoShouldUsePortfolio';
import ExplorePortfolioTemplates from './ExplorePortfolioTemplates';

const WebsitePortfolio: React.FC = () => {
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
                  Website Portfolio
                </span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight font-['Geologica']">
                Build a Professional Online Presence That Works for You
              </h1>
              
              <div className="space-y-4 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>
                  Your resume tells part of your story.
                </p>
                <p>
                  Your portfolio shows the full picture.
                </p>
                <p>
                  FirstStep Website Portfolios help job seekers create a professional, shareable personal website to showcase their resume, skills, projects, and experience—all in one place.
                </p>
                <p>
                  Whether you're a student, recent graduate, or working professional, a portfolio helps recruiters understand your profile faster and beyond a PDF.
                </p>
              </div>

              <button
                onClick={handleGetStarted}
                className="px-8 py-3.5 bg-[#357a7a] hover:bg-[#2a6262] text-white font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2 shadow-md hover:shadow-lg"
              >
                Get started with a professional portfolio starting at $49
              </button>
            </div>

            {/* Right Column - Visual */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg">
                {/* Laptop Mockup */}
                <div className="bg-slate-200 rounded-lg p-4 shadow-2xl">
                  <div className="bg-white rounded border-4 border-slate-300 overflow-hidden">
                    {/* Browser Bar */}
                    <div className="bg-slate-100 px-4 py-2 flex items-center gap-2 border-b border-slate-200">
                      <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                      </div>
                      <div className="flex-1 bg-white rounded px-3 py-1 text-xs text-slate-500">
                        portfolio.firststep.com
                      </div>
                    </div>
                    
                    {/* Portfolio Content Preview */}
                    <div className="p-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#357a7a] to-[#2a6262] flex items-center justify-center">
                          <span className="text-white text-xl font-bold">JD</span>
                        </div>
                        <div>
                          <div className="h-4 bg-slate-200 rounded w-32 mb-2"></div>
                          <div className="h-3 bg-slate-100 rounded w-24"></div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="h-3 bg-slate-200 rounded w-20 mb-2"></div>
                          <div className="h-2 bg-slate-100 rounded w-full mb-1"></div>
                          <div className="h-2 bg-slate-100 rounded w-3/4"></div>
                        </div>
                        
                        <div>
                          <div className="h-3 bg-slate-200 rounded w-24 mb-2"></div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="h-16 bg-slate-50 rounded border border-slate-200"></div>
                            <div className="h-16 bg-slate-50 rounded border border-slate-200"></div>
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
      </div>

      {/* Why Website Portfolio Section */}
      <WhyWebsitePortfolio />

      {/* Portfolio Templates Section */}
      <PortfolioTemplates />

      {/* What's Included Section */}
      <PortfolioIncludes />

      {/* How It Works Section */}
      <HowItWorks />

      {/* Who Should Use Portfolio Section */}
      <WhoShouldUsePortfolio />

      {/* Explore Portfolio Templates Section */}
      <ExplorePortfolioTemplates />
    </div>
  );
};

export default WebsitePortfolio;

