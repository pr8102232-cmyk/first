import React, { useState, useEffect, useRef, useCallback, TouchEvent } from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCards, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-cards';

// Animated Image Slider Component for Slide 2
const AnimatedImageSlider: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const images = [
    '/Client Interaction 1.png',
    '/Client Interaction 2.png',
    '/FirstStep Office Image.png'
  ];

  // Role labels for the first image (5 people walking)
  const roleLabels = [
    { role: 'Job Collector', position: 'right-[52%] top-[32%]', color: 'bg-teal-500' },
    { role: 'Ops Manager', position: 'right-[70%] top-[32%]', color: 'bg-blue-500' },
    { role: 'CS Manager', position: 'right-[37%] top-[30%]', color: 'bg-purple-400' },
    { role: 'Job Collector', position: 'right-[-8%] top-[32%]', color: 'bg-teal-500' },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <div className="w-full h-full bg-white relative overflow-hidden flex items-center justify-center">
      {images.map((src, index) => (
        <div
          key={src}
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <img
            src={src}
            alt={`FirstStep Team Client Interaction ${index + 1}`}
            className="w-full h-full object-contain"
          />
          
          {/* Role labels - only show on first image */}
          {index === 0 && roleLabels.map((label, i) => (
            <div
              key={i}
              className={`absolute ${label.position} transform -translate-x-1/2 flex flex-col items-center`}
            >
              <div className={`${label.color} text-white text-[6px] sm:text-[8px] md:text-[9px] font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full shadow-lg whitespace-nowrap`}>
                {label.role}
              </div>
              <div className={`w-0 h-0 border-l-[4px] border-r-[4px] border-t-[6px] border-l-transparent border-r-transparent ${label.color.replace('bg-', 'border-t-')}`} />
            </div>
          ))}
          
          {/* Favicon watermark at bottom right - higher position for last image */}
          <img
            src="/favicon.ico"
            alt="FirstStep"
            className={`absolute right-2 w-10 h-10 ${index === 2 ? 'bottom-36' : 'bottom-16'}`}
          />
        </div>
      ))}
    </div>
  );
};

interface SlideData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  features: string[];
  renderCard: () => React.ReactNode;
  ctaText?: string;
}

// Company Responses UI Component
const CompanyResponses = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col">
      <div className="mb-0.5 flex-shrink-0">
        <h2 className="text-xs font-bold text-gray-900">Access Responses</h2>
      </div>
      <div className="flex-1 overflow-auto border border-gray-200 rounded">
        <table className="w-full text-left text-[9px]">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="py-0.5 px-1.5 font-bold uppercase text-gray-700">Company</th>
              <th className="py-0.5 px-1 font-bold uppercase text-gray-700">Response</th>
              <th className="py-0.5 px-1 font-bold uppercase text-gray-700">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.google.com/favicon.ico" alt="Google" className="w-2 h-2 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Google</span>
                </div>
              </td>
              <td className="py-0.5 px-1">
                <span className="inline-flex px-1 py-0.5 rounded-full text-[8px] font-medium bg-[#4F9C96] text-white">Phone</span>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 27</td>
            </tr>
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.amazon.com/favicon.ico" alt="Amazon" className="w-2 h-2 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Amazon</span>
                </div>
              </td>
              <td className="py-0.5 px-1">
                <span className="inline-flex px-1 py-0.5 rounded-full text-[8px] font-medium bg-[#3E7B35] text-white">Interview</span>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 27</td>
            </tr>
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.microsoft.com/favicon.ico" alt="Microsoft" className="w-2 h-2 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Microsoft</span>
                </div>
              </td>
              <td className="py-0.5 px-1">
                <span className="inline-flex px-1 py-0.5 rounded-full text-[8px] font-medium bg-[#E67E08] text-white">Assess</span>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 27</td>
            </tr>
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.meta.com/favicon.ico" alt="Meta" className="w-2 h-2 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Meta</span>
                </div>
              </td>
              <td className="py-0.5 px-1">
                <span className="inline-flex px-1 py-0.5 rounded-full text-[8px] font-medium bg-[#4F9C96] text-white">Phone</span>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 19</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Recruiter Outreach UI Component
const RecruiterOutreach = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col overflow-auto">
      <div className="mb-0.5 flex-shrink-0">
        <h2 className="text-xs font-bold text-gray-900 mb-0.5">Recruiter Outreach</h2>
        <span className="bg-teal-100 text-teal-700 px-1 py-0.5 rounded-full text-[8px] font-medium">5,000+ Recruiters</span>
      </div>
      <div className="space-y-0.5 flex-1">
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">JD</div>
            <div className="min-w-0">
              <h4 className="text-[10px] font-bold text-gray-900 truncate">John Davidson</h4>
              <p className="text-[8px] text-gray-500">Recruiter @ Google</p>
            </div>
            <button className="px-1 py-0.5 bg-[#4fb3a9] text-white rounded text-[7px] font-medium flex-shrink-0 ml-24">Email</button>
          </div>
        </div>
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">SM</div>
            <div className="min-w-0">
              <h4 className="text-[10px] font-bold text-gray-900 truncate">Sarah Miller</h4>
              <p className="text-[8px] text-gray-500">Recruiter @ Amazon</p>
            </div>
            <button className="px-1 py-0.5 bg-[#4fb3a9] text-white rounded text-[7px] font-medium flex-shrink-0 ml-20">Email</button>
          </div>
        </div>
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">MK</div>
            <div className="min-w-0">
              <h4 className="text-[10px] font-bold text-gray-900 truncate">Mike Kim</h4>
              <p className="text-[8px] text-gray-500">Manager @ Meta</p>
            </div>
            <button className="px-1 py-0.5 bg-[#4fb3a9] text-white rounded text-[7px] font-medium flex-shrink-0 ml-24">Email</button>
          </div>
        </div>
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">AL</div>
            <div className="min-w-0">
              <h4 className="text-[10px] font-bold text-gray-900 truncate">Alex Lee</h4>
              <p className="text-[8px] text-gray-500">Talent @ Netflix</p>
            </div>
            <button className="px-1 py-0.5 bg-[#4fb3a9] text-white rounded text-[7px] font-medium flex-shrink-0 ml-24">Email</button>
          </div>
        </div>
      </div>
    </div>
  );
};



// Submission Proofs UI Component
const SubmissionProofs = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col">
      <div className="mb-0.5 flex-shrink-0">
        <h2 className="text-xs font-bold text-gray-900">View Submissions</h2>
      </div>
      <div className="flex-1 overflow-auto border border-gray-200 rounded">
        <table className="w-full text-left text-[9px]">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="py-0.5 px-1.5 font-bold uppercase text-gray-700">File Name</th>
              <th className="py-0.5 px-1 font-bold uppercase text-gray-700">Date</th>
              <th className="py-0.5 px-1 font-bold uppercase text-gray-700 text-center">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <svg className="w-2.5 h-2.5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                  <span className="text-[9px] text-gray-600 truncate">Google_SWE.pdf</span>
                </div>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 27</td>
              <td className="py-0.5 px-1 text-center">
                <svg className="w-2.5 h-2.5 text-[#1e3a5f] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </td>
            </tr>
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <svg className="w-2.5 h-2.5 text-blue-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                  <span className="text-[9px] text-gray-600 truncate">Amazon_PM.docx</span>
                </div>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 24</td>
              <td className="py-0.5 px-1 text-center">
                <svg className="w-2.5 h-2.5 text-[#1e3a5f] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </td>
            </tr>
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <svg className="w-2.5 h-2.5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-[9px] text-gray-600 truncate">Microsoft_DA.png</span>
                </div>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 20</td>
              <td className="py-0.5 px-1 text-center">
                <svg className="w-2.5 h-2.5 text-[#1e3a5f] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </td>
            </tr>
            <tr>
              <td className="py-0.5 px-1.5">
                <div className="flex items-center gap-0.5">
                  <svg className="w-2.5 h-2.5 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                  <span className="text-[9px] text-gray-600 truncate">Meta_UX.pdf</span>
                </div>
              </td>
              <td className="py-0.5 px-1 text-gray-500">Nov 18</td>
              <td className="py-0.5 px-1 text-center">
                <svg className="w-2.5 h-2.5 text-[#1e3a5f] mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Resume Access UI Component
const ResumeAccess = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col overflow-auto">
      <div className="mb-0.5 flex-shrink-0">
        <h2 className="text-xs font-bold text-gray-900 mb-0.5">Resume Access</h2>
        <div className="flex border-b border-gray-200">
          <button className="pb-0.5 text-[9px] font-semibold border-b-2 border-black text-gray-900">All Resumes</button>
        </div>
      </div>
      <div className="space-y-1 flex-1">
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-1 mb-0.5">
            <div className="relative w-5 h-6 flex-shrink-0">
              <svg className="w-5 h-6 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
              </svg>
              <span className="bg-[#2E7D68] text-white text-[5px] font-bold px-0.5 rounded-sm absolute bottom-0 right-0">PDF</span>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <h4 className="text-[10px] font-bold text-[#2E7D68] truncate">Resume_Google.pdf</h4>
              <span className="text-[8px] text-gray-400">Oct 16, 2025</span>
            </div>
          </div>
          <div className="flex gap-1">
            <button className="flex-1 py-0.5 rounded border border-gray-300 text-gray-600 font-medium text-[8px]">View</button>
            <button className="flex-1 py-0.5 rounded bg-[#1f4e5f] text-white font-medium text-[8px]">Download</button>
          </div>
        </div>
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-1 mb-0.5">
            <div className="relative w-5 h-6 flex-shrink-0">
              <svg className="w-5 h-6 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
              </svg>
              <span className="bg-[#2E7D68] text-white text-[5px] font-bold px-0.5 rounded-sm absolute bottom-0 right-0">PDF</span>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <h4 className="text-[10px] font-bold text-[#2E7D68] truncate">CV_Amazon.pdf</h4>
              <span className="text-[8px] text-gray-400">Oct 16, 2025</span>
            </div>
          </div>
          <div className="flex gap-1">
            <button className="flex-1 py-0.5 rounded border border-gray-300 text-gray-600 font-medium text-[8px]">View</button>
            <button className="flex-1 py-0.5 rounded bg-[#1f4e5f] text-white font-medium text-[8px]">Download</button>
          </div>
        </div>
        <div className="bg-white rounded p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-1 mb-0.5">
            <div className="relative w-5 h-6 flex-shrink-0">
              <svg className="w-5 h-6 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
              </svg>
              <span className="bg-[#2E7D68] text-white text-[5px] font-bold px-0.5 rounded-sm absolute bottom-0 right-0">PDF</span>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <h4 className="text-[10px] font-bold text-[#2E7D68] truncate">CV_Microsoft.pdf</h4>
              <span className="text-[8px] text-gray-400">Oct 14, 2025</span>
            </div>
          </div>
          <div className="flex gap-1">
            <button className="flex-1 py-0.5 rounded border border-gray-300 text-gray-600 font-medium text-[8px]">View</button>
            <button className="flex-1 py-0.5 rounded bg-[#1f4e5f] text-white font-medium text-[8px]">Download</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Applied Jobs Tracker UI Component
const AppliedJobsTracker = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col overflow-auto">
      <div className="mb-1 flex-shrink-0">
        <h2 className="text-xs font-bold text-gray-900 mb-0.5">Applied Jobs</h2>
        <div className="flex gap-3 mb-0.5">
          <button className="text-[10px] font-semibold text-gray-900 border-b-2 border-gray-900 pb-0.5">Date View</button>
          <button className="text-[10px] font-medium text-gray-400 pb-0.5">Company View</button>
        </div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-1.5 flex items-center pointer-events-none">
            <svg className="w-2.5 h-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input className="block w-full pl-5 pr-1.5 py-1 border border-gray-200 rounded text-[9px] bg-white placeholder-gray-400" placeholder="Search by company name..." type="text" />
        </div>
      </div>
      <div className="space-y-1 flex-1 overflow-auto">
        <div className="bg-white border border-gray-100 rounded p-1.5 shadow-sm">
          <div className="flex items-start gap-1">
            <div className="w-5 h-5 rounded bg-white flex items-center justify-center border border-gray-100 overflow-hidden flex-shrink-0">
              <img alt="Google" className="w-3 h-3 object-contain" src="https://www.google.com/favicon.ico" />
            </div>
            <div className="flex-grow min-w-0">
              <div className="flex items-start mb-0.5 gap-2">
                <h3 className="text-[10px] font-bold text-gray-900">Program Manager</h3>
                <button className="px-1 py-0.5 border border-[#1f4e5f] rounded text-[7px] font-medium text-[#1f4e5f] bg-white flex-shrink-0">Job Post</button>
              </div>
              <p className="text-[8px] text-gray-500">Job: A problem isn't truly solved until it's solved for all...</p>
              <button className="text-[7px] text-[#1f4e5f] font-medium">More...</button>
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-100 rounded p-1.5 shadow-sm">
          <div className="flex items-start gap-1">
            <div className="w-5 h-5 rounded bg-white flex items-center justify-center border border-gray-100 overflow-hidden flex-shrink-0">
              <img alt="Microsoft" className="w-3 h-3 object-contain" src="https://www.microsoft.com/favicon.ico" />
            </div>
            <div className="flex-grow min-w-0">
              <div className="flex items-start mb-0.5 gap-2">
                <h3 className="text-[10px] font-bold text-gray-900">Software Engineer, Azure</h3>
                <button className="px-1 py-0.5 border border-[#1f4e5f] rounded text-[7px] font-medium text-[#1f4e5f] bg-white flex-shrink-0">Job Post</button>
              </div>
              <p className="text-[8px] text-gray-500">Job: The Knowledge and Information Partnerships team i...</p>
              <button className="text-[7px] text-[#1f4e5f] font-medium">More...</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Dashboard Card Swiper Component for Slide 1
const DashboardCardSwiper: React.FC = () => {
  const dashboardCards = [
    { id: 1, title: 'Applied Jobs', component: <AppliedJobsTracker /> },
    { id: 2, title: 'Resume Access', component: <ResumeAccess /> },
    { id: 3, title: 'Submission Proofs', component: <SubmissionProofs /> },
    { id: 4, title: 'Track Responses', component: <CompanyResponses /> },
    { id: 5, title: 'Recruiter Outreach', component: <RecruiterOutreach /> },
  ];

  return (
    <div className="w-full h-full relative overflow-hidden flex items-center justify-center p-2 sm:p-4">
      {/* Animated Background Circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-32 h-32 bg-gradient-to-br from-teal-400/20 to-cyan-500/20 rounded-full blur-2xl animate-pulse" style={{ top: '5%', left: '5%', animationDelay: '0s', animationDuration: '4s' }} />
        <div className="absolute w-24 h-24 bg-gradient-to-br from-purple-400/20 to-pink-500/20 rounded-full blur-2xl animate-pulse" style={{ top: '50%', right: '5%', animationDelay: '1s', animationDuration: '5s' }} />
        <div className="absolute w-36 h-36 bg-gradient-to-br from-blue-400/15 to-indigo-500/15 rounded-full blur-3xl animate-pulse" style={{ bottom: '10%', left: '15%', animationDelay: '2s', animationDuration: '6s' }} />
        <div className="absolute w-20 h-20 bg-gradient-to-br from-emerald-400/20 to-teal-500/20 rounded-full blur-xl animate-pulse" style={{ top: '20%', right: '20%', animationDelay: '0.5s', animationDuration: '3s' }} />
        <div className="absolute w-28 h-28 bg-gradient-to-br from-amber-400/15 to-orange-500/15 rounded-full blur-2xl animate-pulse" style={{ bottom: '30%', right: '5%', animationDelay: '1.5s', animationDuration: '4.5s' }} />
      </div>

      {/* Swiper Container - Fills container */}
      <div className="relative z-10 w-[95%] h-[300px]">
        <Swiper
          effect={'cards'}
          grabCursor={true}
          modules={[EffectCards, Autoplay]}
          className="dashboard-swiper h-full"
          loop={true}
          speed={600}
          autoplay={{
            delay: 2500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          cardsEffect={{
            slideShadows: true,
            perSlideOffset: 8,
            perSlideRotate: 2,
          }}
        >
          {dashboardCards.map((card) => (
            <SwiperSlide key={card.id} className="!h-full">
              <div className="w-full h-full bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-200">
                {card.component}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      
    </div>
  );
};

// Image Carousel Component for Slide 4
const ImageCarousel: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const images = [
    '/hero/resume-builder.png',
    '/hero/portfolio-templates.png'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4000); // Change image every 4 seconds

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <div className="w-full h-full bg-slate-50 relative overflow-hidden flex items-center justify-center">
      {images.map((src, index) => (
        <img
          key={src}
          src={src}
          alt={index === 0 ? "AI Resume Builder Interface" : "Portfolio Templates"}
          className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        />
      ))}
      {/* Subtle overlay to soften the image inside the card */}
      <div className="absolute inset-0 bg-slate-900/5 z-20 pointer-events-none" />
    </div>
  );
};

const Hero: React.FC = () => {
  const { elementRef: heroRef, isVisible: heroVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const autoSlideInterval = useRef<NodeJS.Timeout | null>(null);

  // Slide Data
  const slides: SlideData[] = [
    {
      id: 0,
      title: "One Login\nOne Dashboard",
      subtitle: "Everything about your job search, in one place",
      description: "Track job applications, resumes, interviews, status updates and learning center in one centralized dashboard. Stay organized and monitor progress in real time.",
      features: [],
      ctaText: "Explore Dashboard",
      renderCard: () => <DashboardCardSwiper />
    },
    {
      id: 1,
      title: "Your Personal Team for Landing the Job",
      subtitle: "Real people. Role-specific resumes. Error-free applications",
      description: "A dedicated team customizes your resume for each role and submits every application manually. This human-led process ensures accurate information, role relevance, and zero auto-fill errors so every application represents you at your best.",
      features: [],
      ctaText: "View Plans and Pricing",
      renderCard: () => <AnimatedImageSlider />
    },
    {
      id: 2,
      title: "Stop Applying.\nStart Preparing.",
      subtitle: "Time Saved means Time to Upskill",
      description: "With 3–5 hours reclaimed from your day, focus on what actually gets you hired. Access curated learning paths, solve coding challenges, and build confidence with AI-driven mock interviews.",
      features: [],
      ctaText: "Explore Interview Prep Center",
      renderCard: () => (
        <div className="w-full h-full bg-[#0F161E] text-white flex flex-col relative overflow-hidden">
      

          {/* Main Content */}
          <main className="flex-grow flex flex-col md:flex-row h-full relative overflow-hidden pt-8 sm:pt-10">
            {/* Arrow Divider - Desktop */}
            <div className="hidden md:flex absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
              <div className="bg-white p-1.5 sm:p-2 rounded-full shadow-2xl border-2 border-gray-900">
                <span className="text-lg sm:text-xl text-gray-900 animate-pulse">→</span>
              </div>
            </div>

            {/* Arrow Divider - Mobile */}
            <div className="md:hidden flex justify-center py-1 bg-[#0F161E] z-20">
              <div className="bg-white p-1 rounded-full shadow-lg">
                <span className="text-sm text-gray-900">↓</span>
              </div>
            </div>

            {/* Left Section - Stop Applying */}
            <section className="w-full md:w-1/2 bg-[#0F161E] relative flex flex-col items-center justify-center p-1 sm:p-1.5 border-r border-white/5 overflow-hidden">
              <div className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none">
                <div className="absolute top-4 left-1 text-xl sm:text-2xl transform -rotate-12 text-gray-600">📄</div>
                <div className="absolute bottom-8 right-2 text-lg sm:text-xl transform rotate-45 text-gray-500">⚠️</div>
                <div className="absolute top-1/2 left-2 text-base sm:text-lg transform -rotate-45 text-gray-700">⏳</div>
                <div className="absolute top-1/3 right-1 w-8 sm:w-12 h-8 sm:h-12 bg-red-500/10 rounded-full blur-3xl"></div>
              </div>
              <div className="relative z-10 w-full text-center md:text-left px-1">
                <h2 className="font-bold text-sm sm:text-base md:text-lg text-gray-400 mb-0.5">Chaotic /</h2>
                <h2 className="font-bold text-sm sm:text-base md:text-lg text-white mb-2 sm:mb-3 tracking-tight">Stop Applying</h2>
                <div className="mb-2 sm:mb-3 relative group">
                  <div className="bg-gray-800/50 rounded-lg sm:rounded-xl border border-gray-700 backdrop-blur-sm shadow-xl relative overflow-hidden">
                    <img 
                      alt="Stressed person at cluttered desk" 
                      className="w-full h-20 sm:h-28 md:h-32 object-cover rounded opacity-60 grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:opacity-80" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbaDAvsZly-gOKc9M1nR7_1CQqucZKaLJyAQVpzN556SHh0fKDK5UAczrhGoAYRLcDXE7JIzGOSTC-akrWIm-wW5nxN0YLvcGXFOjW2rIeecrVZVankCDkYlfDzJH0hjRgx2v4iwc4WM_GOd7XuUY8vLvHabnmHMqbKlmmkscXVt3SDWeU3iK_Ng0baEklId6M4NYfjfKHbl2GmMF40IfdFjTSt1nnKAuc7InsceBKwpMtEVvBa11_64Jt-VlxX4mH08u_Mv4g_bk"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-red-500/20 p-1 sm:p-1.5 rounded-full backdrop-blur-md border border-red-500/30">
                        <span className="text-red-400 text-sm sm:text-base">😞</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -top-0.5 -right-0.5 bg-gray-800 p-0.5 rounded text-[5px] sm:text-[6px] border border-gray-600 shadow-lg transform rotate-6">
                    <span className="text-red-300 font-mono block">REJECTED</span>
                  </div>
                  <div className="absolute bottom-0.5 -left-0.5 bg-gray-800 p-0.5 rounded text-[5px] sm:text-[6px] border border-gray-600 shadow-lg transform -rotate-3">
                    <span className="text-gray-400 font-mono block">100+ Applications</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] sm:text-xs md:text-sm font-light text-gray-300 leading-tight">
                    Time Saved = <span className="text-white font-semibold">Time to Upskill</span>
                  </p>
                  <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-400">
                    Focus on what gets you hired.
                  </p>
                </div>
              </div>
            </section>

            {/* Right Section - Start Preparing */}
            <section className="w-full md:w-1/2 bg-[#A3E4EA] relative flex flex-col items-center justify-center p-1 sm:p-1.5 text-gray-900 transition-colors duration-300 overflow-hidden">
              <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
                <div className="absolute top-6 right-2 text-lg sm:text-xl text-teal-700 opacity-50">✓</div>
                <div className="absolute bottom-6 left-1 text-xl sm:text-2xl text-teal-600 opacity-40">🎓</div>
                <div className="absolute top-1/2 right-3 w-12 sm:w-24 h-12 sm:h-24 bg-teal-400/20 rounded-full blur-3xl"></div>
              </div>
              <div className="relative z-10 w-full text-center md:text-right px-1">
                <h2 className="font-bold text-sm sm:text-base md:text-lg text-teal-900 mb-2 sm:mb-3 tracking-tight">Start Preparing</h2>
                <div className="mb-2 sm:mb-3 relative group">
                  <div className="bg-white/60 rounded-lg sm:rounded-xl border border-teal-200 backdrop-blur-md shadow-xl relative overflow-hidden" style={{ boxShadow: '0 0 20px rgba(45, 212, 191, 0.2)' }}>
                    <img 
                      alt="Confident developer coding" 
                      className="w-full h-20 sm:h-28 md:h-32 object-cover rounded shadow-sm" 
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuA5I1qZGlQrs1e-5o0pPXqDcR4QOA9wVNDtumL7iG-0Zzjv3mn2FWsf4TRjt_xXqcUqfTdYe3Al642U8tc6tWg39x5lYMOp8WeksVGKTn1VDdXracI5LRgHc0NhL2dKrl2omy9dyP5ESad_CjOp3wK9wSwn9rf0alE8-_qs0d6ocw5C7UTsevxDXYQnhDRDqeBt0HilUyIAZj1C9EHqykrmXifpqTWpS5O0082YDTfTPzeSZLuZmCb8vtaXFo43ITYehVuzBw3BS7Y"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-teal-900/10 backdrop-blur-[1px]">
                      <button className="bg-teal-600 text-white px-2 sm:px-3 py-1 rounded-full font-bold shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform text-[8px] sm:text-[10px]">
                        Mock Interview
                      </button>
                    </div>
                  </div>
                  <div className="absolute -top-1 -left-0.5 bg-white p-0.5 sm:p-1 rounded-lg shadow-lg flex items-center gap-0.5 animate-bounce" style={{ animationDuration: '3s' }}>
                    <span className="text-yellow-500 text-[10px] sm:text-xs">🏆</span>
                    <div className="text-left">
                      <span className="text-[5px] sm:text-[6px] text-gray-500 uppercase font-bold block">Status</span>
                      <span className="text-[6px] sm:text-[8px] font-bold text-gray-900 block">Hired</span>
                    </div>
                  </div>
                  
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] sm:text-xs md:text-sm font-medium text-teal-900 leading-tight">
                    Build confidence with <span className="bg-teal-200 px-0.5 rounded">AI-driven</span> mock interviews.
                  </p>
                  <div className="flex flex-col md:flex-row gap-1 sm:gap-2 justify-end items-center mt-2">
                    <div className="flex items-center gap-1 text-teal-800 text-[9px] sm:text-[10px] md:text-xs font-semibold">
                      <span className="text-xs">⏱️</span> Time Efficient
                    </div>
                    <div className="flex items-center gap-1 text-teal-800 text-[9px] sm:text-[10px] md:text-xs font-semibold">
                      <span className="text-xs">🧠</span> Smart Feedback
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </div>
      )
    },
    {
      id: 3,
      title: "Be More Than Just a PDF.",
      subtitle: "Your Resume Tells. Your Personal Portfolio Shows.",
      description: "Recruiters spend 6 seconds on a resume. Host your case studies and GitHub projects on a custom domain. Candidates with personal sites see 5x higher engagement.",
      features: [],
      ctaText: "View Templates (Starts at $49)",
      renderCard: () => <ImageCarousel />
    }
  ];

  // Navigation handlers (moved before useEffect to avoid stale closures)
  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  // Auto-slide effect
  useEffect(() => {
    if (isPaused) return;

    autoSlideInterval.current = setInterval(() => {
      handleNext();
    }, 5000);

    return () => {
      if (autoSlideInterval.current) clearInterval(autoSlideInterval.current);
    };
  }, [activeIndex, isPaused, handleNext]);

  // Swipe handlers
  const onTouchStart = (e: TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) handleNext();
    if (isRightSwipe) handlePrev();
  };

  const handleExploreDashboard = () => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={heroRef as React.RefObject<HTMLDivElement>}
      className="relative w-full min-h-fit flex flex-col justify-start overflow-hidden bg-slate-50 pt-0 pb-12"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh] bg-gradient-to-b from-slate-50 via-white to-slate-50 opacity-80" />
      </div>

      <div className={`relative z-10 w-full transition-all duration-1000 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

        {/* Slider Container */}
        <div className="relative w-full max-w-[1400px] mx-auto px-4 md:px-8">

          {/* Navigation Arrows */}
          <button
            onClick={handlePrev}
            className="hidden md:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-lg hover:bg-white text-slate-600 transition-all hover:scale-110 active:scale-95 border border-slate-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>

          <button
            onClick={handleNext}
            className="hidden md:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-30 w-12 h-12 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-lg hover:bg-white text-slate-600 transition-all hover:scale-110 active:scale-95 border border-slate-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>

          {/* Slides Track */}
          <div
            className="flex items-center justify-center min-h-[400px] sm:min-h-[450px] md:min-h-[500px]"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <div className="relative w-full h-[350px] sm:h-[400px] md:h-[420px] flex items-center justify-center perspective-1000">
              {slides.map((slide, index) => {
                // Calculate position relative to active index

                let zIndex = 0;
                let opacity = 0;

                let dist = index - activeIndex;
                if (dist > 1) dist -= slides.length;
                if (dist < -1) dist += slides.length;

                // Edge case for loop wrap with 4 items:
                if (activeIndex === 0 && index === slides.length - 1) dist = -1;
                if (activeIndex === slides.length - 1 && index === 0) dist = 1;

                const isActive = dist === 0;

                // Only render active, prev, and next for efficiency, (plus maybe one more for smooth exit if needed, but 3 is minimal)
                // Actually with 4 slides, everyone is a neighbor.
                const isVisible = true; // render all for smooth transitions in 4-slide setup

                if (!isVisible) return null;

                // We want: Prev (visible 1/4) | Active (Full) | Next (visible 1/4)
                // If Slide Width is ~66%, then side margins are ~17%.
                // We want the adjacent slide to sit closely.
                // Standard offset = 100% of slide width + gap.
                const xOffset = dist * 102;

                const scale = isActive ? 1 : 0.85;
                opacity = isActive ? 1 : 0.4;
                zIndex = isActive ? 20 : 10;

                // If it's the "far away" slide in a 4-slide setup (dist = 2 or -2), hide it or push it far back
                if (Math.abs(dist) > 1) {
                  opacity = 0;
                  zIndex = 0;
                }

                return (
                  <div
                    key={slide.id}
                    className="absolute top-0 bottom-0 left-0 right-0 mx-auto w-[90%] md:w-[70%] lg:w-[65%] h-full transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                    style={{
                      transform: `translateX(${xOffset}%) scale(${scale})`,
                      zIndex,
                      opacity,
                    }}
                  >
                    {/* The "Card" Content */}
                    {/* The "Card" Content */}
                    <div className="w-full h-full bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col lg:flex-row">
                      {/* Left: Text Content */}
                      <div className="w-full lg:w-1/2 p-4 sm:p-6 md:p-8 lg:p-12 flex flex-col justify-center space-y-3 sm:space-y-4 md:space-y-6 relative overflow-hidden">
                        {/* Subtle background flair for text Area */}
                        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-50 to-white z-0" />

                        <div className="relative z-10 space-y-3 sm:space-y-4 md:space-y-6">
                          <div className="space-y-2 sm:space-y-3 md:space-y-4">
                            <div className="w-8 sm:w-10 md:w-12 h-0.5 sm:h-1 bg-[#4fb3a9] rounded-full" />
                            <h3 className="text-xl sm:text-2xl md:text-2xl lg:text-3xl font-extrabold text-slate-950 font-display leading-tight" style={{ whiteSpace: 'pre-line' }}>
                              {slide.title}
                            </h3>
                            <h4 className="text-base sm:text-lg md:text-lg lg:text-xl font-semibold text-teal-600 font-display leading-snug">
                              {slide.subtitle}
                            </h4>
                          </div>

                          <p className="text-slate-600 text-xs sm:text-xs md:text-sm lg:text-sm leading-relaxed font-body">
                            {slide.description}
                          </p>

                          <div className="-mt-2 sm:-mt-3">
                            <button
                              onClick={handleExploreDashboard}
                              className="inline-flex items-center justify-center px-4 sm:px-5 md:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl text-white bg-[#4fb3a9] hover:bg-[#357a7a] transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                            >
                              {slide.ctaText || "Explore Dashboard"}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="w-full lg:w-1/2 bg-slate-50 relative flex items-center justify-center border-t lg:border-t-0 lg:border-l border-slate-100 min-h-[200px] sm:min-h-[250px] md:min-h-[300px]">
                        {/* We wrap the inner card logic in a container that looks nice */}
                        <div className="w-full max-w-[280px] sm:max-w-[350px] md:max-w-[450px] aspect-[4/5] shadow-xl rounded-lg sm:rounded-xl bg-white overflow-hidden transform transition-transform hover:scale-[1.02] duration-500">
                          {slide.renderCard()}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pagination Dots */}
          <div className="flex justify-center gap-2 sm:gap-3 mt-6 sm:mt-8 md:mt-10">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 sm:h-3 rounded-full transition-all duration-300 ${idx === activeIndex
                  ? 'bg-[#4fb3a9] w-6 sm:w-8'
                  : 'bg-slate-300 hover:bg-slate-400 w-2 sm:w-3'
                  }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Hero;
