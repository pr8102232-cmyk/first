import React from 'react';
import { X } from 'lucide-react';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ open, onClose }) => {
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
          <h2 className="text-2xl font-bold text-primary-dark">Privacy Policy</h2>
          <p className="text-sm text-primary-dark/60 mt-1">Effective Date: July 1st 2025</p>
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
            <p>
              At FirstStepJob Services (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;), we value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website.
            </p>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">1. Information We Collect</h3>
              <p>We collect the following personal information through our website forms:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Full Name</li>
                <li>Email Address</li>
                <li>Phone Number</li>
              </ul>
              <p className="mt-2">We do not collect any financial, payment, or sensitive personal information directly through the website.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">2. How We Use Your Information</h3>
              <p>We may use the information we collect to:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Contact you in response to your inquiry or appointment request</li>
                <li>Provide our resume marketing and job application support services</li>
                <li>Send service-related updates or follow-up messages</li>
                <li>Improve our service offerings and website functionality</li>
              </ul>
              <p className="mt-2">We do not sell, rent, or trade your information with third parties.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">3. Sharing of Information</h3>
              <p>We may share your information only in the following limited circumstances:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>With trusted service providers who help us operate our website or business (e.g., email or scheduling tools)</li>
                <li>If required by law, legal process, or governmental request</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">4. Data Storage and Security</h3>
              <p>We take appropriate security measures to protect your information against unauthorized access, alteration, or disclosure. However, no online platform is 100% secure, and we cannot guarantee absolute security of your information.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">5. Cookies and Tracking</h3>
              <p>We may use cookies or similar technologies for website analytics or basic functionality. These do not collect personal information like your name or phone number. You can choose to disable cookies via your browser settings.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">6. Third-Party Links</h3>
              <p>Our website may contain links to other websites. We are not responsible for the privacy practices or content of third-party sites.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">7. Your Choices</h3>
              <p>You may:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Opt out of receiving emails by replying with &quot;Unsubscribe&quot;</li>
                <li>Request access to, or deletion of, your personal data by contacting us at the email below</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">8. Children&apos;s Privacy</h3>
              <p>Our services are not intended for children under the age of 13. We do not knowingly collect information from children.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">9. Updates to This Policy</h3>
              <p>We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">10. Contact Us</h3>
              <p>If you have any questions or concerns regarding this policy or how your information is handled, you can contact us at:</p>
              <p className="mt-2">📧 connect@firststepjob.com</p>
              <p>🌐 firststepjob.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyModal;

