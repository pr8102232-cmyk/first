import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Linkedin, Youtube } from 'lucide-react';

interface FooterProps {
  compact?: boolean;
}

const Footer: React.FC<FooterProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <footer className="w-full bg-[#023345]">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-white/70 font-['Geologica']">
              © {new Date().getFullYear()} FirstStep. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-sm text-white/70 font-['Geologica']">
              <Link to="/privacypolicy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/faq" className="hover:text-white transition-colors">
                FAQs
              </Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-[#023345]">
      {/* Main Footer Content */}
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Logo & Description Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="mb-4 inline-block bg-white rounded-lg p-2">
              <img
                src="https://raw.githubusercontent.com/adminfirststep/firststep_assets/main/FSTLOGOTB.png"
                alt="FirstStep Logo"
                className="h-12 w-auto"
              />
            </div>
            <p className="text-white/70 text-sm font-['Geologica'] leading-relaxed mb-6">
              Your dedicated career partner—we handle job applications, resume customization, and interview prep so you can focus on landing your dream job.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-4">
              <a
                href="https://www.instagram.com/firststepjob/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors duration-200"
              >
                <Instagram size={22} strokeWidth={1.5} />
              </a>
              <a
                href="https://www.linkedin.com/company/firststepjob/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors duration-200"
              >
                <Linkedin size={22} strokeWidth={1.5} />
              </a>
              <a
                href="https://www.youtube.com/@FirstStepJob"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white transition-colors duration-200"
              >
                <Youtube size={22} strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-white font-['Geologica'] font-semibold text-sm uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors">
                  About us
                </Link>
              </li>
              <li>
                <a 
                  href="/#pricing" 
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById('pricing');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors cursor-pointer"
                >
                  Pricing
                </a>
              </li>
              <li>
                <Link to="/careers" className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Column */}
          <div>
            <h4 className="text-white font-['Geologica'] font-semibold text-sm uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-3">
              <li>
                <Link to="/faq" className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/interview-prep" className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors">
                  Interview Prep
                </Link>
              </li>
              <li>
                <Link to="/learning-center" className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors">
                  Learning Center
                </Link>
              </li>
              <li>
                <Link to="/community" className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors">
                  Community
                </Link>
              </li>
              <li>
                <a 
                  href="/#testimonials" 
                  onClick={(e) => {
                    e.preventDefault();
                    const element = document.getElementById('testimonials');
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="text-white/70 hover:text-white text-sm font-['Geologica'] transition-colors cursor-pointer"
                >
                  Testimonials
                </a>
              </li>
            </ul>
          </div>

          {/* Our Story Column */}
          <div>
            <h4 className="text-white font-['Geologica'] font-semibold text-sm uppercase tracking-wider mb-4">
              Our Story
            </h4>
            <p className="text-white/70 text-sm font-['Geologica'] leading-relaxed mb-4">
              Built by career professionals who understand the challenges of modern job hunting. Human-first support, real results.
            </p>
            <div className="flex items-center gap-2 text-sm font-['Geologica'] text-white/70">
              <span>Made with ❤️ in</span>
              <span className="text-lg">US</span>
              <span className="text-lg">IN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-4 sm:py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-white/70 font-['Geologica']">
              © {new Date().getFullYear()} FirstStep. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-white/70 font-['Geologica']">
              <Link to="/privacypolicy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/faq" className="hover:text-white transition-colors">
                FAQs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Export CompactFooter as an alias for backward compatibility
export const CompactFooter: React.FC = () => <Footer compact={true} />;

export default Footer;
