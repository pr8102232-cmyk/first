import React from 'react';
import { FileText } from 'lucide-react';
import FirstStepUnifiedLayout from '../../firstStepCommon/firstStepUserDashboardLayout';

const ResumeAccess: React.FC = () => {
  return (
    <FirstStepUnifiedLayout
      title="Resume Access"
      subtitle="Select a date to view resumes uploaded on that day"
      icon={<FileText size={32} />}
      pageType="resumes"
      showCalendar={true}
      showContentSection={true}
      showSupportSection={true}
    />
  );
};

export default ResumeAccess;
