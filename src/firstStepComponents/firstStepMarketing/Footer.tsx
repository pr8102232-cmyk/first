import React, { useState } from 'react';
import FAQModal from './FAQModal';
import PrivacyPolicyModal from './PrivacyPolicyModal';

const FooterLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-white/70 hover:text-white transition-colors"
  >
    {children}
  </a>
);

const Footer: React.FC = () => {
  const [faqOpen, setFaqOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <>
      <footer className="w-full bg-primary-dark text-white py-12 pb-24 md:py-12">
        <div className="container max-w-7xl mx-auto px-4 md:px-6">
          <div className="border-t border-white/20 mt-8 pt-8 flex flex-col items-center gap-8">
            <div className="flex items-center space-x-6">
              <FooterLink href="https://www.linkedin.com/company/firststepjob/">LinkedIn</FooterLink>
              <FooterLink href="mailto:sales@firststepjob.com">Email</FooterLink>
              <FooterLink href="https://wa.me/19803109859">WhatsApp</FooterLink>
            </div>
            <div className="flex flex-col items-center gap-4 text-sm text-white/70">
              <div className="flex gap-4">
                <button
                  onClick={() => setPrivacyOpen(true)}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => setFaqOpen(true)}
                  className="hover:text-white transition-colors"
                >
                  FAQ
                </button>
              </div>
              <p>&copy; {new Date().getFullYear()} FirstStep. All Rights Reserved.</p>
            </div>
          </div>
        </div>
      </footer>
      <FAQModal open={faqOpen} onClose={() => setFaqOpen(false)} />
      <PrivacyPolicyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
};

export default Footer;
