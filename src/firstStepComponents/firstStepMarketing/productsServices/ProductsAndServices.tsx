import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, CheckCircle, User, MessageSquare, Target, TrendingUp, Calendar, Award } from 'lucide-react';
import ComprehensiveTools from './ComprehensiveTools';
import Footer from '../Footer';

const ProductsAndServices: React.FC = () => {
  const navigate = useNavigate();

  const handleExploreServices = () => {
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
      <div className="min-h-screen bg-[#f5f9fa] py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1300px] mx-auto">
          <div className="flex flex-col lg:flex-row items-center lg:items-center gap-12 lg:gap-16">
            {/* Left Column - Content */}
            <div className="flex-1 w-full lg:w-auto">
              <div className="mb-4">
                <span className="text-sm font-medium text-[#023345] uppercase tracking-wider">
                  Product and Services
                </span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight font-['Geologica']">
                Everything You Need to{' '}
                <span className="text-[#357a7a]">Succeed</span>
                <br />
                in Your Job Search
              </h1>
              
              <p className="text-lg sm:text-xl text-slate-600 mb-8 leading-relaxed max-w-2xl">
                FirstStep offers a range of products and services designed to support job seekers at every stage—from building resumes and portfolios to preparing for interviews and applying to jobs more effectively.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleExploreServices}
                  className="px-8 py-3.5 bg-[#357a7a] hover:bg-[#2a6262] text-white font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                  <span>👉</span>
                  Explore Our Services
                </button>
              </div>
            </div>

            {/* Right Column - Dashboard Card */}
            <div className="flex-1 w-full lg:w-auto flex justify-center lg:justify-end">
              <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6 border border-slate-100">
                {/* Top Bar */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#357a7a] to-[#2a6262] flex items-center justify-center">
                      <User size={20} className="text-white" />
                    </div>
                    <div>
                      <div className="h-4 bg-slate-200 rounded w-28 mb-1"></div>
                      <div className="h-3 bg-slate-100 rounded w-20"></div>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 bg-[#357a7a] rounded-full">
                    <span className="text-white text-xs font-semibold">Active</span>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-2xl font-bold text-[#357a7a] mb-1">245</div>
                    <div className="text-xs text-slate-600 font-medium">Applications</div>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-2xl font-bold text-blue-500 mb-1">12</div>
                    <div className="text-xs text-slate-600 font-medium">Interviews</div>
                  </div>
                  <div className="text-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="text-2xl font-bold text-green-500 mb-1">8</div>
                    <div className="text-xs text-slate-600 font-medium">Callbacks</div>
                  </div>
                </div>

                {/* Service Cards - Main Services */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {/* Resume Building */}
                  <div className="p-3 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 bg-[#357a7a] rounded-lg flex items-center justify-center mb-2">
                        <FileText size={18} className="text-white" />
                      </div>
                      <div className="h-3 bg-slate-200 rounded w-20 mb-1"></div>
                      <div className="flex items-center gap-1 mt-1">
                        <CheckCircle size={12} className="text-green-500" />
                        <span className="text-xs text-slate-600">Optimized</span>
                      </div>
                    </div>
                  </div>

                  {/* Interview Prep */}
                  <div className="p-3 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mb-2">
                        <MessageSquare size={18} className="text-white" />
                      </div>
                      <div className="h-3 bg-slate-200 rounded w-24 mb-1"></div>
                      <div className="flex items-center gap-1 mt-1">
                        <Calendar size={12} className="text-blue-500" />
                        <span className="text-xs text-slate-600">3 Done</span>
                      </div>
                    </div>
                  </div>

                  {/* Job Applications */}
                  <div className="p-3 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200 hover:shadow-md transition-shadow">
                    <div className="flex flex-col items-center text-center">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center mb-2">
                        <Target size={18} className="text-white" />
                      </div>
                      <div className="h-3 bg-slate-200 rounded w-20 mb-1"></div>
                      <div className="flex items-center gap-1 mt-1">
                        <TrendingUp size={12} className="text-purple-500" />
                        <span className="text-xs text-slate-600">45+ Week</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Section */}
                <div className="pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Award size={16} className="text-[#357a7a]" />
                      <span className="text-sm font-semibold text-slate-700">Profile Completion</span>
                    </div>
                    <span className="text-sm text-slate-600 font-medium">70%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden mb-2">
                    <div 
                      className="h-full bg-gradient-to-r from-[#357a7a] to-[#2a6262] rounded-full transition-all duration-300"
                      style={{ width: '70%' }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Resume: Complete</span>
                    <span>Portfolio: In Progress</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comprehensive Tools Section */}
        <ComprehensiveTools />
      </div>

      {/* Footer - Full Width */}
      <Footer />
    </>
  );
};

export default ProductsAndServices;

