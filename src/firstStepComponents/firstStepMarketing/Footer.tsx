import React from 'react';
import { Link } from 'react-router-dom';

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

interface FooterProps {
  compact?: boolean;
}

const Footer: React.FC<FooterProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <footer className="w-full bg-primary-dark text-white pt-0 pb-3 sm:pb-4">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 md:px-6">
          <div className="border-t border-white/10 pt-2 sm:pt-3 flex flex-col items-center gap-0.5 sm:gap-1">
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-white/70">
              <Link
                to="/privacypolicy"
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/faq"
                className="hover:text-white transition-colors"
              >
                FAQ
              </Link>
            </div>
            <p className="text-center text-xs sm:text-sm text-white/70">&copy; {new Date().getFullYear()} FirstStep. All Rights Reserved.</p>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-primary-dark text-white pt-0 pb-16 sm:pb-20 md:pb-12">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 md:px-6">
        <div className="border-t border-white/10 pt-8 sm:pt-10 flex flex-col items-center gap-6 sm:gap-8">
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <FooterLink href="https://www.linkedin.com/company/firststepjob/">LinkedIn</FooterLink>
            <FooterLink href="mailto:sales@firststepjob.com">Email</FooterLink>
            <FooterLink href="https://wa.me/19803109859">WhatsApp</FooterLink>
          </div>
          <div className="flex flex-col items-center gap-3 sm:gap-4 text-xs sm:text-sm text-white/70">
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              <Link
                to="/privacypolicy"
                className="hover:text-white transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/faq"
                className="hover:text-white transition-colors"
              >
                FAQ
              </Link>
            </div>
            <p className="text-center">&copy; {new Date().getFullYear()} FirstStep. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Export CompactFooter as an alias for backward compatibility
export const CompactFooter: React.FC = () => <Footer compact={true} />;

export default Footer;
