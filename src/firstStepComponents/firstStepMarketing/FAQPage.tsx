import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, ChevronDown, ChevronRight, Sparkles } from 'lucide-react';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
  tags: string[];
}

const FAQPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedFAQ, setExpandedFAQ] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    'All',
    'About FirstStep',
    'Getting Started',
    'Plans, Pricing & Refund',
    'Resume & Applications Support',
    'Dashboard & Tracking',
    'Payments & Billing',
    'Learning Center & Interview Prep',
    'Account Management',
    'Privacy & Data Security',
    'Technical & Support Help',
  ];

  const faqs: FAQ[] = [
    // About FirstStep
    {
      id: 1,
      question: 'What is FirstStep?',
      answer: 'FirstStep is a career support platform that helps individuals streamline their job search through structured job application support, resume optimization, interview preparation, and career guidance.',
      category: 'About FirstStep',
      tags: ['About', 'Platform', 'Basics'],
    },
    {
      id: 2,
      question: 'Who is FirstStep designed for?',
      answer: 'FirstStep is designed for students, recent graduates, international candidates, and working professionals who want to offload the time-consuming job application process. By handling job search and applications, FirstStep gives candidates their time back—so they can focus on interview preparation, skill building, and learning through our preparation and learning resources.',
      category: 'About FirstStep',
      tags: ['Target Audience', 'Users', 'Design'],
    },
    {
      id: 3,
      question: 'Is FirstStep a recruitment or staffing agency/ consultancy?',
      answer: 'No. FirstStep is not a recruitment or staffing agency or consultancy. We do not hire, place, or recruit candidates on behalf of employers. Our services are focused solely on supporting candidates with job applications, skill building, and interview preparation.',
      category: 'About FirstStep',
      tags: ['Agency', 'Services', 'Clarification'],
    },
    {
      id: 4,
      question: 'What kind of services does FirstStep offer?',
      answer: 'FirstStep offers resume optimization, job application assistance, application tracking, interview preparation resources, and career guidance delivered through a structured dashboard.',
      category: 'About FirstStep',
      tags: ['Services', 'Features', 'Offerings'],
    },
    {
      id: 5,
      question: 'How is FirstStep different from other job-application services?',
      answer: 'FirstStep focuses on process, transparency, discipline, accountability, and consistency. Clients receive a dedicated dashboard to track applications, structured workflows to ensure quality, and personalized support based on their plan—with full visibility into every step of their job search. We also offer highly competitive pricing, delivering strong value and return on investment compared to traditional job search services.',
      category: 'About FirstStep',
      tags: ['Differentiation', 'Value', 'Comparison'],
    },
    {
      id: 6,
      question: 'Do you apply for jobs on behalf of candidates?',
      answer: 'Yes. Based on the selected plan, real FirstStep team members apply for jobs on your behalf on a daily basis using candidate-approved information and resumes. We do not use bots or automated AI tools to submit applications. All applications follow predefined criteria and human review to ensure accuracy and relevance.',
      category: 'About FirstStep',
      tags: ['Applications', 'Process', 'Human Support'],
    },
    {
      id: 7,
      question: 'Which countries does FirstStep currently support?',
      answer: 'FirstStep primarily supports job searches in the United States, Canada and Australia. Support for the United Kingdom, Ireland, and India is coming soon, depending on the role and candidate profile.',
      category: 'About FirstStep',
      tags: ['Countries', 'Locations', 'Support'],
    },
    {
      id: 8,
      question: 'Who typically uses FirstStep services?',
      answer: 'FirstStep is commonly used by: International students (OPT/CPT), Recent graduates, Early-career and mid-career professionals, Individuals actively applying to multiple roles consistently.',
      category: 'About FirstStep',
      tags: ['Users', 'Demographics', 'Common'],
    },
    {
      id: 9,
      question: 'Does FirstStep guarantee job placement?',
      answer: 'FirstStep works with discipline, consistency, and accountability to support your job search and improve interview opportunities through structured applications and preparation. While we actively optimize the process and aim to help clients receive a strong number of interview calls, FirstStep does not guarantee job placement. Final results depend solely on the candidate\'s performance during interviews and selection processes.',
      category: 'About FirstStep',
      tags: ['Guarantee', 'Placement', 'Expectations'],
    },
    {
      id: 10,
      question: 'Is FirstStep suitable for OPT, CPT, or international job seekers?',
      answer: 'Yes. FirstStep is widely used by OPT, CPT, and international job seekers, especially those navigating high-volume job applications and structured job search timelines.',
      category: 'About FirstStep',
      tags: ['OPT', 'CPT', 'International'],
    },
    {
      id: 11,
      question: 'How long has FirstStep been operating?',
      answer: 'FirstStep has been actively supporting job seekers since 2023 and continues to expand its services, tools, and platform capabilities. Since launch, we have helped hundreds of candidates strengthen their job search process and secure interview opportunities across multiple roles and industries.',
      category: 'About FirstStep',
      tags: ['History', 'Experience', 'Background'],
    },
    {
      id: 12,
      question: 'Can working professionals use FirstStep along with their current job?',
      answer: 'Yes. Many working professionals use FirstStep to discreetly and efficiently manage their job search alongside their current role. By offloading the job application process, working professionals typically save 4-5 hours each day, allowing them to focus on interview preparation, upskilling, and career planning.',
      category: 'About FirstStep',
      tags: ['Working Professionals', 'Time Saving', 'Efficiency'],
    },
    {
      id: 13,
      question: 'What industries or roles does FirstStep support?',
      answer: 'FirstStep supports a wide range of roles including technology, data, analytics, engineering, business, operations, finance, and other professional domains.',
      category: 'About FirstStep',
      tags: ['Industries', 'Roles', 'Support'],
    },
    // Getting Started
    {
      id: 14,
      question: 'How do I get started with FirstStep?',
      answer: 'Simply sign up for the FirstStep Dashboard to explore all features and choose a plan that fits your needs. Once payment is complete, you\'ll unlock exclusive dashboard perks, and a FirstStep representative will reach out to discuss your job search strategy and guide you through the next steps.',
      category: 'Getting Started',
      tags: ['Getting Started', 'Sign Up', 'Onboarding'],
    },
    {
      id: 15,
      question: 'What happens after I sign up?',
      answer: 'After you sign up and complete payment, you\'ll gain access to the FirstStep Dashboard and its features based on your selected plan. A FirstStep representative will then reach out to discuss your desired start date, understand your job search goals, and walk you through the onboarding process and next steps. Once onboarding is complete, your job search workflow begins as per your plan.',
      category: 'Getting Started',
      tags: ['Sign Up', 'Process', 'Next Steps'],
    },
    {
      id: 16,
      question: 'How long does onboarding take and when do job applications start?',
      answer: 'Onboarding typically takes 1–2 business days, depending on how quickly required information is submitted. For custom resume plans, the FirstStep resume team may take a few additional days to create your base resume. Once the resume is finalized and approved by you, your plan will officially start on the next available Monday or Wednesday. Job applications begin from that start date, and your 100-day journey starts from the plan start date—not from the payment date.',
      category: 'Getting Started',
      tags: ['Onboarding', 'Timeline', 'Start Date'],
    },
    {
      id: 17,
      question: 'Do I need to provide job preferences, and can I update them later?',
      answer: 'Yes. All necessary information—including job titles, locations, technologies, industries, and companies to target or avoid—is collected through an intake form, which is assigned after payment is completed and you gain access to the FirstStep Dashboard. You can update your preferences during the plan period through the dashboard or support channels, and we\'ll adjust your job search strategy accordingly.',
      category: 'Getting Started',
      tags: ['Preferences', 'Intake', 'Updates'],
    },
    {
      id: 18,
      question: 'What if I face issues during onboarding?',
      answer: 'If you face any issues during onboarding, you can reach out to our support team through the FirstStep Dashboard or email us at connect@firststepjob.com, and we\'ll assist you promptly.',
      category: 'Getting Started',
      tags: ['Support', 'Issues', 'Help'],
    },
    // Plans, Pricing & Refund
    {
      id: 19,
      question: 'What plans does FirstStep offer?',
      answer: 'FirstStep offers multiple plans designed to meet different job search needs. Plans are broadly categorized into Non-Custom Resume plans and Custom Resume plans, with varying levels of application volume, resume support, and preparation resources.',
      category: 'Plans, Pricing & Refund',
      tags: ['Plans', 'Options', 'Categories'],
    },
    {
      id: 20,
      question: 'What is the difference between Custom Resume and Non-Custom Resume plans?',
      answer: 'Non-Custom Resume plans use your existing resume to submit applications. Custom Resume plans include resume creation or optimization tailored to your target roles before applications begin.',
      category: 'Plans, Pricing & Refund',
      tags: ['Resume', 'Plans', 'Difference'],
    },
    {
      id: 21,
      question: 'Is FirstStep a subscription or a one-time payment?',
      answer: 'FirstStep plans are offered as fixed-duration service plans. You pay upfront for the selected plan, and services are delivered over the defined plan period.',
      category: 'Plans, Pricing & Refund',
      tags: ['Payment', 'Subscription', 'One-time'],
    },
    {
      id: 22,
      question: 'What does the plan duration mean?',
      answer: 'Plan duration refers to the active service period (for example, a 100-day journey) starting from the official plan start date (Monday or Wednesday), not the payment date. The 100 days are calendar days. However, FirstStep operations and job application activities are conducted on business days only (Monday to Friday). We do not work on Saturdays and Sundays.',
      category: 'Plans, Pricing & Refund',
      tags: ['Duration', 'Timeline', 'Business Days'],
    },
    {
      id: 23,
      question: 'Are there any hidden fees?',
      answer: 'No. There are no hidden fees. All inclusions, deliverables, and timelines are clearly outlined before you purchase a plan.',
      category: 'Plans, Pricing & Refund',
      tags: ['Fees', 'Pricing', 'Transparency'],
    },
    {
      id: 24,
      question: 'Can I upgrade or change my plan after purchase?',
      answer: 'Yes. Plan upgrades may be available during your active plan period, subject to eligibility and pricing differences. Downgrades are generally not supported once services have started.',
      category: 'Plans, Pricing & Refund',
      tags: ['Upgrade', 'Change', 'Modify'],
    },
    {
      id: 25,
      question: 'Do plans include job application support?',
      answer: 'Yes. All plans include job application support, with daily application volume and features varying based on the selected plan.',
      category: 'Plans, Pricing & Refund',
      tags: ['Applications', 'Support', 'Included'],
    },
    {
      id: 26,
      question: 'Are resume services included in every plan?',
      answer: 'Resume services vary by plan. Custom Resume plans include resume creation or optimization, while Non-Custom Resume plans use your existing resume.',
      category: 'Plans, Pricing & Refund',
      tags: ['Resume', 'Services', 'Included'],
    },
    {
      id: 27,
      question: 'Does pricing vary by country or role?',
      answer: 'Pricing may vary based on the plan, role complexity, and service scope. Final pricing is always shown clearly before checkout. Please checkout our pricing page for accurate pricing.',
      category: 'Plans, Pricing & Refund',
      tags: ['Pricing', 'Variation', 'Country'],
    },
    {
      id: 28,
      question: 'Do you offer refunds?',
      answer: 'Yes. FirstStep offers a 7-day refund window from the official plan start date (not the payment date). Refunds are subject to a service charge, which may be approximately 20% of the initial payment or a fixed amount ranging between $20 and $99, depending on the plan and services already initiated. Due to the nature of customized and manual services, refund eligibility and final amounts are evaluated on a case-by-case basis once services have started.',
      category: 'Plans, Pricing & Refund',
      tags: ['Refund', 'Policy', 'Cancellation'],
    },
    {
      id: 29,
      question: 'Do you provide invoices for payments?',
      answer: 'Yes. All payments are invoiced, and clients can access invoices through the dashboard or via email.',
      category: 'Plans, Pricing & Refund',
      tags: ['Invoice', 'Payment', 'Documentation'],
    },
    {
      id: 30,
      question: 'Are discounts or promotions available?',
      answer: 'Yes. FirstStep offers a Grad Offer for eligible students and recent graduates. This offer is available to: Active students, or Recent graduates who completed their studies within the last 12 months, and Individuals who have not previously worked in the United States in a full-time role. Eligibility verification is required, including a valid college/university ID and email ID verification. Additional terms may apply, and eligibility is reviewed on a case-by-case basis. Please reach out to sales@firststepjob.com for more details.',
      category: 'Plans, Pricing & Refund',
      tags: ['Discounts', 'Promotions', 'Grad Offer'],
    },
    {
      id: 31,
      question: 'What payment methods are accepted?',
      answer: 'FirstStep supports multiple payment methods, including domestic and international payment options, depending on your location. Payments are processed through secure, compliant payment gateways to ensure data protection and transaction safety.',
      category: 'Plans, Pricing & Refund',
      tags: ['Payment Methods', 'Options', 'Security'],
    },
    // Resume & Applications Support
    {
      id: 32,
      question: 'How does FirstStep support resumes and job applications?',
      answer: 'FirstStep supports candidates by reviewing resumes, optimizing or creating custom resumes (based on the selected plan), and managing daily job applications. Our team follows a structured process to ensure applications align with your target roles and preferences.',
      category: 'Resume & Applications Support',
      tags: ['Resume', 'Applications', 'Support'],
    },
    {
      id: 33,
      question: 'Do you create or customize resumes for each role?',
      answer: 'Yes, for Custom Resume plans, FirstStep creates a base resume tailored to your target roles. This resume may be further adjusted for different job types or requirements when needed. For Non-Custom Resume plans, we use your existing resume to submit applications.',
      category: 'Resume & Applications Support',
      tags: ['Resume', 'Customization', 'Roles'],
    },
    {
      id: 34,
      question: 'Who applies to jobs on my behalf—humans or automated tools?',
      answer: 'All job applications are submitted by real FirstStep team members. We do not use bots or automated AI tools to apply for jobs. Every application follows human review to ensure accuracy and relevance.',
      category: 'Resume & Applications Support',
      tags: ['Human', 'Automation', 'Applications'],
    },
    {
      id: 35,
      question: 'How do you ensure applications are relevant and not random?',
      answer: 'Applications are submitted based on your intake form, job preferences, experience level, and predefined criteria. Our team avoids random or irrelevant applications and focuses on roles that align with your profile and goals.',
      category: 'Resume & Applications Support',
      tags: ['Relevance', 'Quality', 'Criteria'],
    },
    {
      id: 36,
      question: 'Will I be able to track all resumes used and jobs applied for?',
      answer: 'Yes. You\'ll have access to the FirstStep Dashboard, where you can track job applications and view application-related details throughout your plan period.',
      category: 'Resume & Applications Support',
      tags: ['Tracking', 'Dashboard', 'Resumes'],
    },
    // Dashboard & Tracking
    {
      id: 37,
      question: 'What is the FirstStep Dashboard?',
      answer: 'The FirstStep Dashboard is a centralized platform where clients can access their plan features, onboarding forms, and track their job search activity. It serves as a single place to monitor progress and stay informed throughout the journey.',
      category: 'Dashboard & Tracking',
      tags: ['Dashboard', 'Platform', 'Overview'],
    },
    {
      id: 38,
      question: 'What can I track using the FirstStep Dashboard?',
      answer: 'You can track job applications submitted on your behalf, application dates, statuses (where available), plan progress, and access plan-specific resources and updates provided by the FirstStep team.',
      category: 'Dashboard & Tracking',
      tags: ['Tracking', 'Features', 'Applications'],
    },
    {
      id: 39,
      question: 'How often is the dashboard updated?',
      answer: 'The FirstStep Dashboard refreshes every 30 seconds. Job applications are reflected on a near real-time basis as they are submitted. Resume versions and detailed submission records are typically updated by end of day (EOD) on business days (Monday to Friday). Updates may not occur on weekends or public holidays.',
      category: 'Dashboard & Tracking',
      tags: ['Updates', 'Frequency', 'Real-time'],
    },
    {
      id: 40,
      question: 'Will I be able to see every job applied on my behalf?',
      answer: 'Yes. You\'ll have visibility into the jobs applied on your behalf through the dashboard, ensuring transparency and accountability throughout your plan period.',
      category: 'Dashboard & Tracking',
      tags: ['Visibility', 'Transparency', 'Applications'],
    },
    {
      id: 41,
      question: 'Is the FirstStep Dashboard accessible on mobile devices?',
      answer: 'Yes. The FirstStep Dashboard is mobile-friendly and can be accessed from both desktop and mobile browsers for convenience.',
      category: 'Dashboard & Tracking',
      tags: ['Mobile', 'Accessibility', 'Devices'],
    },
    {
      id: 42,
      question: 'Will job descriptions be available even if the job posting link expires?',
      answer: 'Yes. FirstStep stores the job descriptions for all roles applied on your behalf. Even if a job posting URL expires or is taken down by the employer, the job description remains accessible in your dashboard for reference and record-keeping.',
      category: 'Dashboard & Tracking',
      tags: ['Job Descriptions', 'Storage', 'Access'],
    },
    // Payments & Billing
    {
      id: 43,
      question: 'What payment methods does FirstStep accept?',
      answer: 'FirstStep supports multiple secure payment methods, including domestic and international payment options. Available methods may vary based on your location and will be clearly displayed during checkout.',
      category: 'Payments & Billing',
      tags: ['Payment Methods', 'Options', 'Checkout'],
    },
    {
      id: 44,
      question: 'Is my payment secure and will I receive an invoice?',
      answer: 'Yes. All payments are processed through secure, compliant payment gateways to ensure transaction safety and data protection. An official invoice is provided for every payment, which can be accessed through the dashboard or shared via email.',
      category: 'Payments & Billing',
      tags: ['Security', 'Invoice', 'Payment'],
    },
    {
      id: 45,
      question: 'What is FirstStep\'s refund and cancellation policy?',
      answer: 'FirstStep offers a 7-day refund window from the official plan start date (not the payment date). Refunds are subject to a service charge, which may be approximately 20% of the initial payment or a fixed amount between $20 and $99, depending on the plan and services already initiated. Due to the customized and manual nature of the services, refund eligibility and final amounts are evaluated on a case-by-case basis once the plan has started.',
      category: 'Payments & Billing',
      tags: ['Refund', 'Cancellation', 'Policy'],
    },
    // Learning Center & Interview Prep
    {
      id: 46,
      question: 'What is included in the FirstStep Learning Center?',
      answer: 'The FirstStep Learning Center provides curated resources to support skill building and interview readiness. This includes role-specific learning materials, interview preparation content, and guidance designed to help candidates strengthen their profiles while applications are ongoing.',
      category: 'Learning Center & Interview Prep',
      tags: ['Learning Center', 'Resources', 'Skills'],
    },
    {
      id: 47,
      question: 'How does FirstStep help with interview preparation?',
      answer: 'FirstStep supports interview preparation through structured guidance, commonly asked interview questions, preparation frameworks, and best practices tailored to your target roles. The goal is to help candidates feel confident and well-prepared for interviews.',
      category: 'Learning Center & Interview Prep',
      tags: ['Interview Prep', 'Guidance', 'Preparation'],
    },
    {
      id: 48,
      question: 'Are mock interviews included in all plans?',
      answer: 'Mock interviews or advanced interview preparation features may vary by plan. Availability and scope are clearly outlined in each plan\'s inclusions, and a FirstStep representative can guide you on what\'s included in your selected plan.',
      category: 'Learning Center & Interview Prep',
      tags: ['Mock Interviews', 'Plans', 'Features'],
    },
    {
      id: 49,
      question: 'Can I access learning and interview prep resources while applications are ongoing?',
      answer: 'Yes. Learning Center and interview preparation resources can be accessed in parallel while job applications are being submitted, allowing you to continuously prepare as interview opportunities arise.',
      category: 'Learning Center & Interview Prep',
      tags: ['Access', 'Parallel', 'Resources'],
    },
    {
      id: 50,
      question: 'Are learning materials tailored to my role and experience?',
      answer: 'Yes. Learning and interview preparation resources are aligned with your target roles, experience level, and job search goals to ensure relevance and practical value.',
      category: 'Learning Center & Interview Prep',
      tags: ['Tailored', 'Role-specific', 'Personalized'],
    },
    // Account Management
    {
      id: 51,
      question: 'How do I access my FirstStep account?',
      answer: 'You can access your FirstStep account by signing in to the FirstStep Dashboard using the Google, GitHub, LinkedIn, Microsoft sign-in option provided during registration.',
      category: 'Account Management',
      tags: ['Access', 'Login', 'Account'],
    },
    {
      id: 52,
      question: 'Who can I contact if I need help managing my account?',
      answer: 'You can contact the FirstStep support team directly through the dashboard, create a support ticket, or email us at connect@firststepjob.com. Our team will assist you promptly with any account-related questions or issues.',
      category: 'Account Management',
      tags: ['Support', 'Contact', 'Help'],
    },
    {
      id: 53,
      question: 'What happens to my account after my plan ends?',
      answer: 'After your plan ends, your dashboard access remains available for reference, allowing you to review application history and stored information. Active job application services stop unless you renew or upgrade your plan.',
      category: 'Account Management',
      tags: ['Plan End', 'Access', 'History'],
    },
    {
      id: 54,
      question: 'Can I pause, extend, or reactivate my FirstStep plan?',
      answer: 'Plan pauses or extensions may be supported on a case-by-case basis, depending on the plan and service stage. You can reach out to the support team to discuss available options.',
      category: 'Account Management',
      tags: ['Pause', 'Extend', 'Reactivate'],
    },
    {
      id: 55,
      question: 'Can I pause or extend my plan?',
      answer: 'Yes. We understand that plans can change. FirstStep offers limited flexibility to pause your plan if you inform us in advance. Extensions are handled on a case-by-case basis and depend on factors such as your engagement level and remaining services. To discuss available options, please contact us at connect@firststepjob.com.',
      category: 'Account Management',
      tags: ['Pause', 'Extend', 'Flexibility'],
    },
    // Privacy & Data Security
    {
      id: 56,
      question: 'How does FirstStep collect and use my personal data?',
      answer: 'FirstStep collects personal information that you voluntarily provide during sign-up, onboarding, and through the dashboard, such as your resume, job preferences, and contact details. This data is used solely to deliver our services, manage your account, and improve your job search experience.',
      category: 'Privacy & Data Security',
      tags: ['Data Collection', 'Privacy', 'Personal Information'],
    },
    {
      id: 57,
      question: 'Is my resume and personal information stored securely?',
      answer: 'Yes. FirstStep uses secure systems and access controls to store resumes and personal information. Access to your data is limited to authorized team members who require it to deliver services.',
      category: 'Privacy & Data Security',
      tags: ['Security', 'Storage', 'Access Control'],
    },
    {
      id: 58,
      question: 'Does FirstStep share my data with third parties?',
      answer: 'No. FirstStep does not sell or share your personal data with third parties for marketing or unrelated purposes. Your information is used only for job applications submitted on your behalf and for operating the FirstStep platform.',
      category: 'Privacy & Data Security',
      tags: ['Third Parties', 'Data Sharing', 'Privacy'],
    },
    {
      id: 59,
      question: 'How long does FirstStep retain my data?',
      answer: 'FirstStep retains your data only for as long as necessary (typically 180 days) to provide services, maintain records, and comply with legal or operational requirements. You may request data deletion once your plan is completed, subject to applicable retention obligations.',
      category: 'Privacy & Data Security',
      tags: ['Data Retention', 'Deletion', 'Privacy'],
    },
    {
      id: 60,
      question: 'Can I request access, correction, or deletion of my data?',
      answer: 'Yes. You may request access to your data, corrections, or deletion by contacting our support team. Requests can be submitted through the dashboard or by emailing connect@firststepjob.com, and we will process them in accordance with applicable laws.',
      category: 'Privacy & Data Security',
      tags: ['Data Access', 'Correction', 'Deletion'],
    },
    // Technical & Support Help
    {
      id: 61,
      question: 'What should I do if I face technical issues with the dashboard?',
      answer: 'If you experience any technical issues with the FirstStep Dashboard, you can report the issue directly through the dashboard by creating a support ticket or by emailing connect@firststepjob.com. Our team will review and assist you promptly.',
      category: 'Technical & Support Help',
      tags: ['Technical Issues', 'Support', 'Dashboard'],
    },
    {
      id: 62,
      question: 'How do I contact FirstStep support?',
      answer: 'You can contact FirstStep support through multiple channels: Create a support ticket via the dashboard, Email us at connect@firststepjob.com, Reach out through available communication channels shared during onboarding. Our support team is available during business hours (Monday to Friday).',
      category: 'Technical & Support Help',
      tags: ['Contact', 'Support', 'Channels'],
    },
    {
      id: 63,
      question: 'What is the response time for support requests?',
      answer: 'Support requests are typically acknowledged within one business day. Resolution time may vary depending on the nature and complexity of the issue, but we aim to address all concerns as efficiently as possible.',
      category: 'Technical & Support Help',
      tags: ['Response Time', 'Support', 'Timeline'],
    },
    {
      id: 64,
      question: 'What if the dashboard is not updating correctly?',
      answer: 'The dashboard refreshes automatically every 30 seconds. If you notice missing or delayed updates, please allow until the end of day (EOD) for resume or submission-related details. If the issue persists, raise a support ticket or contact the support team.',
      category: 'Technical & Support Help',
      tags: ['Dashboard', 'Updates', 'Issues'],
    },
    {
      id: 65,
      question: 'Can I get help with onboarding or understanding dashboard features?',
      answer: 'Yes. FirstStep provides guidance during onboarding and ongoing support to help you understand dashboard features, workflows, and plan usage. You can request assistance at any time through the dashboard or by contacting support.',
      category: 'Technical & Support Help',
      tags: ['Onboarding', 'Help', 'Dashboard Features'],
    },
  ];

  const filteredFAQs = faqs.filter((faq) => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const toggleFAQ = (id: number) => {
    setExpandedFAQ((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <div className="bg-[#f5f9fa]">
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#023345] via-[#034a63] to-[#023345]" />
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="faq-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#faq-grid)" />
            </svg>
          </div>
          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>

        {/* Back Button */}
        <div className="relative z-10 pt-6 px-4 sm:px-8 md:px-16 lg:px-24">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors font-medium"
          >
            <ArrowLeft size={20} />
            <span className="font-['Geologica'] text-sm">Back to Home</span>
          </button>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 px-4 sm:px-8 md:px-16 lg:px-24 py-6 sm:py-8 md:py-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 mb-8">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full mb-4">
                  <Sparkles size={14} className="text-yellow-300" />
                  <span className="text-white/90 text-xs font-['Geologica'] font-medium">Frequently Asked Questions</span>
                </div>
                <h1 className="font-['Geologica'] text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                  FirstStep FAQ Page
                </h1>
              </div>
              <div className="w-full lg:w-auto lg:min-w-[500px] lg:max-w-2xl">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white z-10" strokeWidth={2} />
                  <input
                    type="text"
                    placeholder="Search by questions and tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 text-sm sm:text-base"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Categories */}
          <div className="lg:w-1/4 flex-shrink-0">
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Categories:</h2>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      setSelectedCategory(category);
                      setExpandedFAQ(new Set());
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg font-medium text-sm transition-all font-['Geologica'] ${
                      selectedCategory === category
                        ? 'bg-[#023345] text-white shadow-md'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - FAQ Content */}
          <div className="lg:w-3/4 flex-1">
            <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
              <div className="space-y-0">
                {filteredFAQs.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-slate-500 text-lg">No FAQs found matching your search.</p>
                  </div>
                ) : (
                  filteredFAQs.map((faq, index) => {
                    const isExpanded = expandedFAQ.has(faq.id);
                    return (
                      <div
                        key={faq.id}
                        className={`border-b border-slate-200 last:border-b-0 ${
                          index === 0 ? 'pt-0' : 'pt-0'
                        } ${index === filteredFAQs.length - 1 ? 'pb-0' : 'pb-0'}`}
                      >
                        <button
                          onClick={() => toggleFAQ(faq.id)}
                          className="w-full flex items-start gap-4 py-5 text-left hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                        >
                          <div className="flex-shrink-0 mt-1">
                            {isExpanded ? (
                              <ChevronDown className="w-5 h-5 text-[#023345]" />
                            ) : (
                              <ChevronRight className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-base font-semibold text-slate-900 mb-2 pr-4">
                              {faq.question}
                            </h3>
                            {isExpanded && (
                              <div className="mt-3">
                                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                                  {faq.answer}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {faq.tags.map((tag, tagIndex) => (
                                    <span
                                      key={tagIndex}
                                      className="px-3 py-1 bg-[#023345] text-white text-xs font-medium rounded-full"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                            {!isExpanded && (
                              <div className="flex flex-wrap gap-2 mt-2">
                                {faq.tags.map((tag, tagIndex) => (
                                  <span
                                    key={tagIndex}
                                    className="px-3 py-1 bg-[#357a7a] text-white text-xs font-medium rounded-full"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
