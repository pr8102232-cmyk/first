import React from 'react';
import { Briefcase } from 'lucide-react';
import FirstStepUnifiedLayout from '../../firstStepCommon/firstStepUserDashboardLayout';

const AppliedJobs: React.FC = () => {
  return (
    <FirstStepUnifiedLayout
      title="Applied Jobs"
      subtitle="Select a date to view jobs you applied to on that day"
      icon={<Briefcase size={32} />}
      pageType="jobs"
      showCalendar={true}
      showContentSection={true}
      showSupportSection={true}
    />
  );
};

export default AppliedJobs;
