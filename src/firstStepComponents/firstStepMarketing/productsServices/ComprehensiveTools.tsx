import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Globe, FileText, Mic, BookOpen, Linkedin, Zap, Search, Building2 } from 'lucide-react';

const ComprehensiveTools: React.FC = () => {
  const navigate = useNavigate();

  const handleWhatsApp = () => {
    // WhatsApp link - update with actual number
    window.open('https://wa.me/1234567890', '_blank');
  };

  const handleLearnMore = (serviceTitle: string) => {
    if (serviceTitle === 'Website Portfolio') {
      navigate('/products-services/website-portfolio');
    } else if (serviceTitle === 'Resume Writing') {
      navigate('/products-services/resume-writing');
    } else if (serviceTitle === 'Mock Interviews') {
      navigate('/products-services/mock-interviews');
    } else {
      // Handle other services as needed
      // For now, prevent default behavior
    }
  };

  const services = [
    {
      icon: <Globe size={24} className="text-green-500" />,
      emoji: '🌐',
      title: 'Website Portfolio',
      description: 'Create a professional personal website to showcase your resume, projects, skills, and experience in one shareable link.',
      learnMore: true,
      price: null,
      comingSoon: false,
    },
    {
      icon: <FileText size={24} className="text-blue-500" />,
      emoji: '📄',
      title: 'Resume Writing',
      description: 'Expert-crafted, ATS-optimized resumes tailored to your target industry, role, and job descriptions.',
      learnMore: true,
      price: null,
      comingSoon: false,
    },
    {
      icon: <Mic size={24} className="text-purple-500" />,
      emoji: '🎤',
      title: 'Mock Interviews',
      description: 'Practice real interview scenarios and receive structured feedback to improve confidence and performance.',
      learnMore: true,
      price: null,
      comingSoon: false,
    },
    {
      icon: <BookOpen size={24} className="text-orange-500" />,
      emoji: '📚',
      title: 'Interview Preparation Help',
      description: 'Access curated questions, preparation guides, and role-specific strategies to prepare effectively for interviews.',
      learnMore: true,
      price: null,
      comingSoon: false,
    },
    {
      icon: <Linkedin size={24} className="text-blue-600" />,
      emoji: '💼',
      title: 'LinkedIn Optimization Workshop',
      description: 'Learn how to optimize your LinkedIn profile to improve visibility, attract recruiters, and align with your target roles.',
      learnMore: true,
      price: 'Starting at $49',
      comingSoon: false,
    },
    {
      icon: <Zap size={24} className="text-yellow-500" />,
      emoji: '⚡',
      title: 'FirstStep Job AutoFiller',
      description: 'Apply to jobs faster using assisted automation while maintaining accuracy, control, and transparency.',
      learnMore: true,
      price: null,
      comingSoon: true,
    },
    {
      icon: <Search size={24} className="text-red-500" />,
      emoji: '🔍',
      title: 'FirstStep Live Job Board',
      description: 'Browse curated job opportunities updated regularly and aligned with your experience and goals.',
      learnMore: true,
      price: null,
      comingSoon: false,
    },
    {
      icon: <Building2 size={24} className="text-slate-600" />,
      emoji: '🏢',
      title: 'For Businesses',
      description: 'Solutions for businesses to connect with prepared candidates and support early talent initiatives.',
      learnMore: true,
      price: null,
      comingSoon: true,
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="text-center">
            <div className="mb-3">
              <span className="text-sm font-semibold text-[#357a7a] uppercase tracking-wider">
                OUR ECOSYSTEM
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4 font-['Geologica']">
              Comprehensive Tools for Your Career
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Explore a range of products and services built to help you prepare, apply, and progress in your job search.
            </p>
          </div>
        </div>

        {/* Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all duration-200 flex flex-col"
            >
              {/* Icon */}
              <div className="mb-4">
                <div className="w-12 h-12 rounded-lg bg-slate-50 flex items-center justify-center mb-3">
                  <span className="text-2xl">{service.emoji}</span>
                </div>
              </div>

              {/* Title */}
              <h3 className="text-lg font-bold text-slate-900 mb-2 font-['Geologica']">
                {service.title}
              </h3>

              {/* Description */}
              <p className="text-sm text-slate-600 mb-4 leading-relaxed flex-1">
                {service.description}
              </p>

              {/* Price or Coming Soon Badge */}
              <div className="mb-4">
                {service.price && (
                  <div className="text-sm font-semibold text-[#357a7a] mb-2">
                    {service.price}
                  </div>
                )}
                {service.comingSoon && (
                  <span className="inline-block px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                    Coming soon
                  </span>
                )}
              </div>

              {/* Learn More Link */}
              {service.learnMore && (
                <a
                  href="#"
                  className="text-sm font-semibold text-[#357a7a] hover:text-[#2a6262] flex items-center gap-1 group transition-colors cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLearnMore(service.title);
                  }}
                >
                  Learn more
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ComprehensiveTools;

