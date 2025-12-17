import React, { useEffect, useState, useRef } from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

const Hero: React.FC = () => {
  const { elementRef: heroRef, isVisible: heroVisible } = useScrollAnimation({ threshold: 0.2, triggerOnce: true });
  const { elementRef: dashboardRef, isVisible: dashboardVisible } = useScrollAnimation({ threshold: 0.3, triggerOnce: true, delay: 200 });
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const carouselRef = useRef<HTMLDivElement>(null);

  const handleExploreDashboard = () => {
    // Scroll to pricing section or navigate to sign up
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Sliding carousel effect - infinite loop
  useEffect(() => {
    if (!dashboardVisible) return;

    const interval = setInterval(() => {
      setActiveCardIndex((prevIndex) => {
        const nextIndex = prevIndex + 1;
        // Continue to index 4 (duplicate card) for seamless loop
        if (nextIndex > 4) {
          return 0; // This shouldn't happen, but safety check
        }
        return nextIndex;
      });
    }, 3000); // Change card every 3 seconds

    return () => {
      clearInterval(interval);
    };
  }, [dashboardVisible]);

  // Handle transition end to reset position seamlessly when reaching duplicate card
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || !isTransitioning) return;

    const handleTransitionEnd = () => {
      // When we finish sliding to the duplicate card (index 4), reset to 0 without animation
      if (activeCardIndex === 4) {
        setIsTransitioning(false);
        // Reset to first card immediately (no transition)
        setActiveCardIndex(0);
        // Re-enable transitions after a brief delay
        setTimeout(() => {
          setIsTransitioning(true);
        }, 50);
      }
    };

    carousel.addEventListener('transitionend', handleTransitionEnd);
    return () => {
      carousel.removeEventListener('transitionend', handleTransitionEnd);
    };
  }, [activeCardIndex, isTransitioning]);

  return (
    <section className="w-full flex items-center justify-center py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#f8fafb] min-h-[80vh]">
      <div className="w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          {/* Left Column - Text Content */}
          <div 
            ref={heroRef as React.RefObject<HTMLDivElement>}
            className={`space-y-4 order-2 lg:order-1 transition-all duration-1000 ${
              heroVisible 
                ? 'opacity-100 translate-y-0' 
                : 'opacity-0 translate-y-10'
            }`}
          >
            <h1 className="text-3xl lg:text-5xl font-bold text-[#1e4a5f] leading-tight font-display">
              Personalized Dashboard
            </h1>
            <h2 className="text-xl lg:text-2xl font-semibold text-[#1e4a5f] leading-tight font-display">
              All your job search activity in one place
            </h2>
            <p className="text-lg lg:text-xl text-[#64748b] leading-relaxed font-body">
              View all jobs applied on your behalf, the tailored resume used for each role, verified application submission proofs, and any responses received from companies or recruiters—clearly organized, easy to track, and accessible anytime on desktop or mobile.
            </p>
            <p className="text-sm lg:text-base text-[#64748b] font-medium font-body">
              One login. One dashboard.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleExploreDashboard}
                className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold rounded-2xl text-white bg-[#4fb3a9] hover:bg-[#357a7a] transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 font-body"
              >
                Explore Dashboard
              </button>
            </div>
          </div>

          {/* Right Column - Dashboard Preview */}
          <div 
            ref={dashboardRef as React.RefObject<HTMLDivElement>}
            className={`relative group order-1 lg:order-2 transition-all duration-1000 delay-200 ${
              dashboardVisible 
                ? 'opacity-100 translate-y-0 scale-100' 
                : 'opacity-0 translate-y-10 scale-95'
            }`}
          >
            {/* Gradient Background Glow */}
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-100 to-teal-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
            
            {/* Dashboard Card */}
            <div className="relative transform transition-transform duration-500 hover:scale-[1.01]">
              <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100">
                {/* Dashboard Content - Sliding Carousel */}
                <div className="relative bg-[#f0f4f8] h-[500px] overflow-hidden" style={{ fontFamily: "'Inter', sans-serif" }}>
                  {/* Cards Container - Horizontal sliding with infinite loop */}
                  <div 
                    ref={carouselRef}
                    className={`flex h-full ${isTransitioning ? 'transition-transform duration-[2000ms] ease-in-out' : ''}`}
                    style={{ transform: `translateX(-${activeCardIndex * 100}%)` }}
                  >
                    {/* Applied Jobs Card - Index 0 */}
                    <section className="w-full h-full flex-shrink-0 relative overflow-hidden flex flex-col" style={{ 
                      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                      border: '1px solid rgba(226, 232, 240, 0.8)',
                      borderRadius: '6px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                      {/* Top Gradient Border */}
                      <div className="absolute top-0 left-0 right-0 h-1" style={{ 
                        background: 'linear-gradient(90deg, #1e4a5f, #4fb3a9)',
                        borderRadius: '6px 6px 0 0'
                      }}></div>
                      <div className="p-6 flex flex-col h-full">
                        <h2 className="text-lg font-bold text-[#1e4a5f] mb-4 font-display">Applied Jobs <span className="text-[#64748b] font-medium text-sm">(12)</span></h2>
                        <ul className="space-y-3 flex-1">
                              <li className="flex justify-between items-start border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#1e4a5f] text-sm mb-1.5 font-body">Senior UI/UX Designer - Acme Corp</p>
                                  <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Pending</span>
                                </div>
                                <div className="flex items-center text-xs text-[#64748b] ml-3 flex-shrink-0">
                                  <span>Oct 26</span>
                                  <svg className="h-3.5 w-3.5 ml-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                  </svg>
                                </div>
                              </li>
                              <li className="flex justify-between items-start border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#1e4a5f] text-sm mb-1.5 font-body">Product Manager - TechSolutions</p>
                                  <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">Under Review</span>
                                </div>
                                <div className="flex items-center text-xs text-[#64748b] ml-3 flex-shrink-0">
                                  <span>Oct 24</span>
                                  <svg className="h-3.5 w-3.5 ml-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                  </svg>
                                </div>
                              </li>
                              <li className="flex justify-between items-start">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#1e4a5f] text-sm mb-1.5 font-body">Frontend Developer - InnovateX</p>
                                  <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Pending</span>
                                </div>
                                <div className="flex items-center text-xs text-[#64748b] ml-3 flex-shrink-0">
                                  <span>Oct 22</span>
                                  <svg className="h-3.5 w-3.5 ml-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                  </svg>
                                </div>
                              </li>
                        </ul>
                      </div>
                    </section>

                    {/* Submission Proofs Card - Index 1 */}
                    <section className="w-full h-full flex-shrink-0 relative overflow-hidden flex flex-col" style={{ 
                      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                      border: '1px solid rgba(226, 232, 240, 0.8)',
                      borderRadius: '6px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                      {/* Top Gradient Border */}
                      <div className="absolute top-0 left-0 right-0 h-1" style={{ 
                        background: 'linear-gradient(90deg, #1e4a5f, #4fb3a9)',
                        borderRadius: '6px 6px 0 0'
                      }}></div>
                      <div className="p-6 flex flex-col h-full">
                        <h2 className="text-lg font-bold text-[#1e4a5f] mb-4 font-display">Submission Proofs <span className="text-[#64748b] font-medium text-sm">(12)</span></h2>
                        <ul className="space-y-3 flex-1">
                              <li className="flex justify-between items-center border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4fb3a9] to-[#357a7a] flex items-center justify-center mr-3 flex-shrink-0 shadow-sm">
                                    <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-[#1e4a5f] text-sm mb-0.5 font-body">Acme Corp - Verified</p>
                                    <p className="text-xs text-[#64748b]">Oct 26, 10:15 AM</p>
                                  </div>
                                </div>
                                <a className="text-[#4fb3a9] font-semibold text-xs hover:text-[#357a7a] transition-colors ml-3 flex-shrink-0 font-body" href="#" style={{ textDecoration: 'none' }}>View</a>
                              </li>
                              <li className="flex justify-between items-center border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4fb3a9] to-[#357a7a] flex items-center justify-center mr-3 flex-shrink-0 shadow-sm">
                                    <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-[#1e4a5f] text-sm mb-0.5 font-body">TechSolutions - Verified</p>
                                    <p className="text-xs text-[#64748b]">Oct 24, 02:30 PM</p>
                                  </div>
                                </div>
                                <a className="text-[#4fb3a9] font-semibold text-xs hover:text-[#357a7a] transition-colors ml-3 flex-shrink-0 font-body" href="#" style={{ textDecoration: 'none' }}>View</a>
                              </li>
                              <li className="flex justify-between items-center">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4fb3a9] to-[#357a7a] flex items-center justify-center mr-3 flex-shrink-0 shadow-sm">
                                    <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-[#1e4a5f] text-sm mb-0.5 font-body">InnovateX - Verified</p>
                                    <p className="text-xs text-[#64748b]">Oct 22, 11:45 AM</p>
                                  </div>
                                </div>
                                <a className="text-[#4fb3a9] font-semibold text-xs hover:text-[#357a7a] transition-colors ml-3 flex-shrink-0 font-body" href="#" style={{ textDecoration: 'none' }}>View</a>
                              </li>
                        </ul>
                      </div>
                    </section>

                    {/* Tailored Resumes Card - Index 2 */}
                    <section className="w-full h-full flex-shrink-0 relative overflow-hidden flex flex-col" style={{ 
                      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                      border: '1px solid rgba(226, 232, 240, 0.8)',
                      borderRadius: '6px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                      {/* Top Gradient Border */}
                      <div className="absolute top-0 left-0 right-0 h-1" style={{ 
                        background: 'linear-gradient(90deg, #1e4a5f, #4fb3a9)',
                        borderRadius: '6px 6px 0 0'
                      }}></div>
                      <div className="p-6 flex flex-col h-full">
                        <h2 className="text-lg font-bold text-[#1e4a5f] mb-4 font-display">Tailored Resumes <span className="text-[#64748b] font-medium text-sm">(5)</span></h2>
                        <ul className="space-y-3 mb-4">
                              <li className="flex justify-between items-center border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center mr-3 flex-shrink-0 border border-red-100">
                                    <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                    </svg>
                                  </div>
                                  <p className="font-semibold text-[#1e4a5f] text-sm font-body truncate">UX_Designer_Acme.pdf</p>
                                </div>
                                <button className="text-[#64748b] hover:text-[#4fb3a9] transition-colors ml-3 flex-shrink-0 p-1.5 rounded-md hover:bg-gray-50">
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                                  </svg>
                                </button>
                              </li>
                              <li className="flex justify-between items-center">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center mr-3 flex-shrink-0 border border-red-100">
                                    <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                    </svg>
                                  </div>
                                  <p className="font-semibold text-[#1e4a5f] text-sm font-body truncate">Product_Mgr_Tech.pdf</p>
                                </div>
                                <button className="text-[#64748b] hover:text-[#4fb3a9] transition-colors ml-3 flex-shrink-0 p-1.5 rounded-md hover:bg-gray-50">
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                                  </svg>
                                </button>
                              </li>
                        </ul>
                        {/* Resume Preview Images */}
                        <div className="mt-auto pt-4 border-t border-gray-200">
                          <p className="text-xs text-[#64748b] font-medium mb-2.5 font-body">Resume Previews</p>
                          <div className="flex gap-3 flex-wrap">
                            <div className="w-32 h-40 rounded border border-gray-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-all hover:scale-105 cursor-pointer relative">
                              <div className="w-full h-full bg-gradient-to-b from-blue-50 to-white p-2.5 flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
                                <div className="h-2.5 bg-blue-200 rounded mb-2"></div>
                                <div className="text-[9px] font-semibold text-[#1e4a5f] mb-1 leading-tight">John Smith</div>
                                <div className="text-[8px] text-[#64748b] mb-1.5 leading-tight">UI/UX Designer</div>
                                <div className="h-0.5 bg-gray-100 rounded mb-1.5 mt-0.5"></div>
                                <div className="text-[8px] text-[#1e4a5f] mb-1 leading-tight font-medium">Experience</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• 5+ years design</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Figma, Sketch</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Portfolio ready</div>
                                <div className="text-[8px] text-[#64748b] leading-tight">• Award winner</div>
                              </div>
                            </div>
                            <div className="w-32 h-40 rounded border border-gray-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-all hover:scale-105 cursor-pointer relative">
                              <div className="w-full h-full bg-gradient-to-b from-green-50 to-white p-2.5 flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
                                <div className="h-2.5 bg-green-200 rounded mb-2"></div>
                                <div className="text-[9px] font-semibold text-[#1e4a5f] mb-1 leading-tight">Sarah Johnson</div>
                                <div className="text-[8px] text-[#64748b] mb-1.5 leading-tight">Product Manager</div>
                                <div className="h-0.5 bg-gray-100 rounded mb-1.5 mt-0.5"></div>
                                <div className="text-[8px] text-[#1e4a5f] mb-1 leading-tight font-medium">Skills</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Agile, Scrum</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Data analysis</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Team leadership</div>
                                <div className="text-[8px] text-[#64748b] leading-tight">• 7+ years PM</div>
                              </div>
                            </div>
                            <div className="w-32 h-40 rounded border border-gray-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-all hover:scale-105 cursor-pointer relative">
                              <div className="w-full h-full bg-gradient-to-b from-purple-50 to-white p-2.5 flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
                                <div className="h-2.5 bg-purple-200 rounded mb-2"></div>
                                <div className="text-[9px] font-semibold text-[#1e4a5f] mb-1 leading-tight">Michael Chen</div>
                                <div className="text-[8px] text-[#64748b] mb-1.5 leading-tight">Frontend Dev</div>
                                <div className="h-0.5 bg-gray-100 rounded mb-1.5 mt-0.5"></div>
                                <div className="text-[8px] text-[#1e4a5f] mb-1 leading-tight font-medium">Tech Stack</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• React, TypeScript</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Next.js, Node.js</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• 8+ years exp</div>
                                <div className="text-[8px] text-[#64748b] leading-tight">• Open source</div>
                              </div>
                            </div>
                            <div className="w-32 h-40 rounded border border-gray-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-all hover:scale-105 cursor-pointer relative">
                              <div className="w-full h-full bg-gradient-to-b from-orange-50 to-white p-2.5 flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
                                <div className="h-2.5 bg-orange-200 rounded mb-2"></div>
                                <div className="text-[9px] font-semibold text-[#1e4a5f] mb-1 leading-tight">Emily Davis</div>
                                <div className="text-[8px] text-[#64748b] mb-1.5 leading-tight">Data Scientist</div>
                                <div className="h-0.5 bg-gray-100 rounded mb-1.5 mt-0.5"></div>
                                <div className="text-[8px] text-[#1e4a5f] mb-1 leading-tight font-medium">Expertise</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• Python, SQL</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• ML, Analytics</div>
                                <div className="text-[8px] text-[#64748b] mb-0.5 leading-tight">• PhD in CS</div>
                                <div className="text-[8px] text-[#64748b] leading-tight">• Published papers</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Company Responses Card - Index 3 */}
                    <section className="w-full h-full flex-shrink-0 relative overflow-hidden flex flex-col" style={{ 
                      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                      border: '1px solid rgba(226, 232, 240, 0.8)',
                      borderRadius: '6px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                      {/* Top Gradient Border */}
                      <div className="absolute top-0 left-0 right-0 h-1" style={{ 
                        background: 'linear-gradient(90deg, #1e4a5f, #4fb3a9)',
                        borderRadius: '6px 6px 0 0'
                      }}></div>
                      <div className="p-6 flex flex-col h-full">
                        <div className="flex justify-between mb-4 items-center">
                          <h2 className="text-lg font-bold text-[#1e4a5f] font-display">Company Responses <span className="text-[#64748b] font-medium text-sm">(3)</span></h2>
                          <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-200">
                            <svg className="h-4 w-4 text-[#64748b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                            </svg>
                          </div>
                        </div>
                        <ul className="space-y-3 flex-1">
                              <li className="flex justify-between border-b border-gray-200 pb-3 last:border-b-0 items-center">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mr-3 flex-shrink-0 border border-gray-200 shadow-sm overflow-hidden">
                                    <img 
                                      src="https://logo.clearbit.com/amazon.com" 
                                      alt="Amazon" 
                                      className="w-full h-full object-contain p-1"
                                      onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg';
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-[#1e4a5f] leading-tight text-sm truncate font-body">Amazon</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-800 border border-green-200">Interview</span>
                                      <span className="text-xs text-[#64748b]">Oct 27</span>
                                    </div>
                                  </div>
                                </div>
                              </li>
                              <li className="flex justify-between border-b border-gray-200 pb-3 last:border-b-0 items-center">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mr-3 flex-shrink-0 border border-gray-200 shadow-sm overflow-hidden">
                                    <img 
                                      src="https://logo.clearbit.com/google.com" 
                                      alt="Google" 
                                      className="w-full h-full object-contain p-1"
                                      onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg';
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-[#1e4a5f] leading-tight text-sm truncate font-body">Google</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">Phone Screening</span>
                                      <span className="text-xs text-[#64748b]">Oct 25</span>
                                    </div>
                                  </div>
                                </div>
                              </li>
                              <li className="flex justify-between items-center">
                                <div className="flex items-center flex-1 min-w-0">
                                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mr-3 flex-shrink-0 border border-gray-200 shadow-sm overflow-hidden">
                                    <img 
                                      src="https://logo.clearbit.com/microsoft.com" 
                                      alt="Microsoft" 
                                      className="w-full h-full object-contain p-1"
                                      onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg';
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-[#1e4a5f] leading-tight text-sm truncate font-body">Microsoft</p>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Assessment</span>
                                      <span className="text-xs text-[#64748b]">Oct 22</span>
                                    </div>
                                  </div>
                                </div>
                              </li>
                        </ul>
                      </div>
                    </section>

                    {/* Duplicate of First Card - Index 4 (for seamless loop) */}
                    <section className="w-full h-full flex-shrink-0 relative overflow-hidden flex flex-col" style={{ 
                      background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                      border: '1px solid rgba(226, 232, 240, 0.8)',
                      borderRadius: '6px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                      {/* Top Gradient Border */}
                      <div className="absolute top-0 left-0 right-0 h-1" style={{ 
                        background: 'linear-gradient(90deg, #1e4a5f, #4fb3a9)',
                        borderRadius: '6px 6px 0 0'
                      }}></div>
                      <div className="p-6 flex flex-col h-full">
                        <h2 className="text-lg font-bold text-[#1e4a5f] mb-4 font-display">Applied Jobs <span className="text-[#64748b] font-medium text-sm">(12)</span></h2>
                        <ul className="space-y-3 flex-1">
                              <li className="flex justify-between items-start border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#1e4a5f] text-sm mb-1.5 font-body">Senior UI/UX Designer - Acme Corp</p>
                                  <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Pending</span>
                                </div>
                                <div className="flex items-center text-xs text-[#64748b] ml-3 flex-shrink-0">
                                  <span>Oct 26</span>
                                  <svg className="h-3.5 w-3.5 ml-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                  </svg>
                                </div>
                              </li>
                              <li className="flex justify-between items-start border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#1e4a5f] text-sm mb-1.5 font-body">Product Manager - TechSolutions</p>
                                  <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">Under Review</span>
                                </div>
                                <div className="flex items-center text-xs text-[#64748b] ml-3 flex-shrink-0">
                                  <span>Oct 24</span>
                                  <svg className="h-3.5 w-3.5 ml-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                  </svg>
                                </div>
                              </li>
                              <li className="flex justify-between items-start">
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-[#1e4a5f] text-sm mb-1.5 font-body">Frontend Developer - InnovateX</p>
                                  <span className="inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-200">Pending</span>
                                </div>
                                <div className="flex items-center text-xs text-[#64748b] ml-3 flex-shrink-0">
                                  <span>Oct 22</span>
                                  <svg className="h-3.5 w-3.5 ml-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                  </svg>
                                </div>
                              </li>
                        </ul>
                      </div>
                    </section>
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

export default Hero;