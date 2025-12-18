import React from 'react';
import { motion } from 'framer-motion';
import { useScrollAnimation } from './hooks/useScrollAnimation';

interface LogoCarouselProps {
  className?: string;
  folder: string;
  title: string;
}

// University logos list
const universityLogos = [
  'asu-3.svg', 'florida-state-university.svg', 'georgia-state-university.svg',
  'georgia-tech-yellow-jackets-2.svg', 'indiana-state-university.svg', 'texas-university.svg',
  'the-university-of-california.svg', 'university-of-houston-1.svg', 'university-of-maryland.svg',
  'university-of-michigan-3.svg', 'university-of-minnesota.svg', 'university-of-south-carolina.svg',
  'university-of-virginia-3.svg',
];

// Company logos list
const companyLogos = [
  'intel.svg', 'jpmorgan-chase.svg', 'lexis-nexis.svg', 'logo-amazon.svg',
  'lowes-companies-logo-1.svg', 'metlife-1.svg', 'red-hat.svg', 'rocket-homes9937.jpg',
  'salesforce-2.svg', 'splunk-1.svg', 'hcltech-1.svg', 'goldman-sachs-2.svg',
  'discover-2.svg', 'deloitte-1.svg', 'cvs-3.svg', 'compass-group.svg',
  'bmw-2.svg', 'american-airlines-2.svg', 'ally-bank.svg', 'uber-2.svg',
  'honeywell-1.svg', 'infosys-3.svg', 'td-bank-1.svg', 'the-home-depot.svg', 'toyota-1.svg',
];

interface AnimatedLogoTrackProps {
  logos: string[];
  folder: string;
  isUniversity: boolean;
  isVisible: boolean;
}

const AnimatedLogoTrack: React.FC<AnimatedLogoTrackProps> = ({ logos, folder, isUniversity, isVisible }) => {
  const logoWidth = isUniversity ? 140 : 100;
  const logoHeight = isUniversity ? 56 : 40;
  const minGap = isUniversity ? 50 : 50;

  const totalLogos = logos.length;
  const requiredSpacing = logoWidth + minGap;
  
  // Calculate total width needed for all logos
  const trackWidth = totalLogos * requiredSpacing;
  
  // Duration for smooth scrolling
  const duration = totalLogos * 3;

  return (
    <div className="relative mx-auto w-full h-[80px] sm:h-[90px] md:h-[100px] overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-50 via-white to-teal-50/30 border border-slate-200/50 shadow-sm p-3 sm:p-4">
      {/* Fade masks on edges with gradient colors */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-slate-50 via-white/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-slate-50 via-white/80 to-transparent z-10 pointer-events-none" />
      
      {logos.map((logo, i) => {
        const imagePath = `/${folder.replace(/ /g, '%20')}/${logo}`;
        const offset = i / totalLogos;

        return (
          <motion.div
            key={i}
            initial={false}
            animate={isVisible ? {
              x: [-trackWidth, 0],
            } : {}}
            transition={{
              duration: duration,
              repeat: Infinity,
              ease: "linear",
              delay: -offset * duration,
            }}
            className="absolute left-full top-[20%] -translate-y-[80%]"
            style={{
              width: logoWidth,
              height: logoHeight,
            }}
          >
            <img
              src={imagePath}
              alt={logo.split('.')[0].replace(/-/g, ' ')}
              className="w-full h-full object-contain flex-shrink-0 transition-transform duration-300 hover:scale-110"
              loading="lazy"
            />
          </motion.div>
        );
      })}
    </div>
  );
};

const LogoCarousel: React.FC<LogoCarouselProps> = ({ className, folder }) => {
  const { elementRef: sectionRef, isVisible } = useScrollAnimation({ threshold: 0.1, triggerOnce: true });

  // Check if this is the first instance (University) to render full layout
  const isUniversity = folder === 'University logos';

  if (isUniversity) {
    // Render the full two-column layout only once
    return (
      <div
        ref={sectionRef as React.RefObject<HTMLDivElement>}
        className={`relative pt-4 sm:pt-6 md:pt-8 lg:pt-10 xl:pt-12 pb-4 sm:pb-6 md:pb-8 lg:pb-10 xl:pb-12 overflow-hidden ${className || ''} transition-all duration-1000 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 25%, #f0fdfa 50%, #ffffff 75%, #f8fafc 100%)'
        }}
      >
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-100/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-slate-100/40 rounded-full blur-3xl" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4">
          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            
            {/* Left Side - Trusted by Students */}
            <div className="flex flex-col items-center space-y-4 sm:space-y-5 md:space-y-6">
              {/* Heading */}
              <div className="text-center space-y-2 sm:space-y-3">
                <div className="inline-block">
                  <div className="w-12 sm:w-14 md:w-16 h-0.5 sm:h-1 bg-gradient-to-r from-[#4fb3a9] to-teal-400 rounded-full mx-auto mb-3 sm:mb-4" />
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight px-2">
                  Trusted by students from
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto px-2">Top universities across the nation</p>
              </div>
              
              {/* University Logo Animation */}
              <div className="w-full">
                <AnimatedLogoTrack 
                  logos={universityLogos} 
                  folder="University logos" 
                  isUniversity={true}
                  isVisible={isVisible}
                />
              </div>
            </div>

            {/* Vertical Divider - Desktop */}
            <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2">
              <div className="relative h-full flex items-center justify-center">
                {/* Gradient Line */}
                <div className="w-px h-3/4 bg-gradient-to-b from-transparent via-teal-200 to-transparent" />
                
                {/* Center Icon with gradient */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#4fb3a9] to-teal-500 flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Mobile Divider */}
            <div className="lg:hidden flex items-center justify-center py-6">
              <div className="relative w-full flex items-center">
                {/* Gradient Line */}
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-teal-200 to-transparent" />
                
                {/* Center Icon with gradient */}
                <div className="mx-4 w-14 h-14 rounded-full bg-gradient-to-br from-[#4fb3a9] to-teal-500 flex items-center justify-center shadow-lg">
                  <svg className="w-7 h-7 text-white rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
                
                {/* Gradient Line */}
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-teal-200 to-transparent" />
              </div>
            </div>

            {/* Right Side - Placement at Companies */}
            <div className="flex flex-col items-center space-y-4 sm:space-y-5 md:space-y-6">
              {/* Heading */}
              <div className="text-center space-y-2 sm:space-y-3">
                <div className="inline-block">
                  <div className="w-12 sm:w-14 md:w-16 h-0.5 sm:h-1 bg-gradient-to-r from-[#4fb3a9] to-teal-400 rounded-full mx-auto mb-3 sm:mb-4" />
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight px-2">
                  Placed at companies like
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto px-2">Join professionals at leading organizations</p>
              </div>
              
              {/* Company Logo Animation */}
              <div className="w-full">
                <AnimatedLogoTrack 
                  logos={companyLogos} 
                  folder="Company Logos" 
                  isUniversity={false}
                  isVisible={isVisible}
                />
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // Return null for the second instance (Company logos) since we render both in the first instance
  return null;
};

export default LogoCarousel;
