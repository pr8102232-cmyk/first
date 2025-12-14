import React from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

const StepCard = ({ title, description, index }: { title: string; description: string; index: number }) => {
  const isEven = (index + 1) % 2 === 0;
  const { elementRef, isVisible } = useScrollAnimation({ 
    threshold: 0.2, 
    triggerOnce: true,
    delay: index * 100 // Staggered animation - 100ms delay between each card
  });

  return (
    <div
      ref={elementRef as React.RefObject<HTMLDivElement>}
      className={`relative overflow-hidden rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-10 lg:p-12 transition-all duration-700 ${
        isEven ? 'bg-primary lg:bg-white/5' : 'bg-white/5 border-1 border-primary/50 lg:border-none'
      } ${
        isVisible 
          ? 'opacity-100 translate-y-0 scale-100' 
          : 'opacity-0 translate-y-8 scale-95'
      }`}
    >
      <div className="relative">
        <h3 className="text-lg sm:text-xl md:text-2xl font-semibold text-white">{title}</h3>
        <p className="mt-3 sm:mt-4 text-sm sm:text-base text-white/70">{description}</p>
      </div>
    </div>
  );
};

const steps = [
  {
    title: 'No Percentage Games',
    description:
      'You pay once and only once, You choose your plan and you pay the relative amount. No % cuts, no commissions. Everything is Transparent.',
  },
  {
    title: '45+ Daily Applications',
    description:
      'We apply to upto 45 jobs every day for 100 days, all applications done by our human application experts - no bots or AI and No Easy Apply',
  },
  {
    title: 'Custom Resume for each application',
    description:
      'We professionally craft and optimize your resume to ensure it gets past automated screening systems (ATS).',
  },
  {
    title: 'Mock Interviews & Feedback',
    description:
      'Receive mock interviews with industry professionals and get comprehensive feedback to help you succeed.',
  },
  {
    title: 'On-Demand Applications',
    description: 'Find a role you like on LinkedIn? Send it to us, and we will handle the application for you.',
  },
  {
    title: 'Full-Time & Intern Roles',
    description:
      'We focus exclusively on full-time and intern (W2) positions to help you build a meaningful career.',
  },
];

const WhyFirstStep: React.FC = () => {
  const { elementRef: headerRef, isVisible: headerVisible } = useScrollAnimation({ 
    threshold: 0.3, 
    triggerOnce: true 
  });

  const { elementRef: sectionRef, isVisible: sectionVisible } = useScrollAnimation({ 
    threshold: 0.1, 
    triggerOnce: true 
  });

  return (
    <section 
      id="whyfirststep" 
      ref={sectionRef as any}
      className="w-full bg-gradient-to-b from-primary-dark via-primary/95 to-primary-dark text-white"
    >
      {/* Sticky Header - Sticky only within this section */}
      <div 
        ref={headerRef as any}
        className={`sticky top-0 z-50 w-full bg-primary-dark text-white py-6 sm:py-8 md:py-10 border-b border-white/10 transition-all duration-1000 ${
          headerVisible 
            ? 'opacity-100 translate-y-0' 
            : 'opacity-0 -translate-y-5'
        }`}
        style={{
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(2, 51, 69, 0.98)',
        }}
      >
        <div className="container mx-auto px-4 sm:px-6 md:px-6">
          <div className="text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter">
              Why FirstStep?
            </h2>
            <p className="max-w-[900px] text-sm sm:text-base md:text-lg lg:text-xl text-white/70 mt-3 sm:mt-4 mx-auto md:mx-0">
              We provide you with the tools and support to land your dream job faster.
            </p>
          </div>
        </div>
      </div>
      
      {/* Content Section */}
      <div 
        className={`container mx-auto px-4 sm:px-6 md:px-6 py-12 sm:py-16 md:py-24 lg:py-32 xl:py-40 transition-all duration-1000 ${
          sectionVisible 
            ? 'opacity-100' 
            : 'opacity-0'
        }`}
      >
        <div className="mx-auto max-w-7xl gap-6 sm:gap-8 md:gap-10 lg:gap-12 flex flex-col">
          {steps.map((step, index) => (
            <StepCard key={index} index={index} title={step.title} description={step.description} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyFirstStep;
