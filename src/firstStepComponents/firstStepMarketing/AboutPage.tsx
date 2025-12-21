import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Target, Eye, Heart, Users, Globe, Shield, Sparkles } from 'lucide-react';

const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f5f9fa]">
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#023345] via-[#034a63] to-[#023345]" />
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M 10 0 L 0 0 0 10" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>
          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>

        {/* Back Button */}
        <div className="relative z-10 pt-6 px-4 sm:px-8 md:px-16 lg:px-24">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors font-medium"
          >
            <ArrowLeft size={20} />
            <span className="font-['Geologica'] text-sm">Back to Home</span>
          </button>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 px-4 sm:px-8 md:px-16 lg:px-24 py-6 sm:py-8 md:py-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full mb-4">
            <Sparkles size={14} className="text-yellow-300" />
            <span className="text-white/90 text-sm font-['Geologica'] font-medium">Our Story</span>
          </div>
          <h1 className="font-['Geologica'] text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
            About FirstStep
          </h1>
          <p className="font-['Geologica'] text-base sm:text-lg text-white/80 max-w-2xl mx-auto font-light leading-relaxed">
            Empowering job seekers to build meaningful careers through structured support, 
            human guidance, and continuous learning.
          </p>
        </div>

        {/* Wave Divider */}
        <div className="relative z-10">
          <svg className="w-full h-12 sm:h-20" viewBox="0 0 1440 100" preserveAspectRatio="none">
            <path
              fill="#f5f9fa"
              d="M0,50 C360,100 1080,0 1440,50 L1440,100 L0,100 Z"
            />
          </svg>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-8 md:px-16 lg:px-24 py-12 sm:py-16">
        {/* Introduction Card */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-12 border border-gray-100 relative overflow-hidden">
            {/* Decorative accent */}
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-[#023345] to-[#0891b2]" />
            
            <div className="pl-4 sm:pl-6">
              <h2 className="font-['Geologica'] text-2xl sm:text-3xl font-semibold text-[#023345] mb-6">
                Who We Are
              </h2>
              <p className="font-['Geologica'] text-gray-600 text-base sm:text-lg leading-relaxed mb-6">
                FirstStep is a career support company registered in India, created with a clear mission: 
                to make the job search more structured, accessible, and effective for individuals at 
                every stage of their career.
              </p>
              <p className="font-['Geologica'] text-gray-600 text-base sm:text-lg leading-relaxed">
                We believe that candidates succeed best when they are supported by the right mix of 
                <span className="text-[#023345] font-semibold"> human guidance</span>, 
                <span className="text-[#023345] font-semibold"> practical tools</span>, and 
                <span className="text-[#023345] font-semibold"> continuous learning</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Mission & Vision Section */}
        <div className="max-w-6xl mx-auto mb-16">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Mission Card */}
            <div className="group bg-gradient-to-br from-[#023345] to-[#034a63] rounded-3xl p-8 sm:p-10 text-white relative overflow-hidden transition-transform hover:scale-[1.02] duration-300">
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Target size={28} className="text-white" />
                  </div>
                  <h3 className="font-['Geologica'] text-2xl sm:text-3xl font-bold">Our Mission</h3>
                </div>
                <p className="font-['Geologica'] text-white/90 text-base sm:text-lg leading-relaxed">
                  To help job seekers navigate the complexities of modern hiring with confidence—by 
                  reducing manual effort, improving preparation, and enabling informed career decisions.
                </p>
                <div className="mt-6 pt-6 border-t border-white/20">
                  <div className="flex flex-wrap gap-3">
                    <span className="px-3 py-1.5 bg-white/10 rounded-full text-sm font-medium">Accuracy</span>
                    <span className="px-3 py-1.5 bg-white/10 rounded-full text-sm font-medium">Accountability</span>
                    <span className="px-3 py-1.5 bg-white/10 rounded-full text-sm font-medium">Personalization</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Vision Card */}
            <div className="group bg-white rounded-3xl p-8 sm:p-10 border-2 border-[#023345]/10 relative overflow-hidden transition-transform hover:scale-[1.02] duration-300 hover:border-[#023345]/30">
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#023345]/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#023345]/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-[#023345] rounded-2xl flex items-center justify-center">
                    <Eye size={28} className="text-white" />
                  </div>
                  <h3 className="font-['Geologica'] text-2xl sm:text-3xl font-bold text-[#023345]">Our Vision</h3>
                </div>
                <p className="font-['Geologica'] text-gray-600 text-base sm:text-lg leading-relaxed">
                  To become a trusted global platform for career development—where job seekers can 
                  apply efficiently, learn continuously, and prepare effectively for interviews, 
                  all within a transparent and human-driven ecosystem.
                </p>
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex flex-wrap gap-3">
                    <span className="px-3 py-1.5 bg-[#023345]/10 text-[#023345] rounded-full text-sm font-medium">Global Reach</span>
                    <span className="px-3 py-1.5 bg-[#023345]/10 text-[#023345] rounded-full text-sm font-medium">Transparency</span>
                    <span className="px-3 py-1.5 bg-[#023345]/10 text-[#023345] rounded-full text-sm font-medium">Human-Driven</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="max-w-6xl mx-auto mb-16">
          <div className="text-center mb-12">
            <h2 className="font-['Geologica'] text-3xl sm:text-4xl font-bold text-[#023345] mb-4">
              What We Stand For
            </h2>
            <p className="font-['Geologica'] text-gray-500 text-lg max-w-2xl mx-auto">
              Our core values guide everything we do at FirstStep
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Heart,
                title: 'Human Touch',
                description: 'Real people working on your success, not just algorithms',
                color: 'from-rose-500 to-pink-500',
              },
              {
                icon: Shield,
                title: 'Reliability',
                description: 'Consistent, dependable support throughout your journey',
                color: 'from-blue-500 to-cyan-500',
              },
              {
                icon: Users,
                title: 'Personalization',
                description: 'Tailored approach for every individual candidate',
                color: 'from-violet-500 to-purple-500',
              },
              {
                icon: Globe,
                title: 'Accessibility',
                description: 'Making quality career support available to everyone',
                color: 'from-emerald-500 to-teal-500',
              },
            ].map((value, index) => (
              <div
                key={index}
                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${value.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <value.icon size={24} className="text-white" />
                </div>
                <h4 className="font-['Geologica'] text-lg font-semibold text-[#023345] mb-2">
                  {value.title}
                </h4>
                <p className="font-['Geologica'] text-gray-500 text-sm leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-r from-[#023345] via-[#034a63] to-[#023345] rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute w-64 h-64 bg-white/5 rounded-full -top-32 -left-32 animate-pulse" />
              <div className="absolute w-48 h-48 bg-white/5 rounded-full -bottom-24 -right-24 animate-pulse delay-700" />
            </div>
            
            <div className="relative z-10">
              <h3 className="font-['Geologica'] text-2xl sm:text-3xl font-bold text-white mb-4">
                Ready to Take Your First Step?
              </h3>
              <p className="font-['Geologica'] text-white/80 text-base sm:text-lg mb-8 max-w-xl mx-auto">
                Join thousands of job seekers who have transformed their career journey with FirstStep.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/')}
                  className="px-8 py-3 bg-white text-[#023345] font-['Geologica'] font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Get Started
                </button>
                <button
                  onClick={() => navigate('/faq')}
                  className="px-8 py-3 bg-white/10 backdrop-blur-sm text-white font-['Geologica'] font-semibold rounded-xl hover:bg-white/20 transition-colors border border-white/20"
                >
                  View FAQs
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer spacing */}
      <div className="h-16" />
    </div>
  );
};

export default AboutPage;
