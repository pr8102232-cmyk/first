import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import { useAuth0 } from '@auth0/auth0-react';
import MockInterviewsHowItWorks from './MockInterviewsHowItWorks';
import MockInterviewsIncludes from './MockInterviewsIncludes';
import InterviewersAcrossGlobe from './InterviewersAcrossGlobe';
import WhoIsThisFor from './WhoIsThisFor';
import Footer from '../../Footer';

const MockInterviews: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginWithRedirect } = useAuth0();

  const handleSignIn = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      loginWithRedirect({
        appState: {
          returnTo: '/dashboard',
        },
      });
    }
  };

  const handleBookInterview = () => {
    // Navigate to booking or dashboard
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      loginWithRedirect({
        appState: {
          returnTo: '/dashboard',
        },
      });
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
                  Mock Interviews
                </span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight font-['Geologica']">
                Practice Real Interviews with Working Professionals
              </h1>
              
              <div className="space-y-4 text-lg text-slate-600 mb-8 leading-relaxed">
                <p>
                  Mock interviews at FirstStep help you prepare through realistic interview conversations with working professionals across the globe and across different technologies.
                </p>
                <p>
                  These sessions are designed to help you gain confidence, improve communication, and understand how interviews actually feel.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleSignIn}
                  className="px-8 py-3.5 bg-[#357a7a] hover:bg-[#2a6262] text-white font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2 shadow-md hover:shadow-lg"
                >
                  <span>👉</span>
                  Sign In to Dashboard
                </button>
                
                <button
                  onClick={handleBookInterview}
                  className="px-8 py-3.5 bg-white border-2 border-[#357a7a] text-[#357a7a] hover:bg-slate-50 font-semibold rounded-lg transition-colors duration-200 flex items-center gap-2 shadow-sm hover:shadow-md"
                >
                  <span>👉</span>
                  Book a Mock Interview
                </button>
              </div>
            </div>

            {/* Right Column - Visual */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-lg">
                {/* Interview Mockup */}
                <div className="bg-slate-100 rounded-xl p-6 shadow-xl">
                  <div className="bg-white rounded-lg border-2 border-slate-200 overflow-hidden">
                    {/* Video Call Header */}
                    <div className="bg-slate-50 px-4 py-3 flex items-center justify-between border-b border-slate-200">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#357a7a] flex items-center justify-center">
                          <MessageSquare size={16} className="text-white" />
                        </div>
                        <span className="text-sm font-semibold text-slate-700">Mock Interview</span>
                      </div>
                      <div className="flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-xs text-slate-600">Live</span>
                      </div>
                    </div>
                    
                    {/* Video Call Content */}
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
                      
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <div className="w-2 h-2 rounded-full bg-[#357a7a]"></div>
                          <div className="h-3 bg-slate-200 rounded flex-1"></div>
                        </div>
                        <div className="flex gap-2">
                          <div className="w-2 h-2 rounded-full bg-slate-300"></div>
                          <div className="h-3 bg-slate-100 rounded flex-1"></div>
                        </div>
                        <div className="flex gap-2">
                          <div className="w-2 h-2 rounded-full bg-[#357a7a]"></div>
                          <div className="h-3 bg-slate-200 rounded flex-1"></div>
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

      {/* How It Works Section */}
      <MockInterviewsHowItWorks />

      {/* What's Included Section */}
      <MockInterviewsIncludes />

      {/* Interviewers from Across the Globe Section */}
      <InterviewersAcrossGlobe />

      {/* Who Is This For Section */}
      <WhoIsThisFor />
    </div>

    {/* Footer - Full Width */}
    <Footer />
  </>
  );
};

export default MockInterviews;

