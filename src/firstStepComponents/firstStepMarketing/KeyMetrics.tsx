import React from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

// Company Responses UI Component
const CompanyResponses = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-3 flex flex-col min-h-0">
      {/* Header */}
      <div className="mb-2 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 mb-1">Access Responses</h2>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-hidden border border-gray-200 rounded-lg">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-1.5 px-2 text-[8px] font-bold uppercase text-gray-700">Company</th>
              <th className="py-1.5 px-2 text-[8px] font-bold uppercase text-gray-700">Response</th>
              <th className="py-1.5 px-2 text-[8px] font-bold uppercase text-gray-700">Date</th>
              <th className="py-1.5 px-2 text-[8px] font-bold uppercase text-gray-700 text-center">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {/* Row 1 - Google */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1.5 px-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.google.com/favicon.ico" alt="Google" className="w-3 h-3 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Google</span>
                </div>
              </td>
              <td className="py-1.5 px-2">
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-medium bg-[#4F9C96] text-white">
                  Phone
                </span>
              </td>
              <td className="py-1.5 px-2 text-[9px] text-gray-500">Nov 27</td>
              <td className="py-1.5 px-2 text-center">
                <button className="text-gray-500 hover:text-teal-500 transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </td>
            </tr>
            {/* Row 2 - Amazon */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1.5 px-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.amazon.com/favicon.ico" alt="Amazon" className="w-3 h-3 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Amazon</span>
                </div>
              </td>
              <td className="py-1.5 px-2">
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-medium bg-[#3E7B35] text-white">
                  Interview
                </span>
              </td>
              <td className="py-1.5 px-2 text-[9px] text-gray-500">Nov 27</td>
              <td className="py-1.5 px-2 text-center">
                <button className="text-gray-500 hover:text-teal-500 transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </td>
            </tr>
            {/* Row 3 - Microsoft */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1.5 px-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.microsoft.com/favicon.ico" alt="Microsoft" className="w-3 h-3 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Microsoft</span>
                </div>
              </td>
              <td className="py-1.5 px-2">
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-medium bg-[#E67E08] text-white">
                  Assessment
                </span>
              </td>
              <td className="py-1.5 px-2 text-[9px] text-gray-500">Nov 27</td>
              <td className="py-1.5 px-2 text-center">
                <button className="text-gray-500 hover:text-teal-500 transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </td>
            </tr>
            {/* Row 4 - Meta */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1.5 px-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center border border-gray-100 overflow-hidden">
                    <img src="https://www.meta.com/favicon.ico" alt="Meta" className="w-3 h-3 object-contain" />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-900">Meta</span>
                </div>
              </td>
              <td className="py-1.5 px-2">
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[8px] font-medium bg-[#4F9C96] text-white">
                  Phone
                </span>
              </td>
              <td className="py-1.5 px-2 text-[9px] text-gray-500">Nov 19</td>
              <td className="py-1.5 px-2 text-center">
                <button className="text-gray-500 hover:text-teal-500 transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </button>
              </td>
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
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="mb-1.5 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 mb-1">Recruiter Outreach</h2>
        <div className="flex items-center gap-2 text-[8px] text-gray-500">
          <span className="bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded-full font-medium">5,000+ Recruiters</span>
        </div>
      </div>

      {/* Recruiter Cards */}
      <div className="space-y-1.5 flex-1">
        {/* Recruiter 1 */}
        <div className="bg-white rounded-lg p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">
              JD
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[9px] font-bold text-gray-900 truncate leading-tight">John Davidson</h4>
              <p className="text-[7px] text-gray-500">Sr. Recruiter @ Google</p>
            </div>
            <button className="px-1.5 py-0.5 bg-[#4fb3a9] text-white rounded text-[6px] font-medium hover:bg-teal-600 transition-colors flex-shrink-0">
              Email
            </button>
          </div>
          <div className="flex items-center gap-0.5 text-[6px] text-gray-400 truncate ml-7">
            <svg className="w-2 h-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="truncate">john.d@google.com</span>
          </div>
        </div>

        {/* Recruiter 2 */}
        <div className="bg-white rounded-lg p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">
              SM
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[9px] font-bold text-gray-900 truncate leading-tight">Sarah Miller</h4>
              <p className="text-[7px] text-gray-500">Tech Recruiter @ Amazon</p>
            </div>
            <button className="px-1.5 py-0.5 bg-[#4fb3a9] text-white rounded text-[6px] font-medium hover:bg-teal-600 transition-colors flex-shrink-0">
              Email
            </button>
          </div>
          <div className="flex items-center gap-0.5 text-[6px] text-gray-400 truncate ml-7">
            <svg className="w-2 h-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="truncate">sarah.m@amazon.com</span>
          </div>
        </div>

        {/* Recruiter 3 */}
        <div className="bg-white rounded-lg p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-1.5 mb-0.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-[8px] font-bold flex-shrink-0">
              MK
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[9px] font-bold text-gray-900 truncate leading-tight">Mike Kim</h4>
              <p className="text-[7px] text-gray-500">Hiring Manager @ Meta</p>
            </div>
            <button className="px-1.5 py-0.5 bg-[#4fb3a9] text-white rounded text-[6px] font-medium hover:bg-teal-600 transition-colors flex-shrink-0">
              Email
            </button>
          </div>
          <div className="flex items-center gap-0.5 text-[6px] text-gray-400 truncate ml-7">
            <svg className="w-2 h-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="truncate">mike.k@meta.com</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Delegate Jobs UI Component
const DelegateJobs = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="mb-1.5 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 mb-1">Delegate Jobs</h2>
      </div>

      {/* URL Input */}
      <div className="mb-1.5 flex-shrink-0">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
            <svg className="w-2.5 h-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <input
            className="block w-full pl-7 pr-2 py-1 border border-gray-200 rounded-lg text-[9px] bg-white placeholder-gray-400 shadow-sm"
            placeholder="Paste job URL here..."
            type="text"
          />
        </div>
      </div>

      {/* Delegated Jobs List */}
      <div className="space-y-1.5 flex-1">
        {/* Job 1 */}
        <div className="bg-white rounded-lg p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-1.5">
            <div className="w-5 h-5 rounded bg-white flex items-center justify-center border border-gray-100 overflow-hidden flex-shrink-0">
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-3 h-3 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[9px] font-bold text-gray-900 truncate leading-tight">Software Engineer L4</h4>
              <p className="text-[7px] text-gray-500">Google • Mountain View, CA</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="bg-green-100 text-green-700 px-1 py-0.5 rounded text-[6px] font-medium">In Progress</span>
              </div>
            </div>
          </div>
        </div>

        {/* Job 2 */}
        <div className="bg-white rounded-lg p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-1.5">
            <div className="w-5 h-5 rounded bg-white flex items-center justify-center border border-gray-100 overflow-hidden flex-shrink-0">
              <img src="https://www.microsoft.com/favicon.ico" alt="Microsoft" className="w-3 h-3 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[9px] font-bold text-gray-900 truncate leading-tight">Product Manager II</h4>
              <p className="text-[7px] text-gray-500">Microsoft • Seattle, WA</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="bg-blue-100 text-blue-700 px-1 py-0.5 rounded text-[6px] font-medium">Applied</span>
              </div>
            </div>
          </div>
        </div>

        {/* Job 3 */}
        <div className="bg-white rounded-lg p-1.5 border border-gray-100 shadow-sm">
          <div className="flex items-start gap-1.5">
            <div className="w-5 h-5 rounded bg-white flex items-center justify-center border border-gray-100 overflow-hidden flex-shrink-0">
              <img src="https://www.amazon.com/favicon.ico" alt="Amazon" className="w-3 h-3 object-contain" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[9px] font-bold text-gray-900 truncate leading-tight">Data Scientist</h4>
              <p className="text-[7px] text-gray-500">Amazon • New York, NY</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="bg-yellow-100 text-yellow-700 px-1 py-0.5 rounded text-[6px] font-medium">Pending</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Submission Proofs UI Component
const SubmissionProofs = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-2 flex flex-col min-h-0">
      {/* Header */}
      <div className="mb-1.5 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 mb-1">View Submissions</h2>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
            <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            className="block w-full pl-8 pr-2 py-1 border border-gray-200 rounded-lg text-xs bg-white placeholder-gray-400 shadow-sm"
            placeholder="Search Proofs..."
            type="text"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-hidden border border-gray-200 rounded-lg">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-1 px-2 text-[8px] font-bold uppercase text-gray-700">File Name</th>
              <th className="py-1 px-2 text-[8px] font-bold uppercase text-gray-700">Date</th>
              <th className="py-1 px-1 text-[8px] font-bold uppercase text-gray-700 text-center w-8">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {/* Row 1 */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1 px-2">
                <div className="flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                  <span className="text-[10px] text-gray-600 truncate">Google_SWE_Proof.pdf</span>
                </div>
              </td>
              <td className="py-1.5 px-2 text-[8px] text-gray-500 whitespace-nowrap">Nov 27</td>
              <td className="py-1 px-1 text-center">
                <button className="text-[#1e3a5f] hover:text-teal-500 transition-colors">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </td>
            </tr>
            {/* Row 2 */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1 px-2">
                <div className="flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-blue-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                  <span className="text-[10px] text-gray-600 truncate">Amazon_PM_Proof.docx</span>
                </div>
              </td>
              <td className="py-1.5 px-2 text-[8px] text-gray-500 whitespace-nowrap">Nov 24</td>
              <td className="py-1 px-1 text-center">
                <button className="text-[#1e3a5f] hover:text-teal-500 transition-colors">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </td>
            </tr>
            {/* Row 3 */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1 px-2">
                <div className="flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-[10px] text-gray-600 truncate">Microsoft_DA_Confirm.png</span>
                </div>
              </td>
              <td className="py-1.5 px-2 text-[8px] text-gray-500 whitespace-nowrap">Nov 20</td>
              <td className="py-1 px-1 text-center">
                <button className="text-[#1e3a5f] hover:text-teal-500 transition-colors">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </td>
            </tr>
            {/* Row 4 */}
            <tr className="hover:bg-teal-50/50 transition-colors">
              <td className="py-1 px-2">
                <div className="flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                  <span className="text-[10px] text-gray-600 truncate">Meta_UX_Submit.pdf</span>
                </div>
              </td>
              <td className="py-1.5 px-2 text-[8px] text-gray-500 whitespace-nowrap">Nov 18</td>
              <td className="py-1 px-1 text-center">
                <button className="text-[#1e3a5f] hover:text-teal-500 transition-colors">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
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
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-3 flex flex-col min-h-0">
      {/* Header */}
      <div className="mb-2 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 mb-2">Resume Access</h2>
        <div className="flex border-b border-gray-200">
          <button className="pb-1 px-1 mr-4 text-xs font-semibold border-b-2 border-black text-gray-900">
            All Resumes
          </button>
        </div>
      </div>

      {/* Resume Cards */}
      <div className="space-y-2 flex-1">
        {/* Resume Card 1 */}
        <div className="bg-white rounded-lg p-2 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-start gap-2 mb-1.5">
            <div className="relative w-7 h-8 flex-shrink-0">
              <svg className="w-7 h-8 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
              </svg>
              <span className="bg-[#2E7D68] text-white text-[5px] font-bold px-0.5 rounded-sm absolute bottom-0 right-0">PDF</span>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <h4 className="text-[10px] font-bold text-[#2E7D68] truncate leading-tight">Resume_SoftwareDev_Google.pdf</h4>
              <div className="flex items-center gap-0.5 text-[8px] text-gray-400 mt-0.5">
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Oct 16, 2025</span>
              </div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button className="flex-1 flex items-center justify-center gap-0.5 py-1 rounded border border-gray-300 text-gray-600 font-medium text-[8px] hover:bg-gray-50 transition-colors">
              <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View
            </button>
            <button className="flex-1 flex items-center justify-center gap-0.5 py-1 rounded bg-[#1f4e5f] text-white font-medium text-[8px] hover:bg-opacity-90 transition-colors">
              <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </button>
          </div>
        </div>

        {/* Resume Card 2 */}
        <div className="bg-white rounded-lg p-2 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-start gap-2 mb-1.5">
            <div className="relative w-7 h-8 flex-shrink-0">
              <svg className="w-7 h-8 text-gray-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
              </svg>
              <span className="bg-[#2E7D68] text-white text-[5px] font-bold px-0.5 rounded-sm absolute bottom-0 right-0">PDF</span>
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <h4 className="text-[10px] font-bold text-[#2E7D68] truncate leading-tight">CV_ProductManager_Amazon.pdf</h4>
              <div className="flex items-center gap-0.5 text-[8px] text-gray-400 mt-0.5">
                <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Oct 16, 2025</span>
              </div>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button className="flex-1 flex items-center justify-center gap-0.5 py-1 rounded border border-gray-300 text-gray-600 font-medium text-[8px] hover:bg-gray-50 transition-colors">
              <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View
            </button>
            <button className="flex-1 flex items-center justify-center gap-0.5 py-1 rounded bg-[#1f4e5f] text-white font-medium text-[8px] hover:bg-opacity-90 transition-colors">
              <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Applied Jobs Tracker UI Component
const AppliedJobsTracker = () => {
  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-50 to-white p-3 flex flex-col min-h-0">
      <div className="mb-2 flex-shrink-0">
        <h2 className="text-sm font-bold text-gray-900 mb-2">Applied Jobs</h2>
        <div className="flex border-b border-gray-200">
          <button className="pb-1 px-1 mr-4 text-xs font-semibold border-b-2 border-black text-gray-900">
            Date View
          </button>
          <button className="pb-1 px-1 mr-4 text-xs font-medium text-gray-500">
            Company View
          </button>
        </div>
      </div>

      <div className="mb-2 relative flex-shrink-0">
        <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
          <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          className="block w-full pl-8 pr-2 py-1.5 border border-gray-200 rounded-lg text-xs bg-white placeholder-gray-400 shadow-sm"
          placeholder="Search by company name..."
          type="text"
        />
      </div>

      <div className="space-y-2 flex-1">
        {/* Job Card 1 - Google */}
        <div className="bg-white border border-gray-200 rounded-lg p-1.5 shadow-sm transition-all duration-300 hover:scale-x-[1.30] hover:scale-y-[1.2] hover:shadow-xl hover:z-[100] hover:border-[#4fb3a9] group relative hover:bg-teal-50/50 origin-center">
          <div className="flex items-start gap-1.5 transition-transform duration-300 group-hover:scale-x-[0.9] group-hover:scale-y-[1.0] origin-left">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center border border-gray-100 shadow-sm overflow-hidden">
                <img
                  alt="Google"
                  className="w-3.5 h-3.5 object-contain"
                  src="https://www.google.com/favicon.ico"
                />
              </div>
            </div>
            <div className="flex-grow min-w-0">
              <div className="flex justify-between items-start">
                <h3 className="text-[10px] font-bold text-gray-900 leading-tight pr-1">
                  Program Manager
                </h3>
                <button className="flex-shrink-0 inline-flex items-center px-1 py-0.5 border border-gray-300 rounded text-[8px] font-medium text-gray-700 bg-white group-hover:bg-[#4fb3a9] group-hover:text-white group-hover:border-[#4fb3a9] transition-colors">
                  Job Post
                </button>
              </div>
              <p className="text-[8px] text-gray-500 hidden group-hover:block">
                Dec 17, 2025 <span className="text-green-600 font-medium">• Active</span>
              </p>
              <p className="text-[8px] text-gray-600 leading-tight line-clamp-1 group-hover:line-clamp-2">
                <span className="font-semibold">Job:</span> A problem isn't truly solved until it's solved for all. Googlers build products and opportunities for everyone.
              </p>
              <span className="text-[7px] text-[#4fb3a9] font-medium group-hover:hidden">More...</span>
            </div>
          </div>
        </div>

        {/* Job Card 2 - Microsoft */}
        <div className="bg-white border border-gray-200 rounded-lg p-1.5 shadow-sm transition-all duration-300 hover:scale-x-[1.25] hover:scale-y-[1.2] hover:shadow-xl hover:z-[100] hover:border-[#4fb3a9] group relative hover:bg-teal-50/50 origin-center">
          <div className="flex items-start gap-1.5 transition-transform duration-300 group-hover:scale-x-[0.9] group-hover:scale-y-[1.0] origin-left">
            <div className="flex-shrink-0">
              <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center border border-gray-100 shadow-sm overflow-hidden">
                <img
                  alt="Microsoft"
                  className="w-3.5 h-3.5 object-contain"
                  src="https://www.microsoft.com/favicon.ico"
                />
              </div>
            </div>
            <div className="flex-grow min-w-0">
              <div className="flex justify-between items-start">
                <h3 className="text-[10px] font-bold text-gray-900 leading-tight pr-1">
                  Software Engineer, Azure
                </h3>
                <button className="flex-shrink-0 inline-flex items-center px-1 py-0.5 border border-gray-300 rounded text-[8px] font-medium text-gray-700 bg-white group-hover:bg-[#4fb3a9] group-hover:text-white group-hover:border-[#4fb3a9] transition-colors">
                  Job Post
                </button>
              </div>
              <p className="text-[8px] text-gray-500 hidden group-hover:block">
                Dec 16, 2025 <span className="text-green-600 font-medium">• Active</span>
              </p>
              <p className="text-[8px] text-gray-600 leading-tight line-clamp-1 group-hover:line-clamp-2">
                <span className="font-semibold">Job:</span> The Knowledge and Information Partnerships team is looking for experienced engineers.
              </p>
              <span className="text-[7px] text-[#4fb3a9] font-medium group-hover:hidden">More...</span>
            </div>
          </div>
        </div>

       
      </div>
    </div>
  );
};

const Metric = ({ value, label, description, image, index, imageStyle, customComponent, heightPercent }: { 
  value: string; 
  label: string; 
  description?: string; 
  image?: string; 
  index: number; 
  imageStyle?: string;
  customComponent?: React.ReactNode;
  heightPercent?: number;
}) => {
  const { elementRef, isVisible } = useScrollAnimation({
    threshold: 0.3,
    triggerOnce: true,
    delay: index * 100
  });

  // Default height is 71.33% (214/300), can be customized per card
  const paddingBottom = heightPercent ? `${heightPercent}%` : '86.8%';

  return (
    <div
      ref={elementRef as React.RefObject<HTMLDivElement>}
      className={`flex flex-col items-start transition-all duration-700 w-full ${isVisible
        ? 'opacity-100 translate-y-0 scale-100'
        : 'opacity-0 translate-y-8 scale-95'
        }`}
    >
      <div className="w-full mb-4 sm:mb-5 md:mb-6 overflow-visible rounded-2xl sm:rounded-3xl bg-gray-100 relative shrink-0" style={{ paddingBottom }}>
        <div className="absolute inset-0 flex items-center justify-center">
          {customComponent ? (
            <div className="w-full h-full">
              {customComponent}
            </div>
          ) : image ? (
          <img
            src={image}
            alt={label}
            className={`w-full h-full object-cover object-top transform transition-transform duration-700 group-hover:scale-110 ${imageStyle || ''}`}
          />
          ) : null}
        </div>
      </div>

      {value && (
        <div className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
          {value}
        </div>
      )}

      <div className="flex flex-col items-start">
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3 leading-tight">{label}</h3>
        {description && (
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm">{description}</p>
        )}
      </div>
    </div>
  );
};

const KeyMetrics: React.FC = () => {
  const metrics = [
    {
      value: '',
      label: 'Access applied jobs',
      description: 'View every job applied on your behalf in real time. Search by company or application date, access the full job description even after it expires, and receive a clear end-of-day summary of all submissions.',
      customComponent: <AppliedJobsTracker />
    },
    {
      value: '',
      label: 'Access tailored resumes',
      description: 'All resumes crafted for your applications using the FirstStep Resume Engine are stored in one place—organized, searchable, and available anytime.',
      customComponent: <ResumeAccess />,
      heightPercent: 86.8
    },
    {
      value: '',
      label: 'Application submission proofs',
      description: 'Every application comes with verified submission proof, giving you complete transparency and confidence in what was applied and when.',
      customComponent: <SubmissionProofs />,
      heightPercent: 86.8
    },
    {
      value: '',
      label: 'Track company responses',
      description: 'We monitor recruiter and company responses and notify you as updates arrive, so you never miss follow-ups or interview requests.',
      customComponent: <CompanyResponses />
    },
    {
      value: '',
      label: 'Recruiter outreach support',
      description: 'We proactively email recruiters and hiring managers when strong job matches are found. If you identify a recruiter online, we help source verified work emails and relevant contact details. You also get access to 5,000+ FirstStep recruiters to accelerate outreach.',
      customComponent: <RecruiterOutreach />
    },
    {
      value: '',
      label: 'Delegate jobs you spot',
      description: 'Found a specific role you want? Send the link to us directly through your dashboard. Application Incharge will take over the process—customizing your resume and applying on your behalf so you stay focused on prep.',
      customComponent: <DelegateJobs />
    },
  ];

  const { elementRef: sectionRef } = useScrollAnimation({
    threshold: 0.2,
    triggerOnce: true
  });

  const { elementRef: asideRef, isVisible: asideVisible } = useScrollAnimation({
    threshold: 0.1,
    triggerOnce: true
  });

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="w-full pt-4 sm:pt-6 md:pt-8 lg:pt-10 xl:pt-12 pb-4 sm:pb-6 md:pb-8 lg:pb-10 xl:pb-12 bg-gradient-to-b from-white via-primary/5 to-white"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-6">
        <div className="w-full flex flex-col lg:flex-row gap-8 sm:gap-10 md:gap-12 lg:gap-20">
          {/* Sticky Sidebar */}
          <aside
            ref={asideRef as React.RefObject<HTMLElement>}
            className={`w-full lg:w-[28%] lg:sticky lg:top-[12vh] lg:self-start transition-all duration-1000 lg:pl-8 xl:pl-16 lg:pr-4 ${asideVisible
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-10'
              }`}
          >
            <div className="flex flex-col justify-center items-start min-h-full mb-8 lg:mb-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-primary-dark flex flex-col gap-1 sm:gap-2 md:gap-3 items-start text-left">
                <span>Stay in control</span>
                <span>of your job</span>
                <span>search</span>
              </h2>
              <button className="mt-6 sm:mt-8 md:mt-10 px-6 sm:px-7 md:px-8 py-3 sm:py-3.5 md:py-4 bg-primary-dark text-white rounded-lg sm:rounded-xl font-bold text-base sm:text-lg hover:bg-black transition-all duration-300 shadow-md hover:shadow-xl transform hover:-translate-y-0.5 active:scale-95">
                Sign in to Access.
              </button>
            </div>
          </aside>

          {/* Main Scrollable Content */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8 lg:gap-x-10 xl:gap-x-12 lg:gap-y-16 xl:gap-y-20 w-full">
            {metrics.map((metric, index) => (
              <Metric
                key={index}
                value={metric.value}
                label={metric.label}
                description={metric.description}
                image={(metric as { image?: string }).image}
                customComponent={metric.customComponent}
                heightPercent={metric.heightPercent}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default KeyMetrics;