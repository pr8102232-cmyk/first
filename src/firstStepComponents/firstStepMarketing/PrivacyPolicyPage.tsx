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
            <p className="text-sm text-primary-dark/60">Effective Date: July 1st 2025</p>
          </div>

          <div className="space-y-6 text-primary-dark/80 text-sm leading-relaxed">

            <p>
              This Privacy Policy describes how <strong>FirstStepJob Services</strong> (“we”, “our”, or “us”) collects, uses, and protects your personal information when you use our website, services, and integrated Google features.
              By using our website, you agree to the terms of this policy.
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
                We do not use Google data for marketing, advertising, profiling, or data resale.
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

              <p className="mt-2">We never sell your data to third parties.</p>
            </section>

            {/* 4. Data Storage and Security */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">4. Data Storage and Security</h3>

              <p>Your data is stored securely using modern encryption and access-control practices. We use industry-level cloud providers such as:</p>
              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>MongoDB Atlas</li>
                <li>AWS / Render hosting</li>
              </ul>

              <p className="mt-2">Google user data is stored only if required for service functionality and only with your explicit consent.</p>
            </section>

            {/* 5. Cookies */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">5. Cookies and Tracking</h3>
              <p>We use cookies for basic analytics and authentication. You may disable cookies via your browser settings.</p>
            </section>

            {/* 6. Third Party Links */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">6. Third-Party Links</h3>
              <p>We are not responsible for the content or privacy policies of external websites linked on our site.</p>
            </section>

            {/* 7. Your Choices */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">7. Your Choices</h3>
              <p>You may:</p>
              <ul className="list-disc list-inside pl-4 mt-2 space-y-1">
                <li>Request deletion of your account or uploaded files</li>
                <li>Request a copy of your data</li>
                <li>Disconnect Google access at any time via your Google Account settings</li>
              </ul>
            </section>

            {/* 8. Children's Privacy */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">8. Children's Privacy</h3>
              <p>Our services are not intended for children under 13. We do not knowingly collect data from minors.</p>
            </section>

            {/* 9. Google Disclosure */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">9. Google API Services Disclosure</h3>

              <p>
                Our use of Google user data complies with the{" "}
                <strong>Google API Services User Data Policy</strong>, including the
                <strong> Limited Use requirements</strong>.
              </p>

              <p className="mt-2">
                We only use Google data to provide features you have explicitly chosen (e.g., Google login or Drive file upload), and we never use it for advertising or share it with third parties.
              </p>
            </section>

            {/* 10. Changes */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">10. Updates to This Policy</h3>
              <p>We may update this policy and will post changes with an updated effective date.</p>
            </section>

            {/* 11. Contact */}
            <section>
              <h3 className="font-bold text-lg text-primary-dark mb-2">11. Contact Us</h3>
              <p>For any questions regarding this policy, contact us at:</p>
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