import React from 'react';
import { X } from 'lucide-react';

interface FAQModalProps {
  open: boolean;
  onClose: () => void;
}

const FAQModal: React.FC<FAQModalProps> = ({ open, onClose }) => {
  const faqs = [
    {
      question: '1. What exactly does FirstStep do?',
      answer:
        "FirstStep is your dedicated career accelerator. We offer personalized services including tailored resumes for every job, job application support, LinkedIn branding, and mock interview prep. Our goal is to help job seekers—whether recent grads or experienced professionals—stand out and land more interviews, faster. We take the burden off your shoulders by handling job applications, communication tracking, and much more, all at a cost that's accessible.",
    },
    {
      question: '2. Who will be working on my job applications?',
      answer:
        "A real human—not a bot—is assigned to you. Your dedicated FirstStep employee will search for jobs that match your profile, customize your resume as needed, and apply to jobs on your behalf. This is a tailored experience with human judgment behind every submission. You're not just getting automation; you're getting a real person working for your success.",
    },
    {
      question: '3. When FirstStep customizes the resume for each role, can I get copies of those resumes?',
      answer:
        "Yes! At FirstStep, we maintain a record of all the resumes we create for your applications. Each one is saved with a timestamp and the target company name for easy tracking. If you receive a callback or interview request, we can promptly provide the exact version of the resume that was submitted for that particular role. Reach out to connect@firststepjob.com if you'd like to request a specific version.",
    },
    {
      question: '4. What industries does FirstStep apply to jobs in?',
      answer:
        "We work across all industries! Whether you're targeting roles in tech, finance, healthcare, marketing, operations, consulting, or other domains, our team is equipped to support your job search. We tailor each application to the specific role and industry you're pursuing.",
    },
    {
      question: '5. Will you be sharing my resume with third-party companies?',
      answer:
        'No, we value your privacy. We only use your resume to apply to job postings on trusted job boards and company websites. Your data will never be sold, shared, or distributed to anyone beyond the scope of your job applications.',
    },
    {
      question: "6. How do I track the jobs you've applied to?",
      answer:
        "For clients on our Premium Plan, we maintain a live job tracker sheet where you can see all the applications submitted on your behalf. The tracker includes the job title, company name, date of application, and source link—so you're always in the loop and can refer back for interview prep.",
    },
    {
      question: '7. Do I need to provide job postings or do you search for me?',
      answer:
        "No need to spend hours browsing job boards. Our team proactively searches for jobs that align with your profile and preferences. However, if you find a specific role you love, you're welcome to share it, and we'll apply on your behalf.",
    },
    {
      question: '8. How do the mock interviews work?',
      answer:
        "Our mock interviews are 45-minute sessions designed to simulate real job interviews. You'll provide a sample job description, and we'll tailor the mock session around that role. We're not here to test your technical knowledge—we focus on your communication, clarity, confidence, and how well you present your experience.",
    },
    {
      question: '9. Can I talk to someone if I have questions?',
      answer:
        'Yes, communication is a priority at FirstStep. You can reach us anytime through WhatsApp or email. Our support team and your dedicated contact are always ready to assist with updates, concerns, or just a quick check-in. You can always email connect@firststepjob.com.',
    },
    {
      question: '10. Is there a refund policy?',
      answer:
        "We invest real human effort from Day 1—every resume, application, and message is crafted with care and precision. Because of this, our services are generally non-refundable once they begin. That said, our goal is always your satisfaction. While most of our clients never request a refund due to the quality of our work, we do offer a flexible refund window within 7 days of joining, should you choose to discontinue. In such cases, a small administrative fee of approximately 20% of the initial payment will apply. We're committed to supporting you throughout your journey, and our team is always available to make adjustments if needed. For assistance, reach out to connect@firststepjob.com.",
    },
    {
      question: '11. Can I pause or extend my plan?',
      answer:
        "Life happens—we get it. We allow limited flexibility to pause your plan if you inform us in advance. Extensions are handled on a case-by-case basis and depend on your engagement level and remaining services. To discuss this, contact connect@firststepjob.com.",
    },
    {
      question: '12. What if I land a job before the plan ends?',
      answer:
        "Congratulations! If you get hired, you can let us know, and we'll pause your service or explore how you'd like to continue using your plan (such as preparing for future interviews or leveraging it for a different role).",
    },
    {
      question: '13. Do you offer location-specific job targeting?',
      answer:
        "Yes, we absolutely can target jobs in a specific location if you prefer. Whether you're looking to stay in your current city or relocate to a particular area, we tailor our job applications accordingly. Please note that applying location filters may reduce the total number of relevant opportunities available.",
    },
    {
      question: '14. When will the job applications be submitted?',
      answer:
        'For our Essentials and Elite plans, our goal is to apply to job postings within 24 hours of when they go live. However, there may be slight delays depending on the working hours and location of your assigned FirstStep team member. For Premium Plan members, we aim to apply as soon as the job is posted — often within minutes. These applications are prioritized and completed during Eastern Standard Time (EST) hours to maximize visibility and response rates.',
    },
    {
      question: '15. How do I make a payment to FirstStep Job Services?',
      answer:
        "Payments are processed through secure and trusted payment gateways to ensure your information remains protected. If you're ready to begin or have any questions about the payment process, please reach out to us directly at Sales@FirstStepjob.com or connect@firststepjob.com. Our team will guide you through the steps and provide you with the appropriate payment link or invoice.",
    },
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40" onClick={onClose} />
      {/* Modal */}
      <div
        className="relative w-[90vw] max-w-4xl max-h-[85vh] bg-white rounded-lg shadow-lg focus:outline-none flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex-shrink-0 border-b relative">
          <h2 className="text-2xl font-bold text-primary-dark">Frequently Asked Questions</h2>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 inline-flex h-8 w-8 appearance-none items-center justify-center rounded-full text-primary-dark hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-6 flex-grow overflow-y-auto">
          <div className="space-y-6 text-primary-dark/80 text-sm">
            {faqs.map((faq, index) => (
              <div key={index}>
                <h3 className="font-bold text-base text-primary-dark mb-2">{faq.question}</h3>
                <p className="leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQModal;
