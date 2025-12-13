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
              This Privacy Policy describes how FirstStepJob Services (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) collects, uses, stores, and protects your personal information when you use our website https://firststepjob.com, our services, payments, and integrated Google features. By using our website or services, you agree to the terms of this Privacy Policy.
            </p>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">1. Information We Collect</h3>
              <p className="mb-2"><strong>A. Information You Provide to Us</strong></p>
              <p>We may collect the following personal information:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Full Name</li>
                <li>Email Address</li>
                <li>Phone Number</li>
              </ul>
              <p className="mt-4 mb-2"><strong>B. Google User Data (If You Use Google Login or Google APIs)</strong></p>
              <p>Depending on permissions you grant during login, we may access:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Your Google email address</li>
                <li>Your Google profile basic information</li>
                <li>Google Drive files (only if you explicitly upload your resume from Drive)</li>
              </ul>
              <p className="mt-2">We do not access Gmail content, calendars, contacts, or any other Google data unless you explicitly grant permission.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">2. How We Use Your Information</h3>
              <p className="mb-2"><strong>A. General Website Data</strong></p>
              <p>We use your information:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>To contact you in response to inquiries</li>
                <li>To support resume building and job application services</li>
                <li>To send service-related updates, notifications, or onboarding details</li>
                <li>To improve our platform, security, and user experience</li>
              </ul>
              <p className="mt-4 mb-2"><strong>B. Google User Data</strong></p>
              <p>Google user data is used only for:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Authenticating your account using Google Login</li>
                <li>Allowing you to upload resumes directly from Google Drive (if permitted)</li>
                <li>Pre-filling your profile information to save time</li>
              </ul>
              <p className="mt-2">We do not use Google data for marketing, advertising, profiling, or resale.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">3. Sharing of Information</h3>
              <p>We may share your data only in the following cases:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>With trusted service providers (email tools, analytics providers, cloud hosting)</li>
                <li>With Google APIs strictly under Google&apos;s Limited Use Policy</li>
                <li>If required by law, court order, or government request</li>
              </ul>
              <p className="mt-2">We never sell, rent, or trade your personal data to third parties.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">4. Payments, Billing, Refunds, and Shipping Information </h3>
              <p>All payments made on FirstStepJob are processed securely through Razorpay, a third-party payment gateway.</p>
              <p className="mt-2">We do not store, process, or have access to your credit/debit card details, UPI information, or banking credentials. All sensitive payment information is handled directly by Razorpay.</p>
              <p className="mt-4 mb-2"><strong>Refunds &amp; Cancellations</strong></p>
              <p>Refunds or cancellations, if applicable, are governed by our internal policies. Approved refunds will be credited to the original payment method within 7–10 working days, subject to Razorpay&apos;s processing timelines.</p>
              <p className="mt-4 mb-2"><strong>Nature of Services (Shipping Clarification)</strong></p>
              <p>FirstStepJob provides digital services only. No physical goods are shipped or delivered. All services are provided electronically via email, dashboard access, or online communication.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">5. Data Storage and Security</h3>
              <p>Your data is stored securely using modern encryption and access-control practices. We use industry-level cloud providers such as:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>MongoDB Atlas</li>
                <li>AWS / Render hosting</li>
              </ul>
              <p className="mt-2">Google user data is stored only if required for service functionality and only with your explicit consent.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">6. Cookies and Tracking</h3>
              <p>We use cookies for basic analytics, authentication, and essential website functionality. You may disable cookies via your browser settings.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">7. Third-Party Links</h3>
              <p>Our website may contain links to third-party websites. We are not responsible for the content or privacy practices of external sites.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">8. Your Rights and Choices</h3>
              <p>You may:</p>
              <ul className="list-disc list-inside pl-4 mt-2">
                <li>Request access to or deletion of your account or uploaded files</li>
                <li>Request a copy or correction of your personal data</li>
                <li>Disconnect Google access at any time via your Google Account settings</li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">9. Children&apos;s Privacy</h3>
              <p>Our services are not intended for children under 13 years of age. We do not knowingly collect personal data from minors.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">10. Google API Services Disclosure</h3>
              <p>FirstStepJob&apos;s use of Google user data complies with the Google API Services User Data Policy, including the Limited Use requirements.</p>
              <p className="mt-2">We only access Google data to provide features explicitly requested by the user (such as Google Login or Google Drive file upload). We never use Google data for advertising or unauthorized purposes.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">11. Updates to This Policy</h3>
              <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date.</p>
            </div>

            <div>
              <h3 className="font-bold text-md text-primary-dark mb-2">12. Contact Us</h3>
              <p>For any questions regarding this Privacy Policy or our data practices, please contact us at:</p>
              <p className="mt-2">📧 connect@firststepjob.com</p>
              <p>🌐 https://firststepjob.com</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyModal;

