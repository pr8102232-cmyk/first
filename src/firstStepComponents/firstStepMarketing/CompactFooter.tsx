import React from 'react';
import { Link } from 'react-router-dom';

const CompactFooter: React.FC = () => {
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
};

export default CompactFooter;

