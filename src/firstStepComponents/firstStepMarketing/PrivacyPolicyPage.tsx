import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const PrivacyPolicyPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">

        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-primary-dark hover:text-primary transition-colors mb-4"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back</span>
          </button>
        </div>

        {/* Policy Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-primary-dark mb-2">Privacy Policy</h1>
            <p className="text-sm text-primary-dark/60">Effective Date: July 1, 2025</p>
          </div>

          <div className="space-y-6 text-primary-dark/80 text-sm leading-relaxed">

            <p>
              This Privacy Policy describes how <strong>FirstStepJob Services</strong> (“we”, “our”, or “us”) collects, uses, stores, and protects your personal information when you use our website https://firststepjob.com, our services, payments, and integrated Google features. By using our website or services, you agree to the terms of this Privacy Policy.
            </p>

            {/* 1. Information We Collect */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">1. Information We Collect</h3>

              <p><strong>A. Information You Provide to Us</strong></p>
              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>Full Name</li>
                <li>Email Address</li>
                <li>Phone Number</li>
              </ul>

              <p className="mt-4"><strong>B. Google User Data (If You Use Google Login or Google APIs)</strong></p>
              <p>Depending on permissions you grant during login, we may access:</p>

              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>Your Google email address</li>
                <li>Your Google profile basic information</li>
                <li>Google Drive files (only if you explicitly upload your resume from Drive)</li>
              </ul>

              <p className="mt-2">We do <strong>not</strong> access your Gmail content, calendars, contacts, or any other Google data unless you explicitly grant permission.</p>
            </section>

            {/* 2. How We Use Your Information */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">2. How We Use Your Information</h3>

              <p><strong>A. General Website Data</strong></p>
              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>To contact you in response to inquiries</li>
                <li>To support resume building and job application services</li>
                <li>To send updates, notifications, or onboarding details</li>
                <li>To improve our platform and user experience</li>
              </ul>

              <p className="mt-4"><strong>B. Google User Data</strong></p>
              <p>Google user data is used only for:</p>

              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>Authenticating your account using Google Login</li>
                <li>Allowing you to upload resumes directly from Google Drive (if permitted)</li>
                <li>Pre-filling your profile information to save time</li>
              </ul>

              <p className="mt-2">
                We do not use Google data for marketing, advertising, profiling, or resale.
              </p>
            </section>

            {/* 3. Sharing of Information */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">3. Sharing of Information</h3>
              <p>We may share your data only in the following cases:</p>

              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>With trusted service providers (email tools, analytics providers, cloud hosting)</li>
                <li>With Google APIs strictly under Google's Limited Use Policy</li>
                <li>If required by law, court order, or government request</li>
              </ul>

              <p className="mt-2">We never sell, rent, or trade your personal data to third parties.</p>
            </section>

            {/* 4. Payments, Billing, Refunds, and Shipping */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">4. Payments, Billing, Refunds, and Shipping Information ✅</h3>
              <p>All payments made on FirstStepJob are processed securely through Razorpay, a third-party payment gateway.</p>
              <p className="mt-2">We do not store, process, or have access to your credit/debit card details, UPI information, or banking credentials. All sensitive payment information is handled directly by Razorpay.</p>
              
              <p className="mt-4"><strong>Refunds &amp; Cancellations</strong></p>
              <p>Refunds or cancellations, if applicable, are governed by our internal policies. Approved refunds will be credited to the original payment method within 7–10 working days, subject to Razorpay's processing timelines.</p>
              
              <p className="mt-4"><strong>Nature of Services (Shipping Clarification)</strong></p>
              <p>FirstStepJob provides digital services only. No physical goods are shipped or delivered. All services are provided electronically via email, dashboard access, or online communication.</p>
            </section>

            {/* 5. Data Storage and Security */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">5. Data Storage and Security</h3>

              <p>Your data is stored securely using modern encryption and access-control practices. We use industry-level cloud providers such as:</p>
              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>MongoDB Atlas</li>
                <li>AWS / Render hosting</li>
              </ul>

              <p className="mt-2">Google user data is stored only if required for service functionality and only with your explicit consent.</p>
            </section>

            {/* 6. Cookies */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">6. Cookies and Tracking</h3>
              <p>We use cookies for basic analytics, authentication, and essential website functionality. You may disable cookies via your browser settings.</p>
            </section>

            {/* 7. Third Party Links */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">7. Third-Party Links</h3>
              <p>Our website may contain links to third-party websites. We are not responsible for the content or privacy practices of external sites.</p>
            </section>

            {/* 8. Your Rights and Choices */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">8. Your Rights and Choices</h3>
              <p>You may:</p>
              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>Request access to or deletion of your account or uploaded files</li>
                <li>Request a copy or correction of your personal data</li>
                <li>Disconnect Google access at any time via your Google Account settings</li>
              </ul>
            </section>

            {/* 9. Children's Privacy */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">9. Children's Privacy</h3>
              <p>Our services are not intended for children under 13 years of age. We do not knowingly collect personal data from minors.</p>
            </section>

            {/* 10. Google Disclosure */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">10. Google API Services Disclosure</h3>
              <p>FirstStepJob's use of Google user data complies with the Google API Services User Data Policy, including the Limited Use requirements.</p>
              <p className="mt-2">We only access Google data to provide features explicitly requested by the user (such as Google Login or Google Drive file upload). We never use Google data for advertising or unauthorized purposes.</p>
            </section>

            {/* 11. Changes */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">11. Updates to This Policy</h3>
              <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date.</p>
            </section>

            {/* 12. Contact */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">12. Contact Us</h3>
              <p>For any questions regarding this Privacy Policy or our data practices, please contact us at:</p>
              <p className="mt-2">📧 connect@firststepjob.com</p>
              <p>🌐 https://firststepjob.com</p>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;