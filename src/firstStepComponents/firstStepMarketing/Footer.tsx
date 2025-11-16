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
      <footer className="w-full bg-primary-dark text-white py-8 sm:py-12 pb-16 sm:pb-20 md:pb-12">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 md:px-6">
          <div className="border-t border-white/20 mt-6 sm:mt-8 pt-6 sm:pt-8 flex flex-col items-center gap-6 sm:gap-8">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <FooterLink href="https://www.linkedin.com/company/firststepjob/">LinkedIn</FooterLink>
              <FooterLink href="mailto:sales@firststepjob.com">Email</FooterLink>
              <FooterLink href="https://wa.me/19803109859">WhatsApp</FooterLink>
            </div>
            <div className="flex flex-col items-center gap-3 sm:gap-4 text-xs sm:text-sm text-white/70">
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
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
              <p className="text-center">&copy; {new Date().getFullYear()} FirstStep. All Rights Reserved.</p>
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
