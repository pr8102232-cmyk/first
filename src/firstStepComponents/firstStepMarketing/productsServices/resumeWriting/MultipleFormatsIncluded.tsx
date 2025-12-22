import React from 'react';
import { FileText } from 'lucide-react';

const MultipleFormatsIncluded: React.FC = () => {
  const formats = [
    'One-page resume',
    'Two-page resume',
    'PDF version',
    'Editable Word (DOCX) version',
    'Detailed CV (Curriculum Vitae)',
    'McKinsey-style one-page resume',
  ];

  return (
    <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-sm">
      {/* Icon */}
      <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center mb-6">
        <FileText size={24} className="text-[#357a7a]" />
      </div>

      {/* Title */}
      <h3 className="text-2xl font-bold text-slate-900 mb-4 font-['Geologica']">
        Multiple Formats Included — At No Extra Cost
      </h3>

      {/* Description */}
      <p className="text-base text-slate-600 mb-6 leading-relaxed">
        We provide all required resume formats as part of our resume writing service, so you're fully prepared for any application or recruiter request.
      </p>

      {/* Formats List */}
      <div className="mb-6">
        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">
          You will receive:
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {formats.map((format, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-6 h-6 rounded-full bg-[#357a7a] flex items-center justify-center">
                  <FileText size={14} className="text-white" />
                </div>
              </div>
              <span className="text-sm text-slate-700 leading-relaxed">
                {format}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Closing Statement */}
      <p className="text-base text-slate-600 leading-relaxed">
        All versions are application-ready, easy to update, and suitable for online submissions, ATS uploads, and recruiter sharing.
      </p>
    </div>
  );
};

export default MultipleFormatsIncluded;

