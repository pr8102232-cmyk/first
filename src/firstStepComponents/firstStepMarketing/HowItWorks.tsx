import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useScrollAnimation } from './hooks/useScrollAnimation';
import { ChevronDown } from 'lucide-react';

const plans = [
  { name: 'Essentials', price: '$159', category: 'No Custom Resume' },
  { name: 'Elite', price: '$249', category: 'No Custom Resume' },
  { name: 'Falcon Lite', price: '$199', category: 'No Custom Resume' },
  { name: 'Falcon', price: '$349', category: 'Custom Resume' },
  { name: 'Premium', price: '$449', category: 'Custom Resume' },
  { name: 'Premium Plus', price: '$599', category: 'Custom Resume' },
];

const PlanDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof plans[0] | null>(null);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Calculate position when dropdown opens
  const updatePosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'fixed',
        top: rect.bottom + 8,
        left: rect.left + rect.width / 2,
        transform: 'translateX(-50%)',
        zIndex: 99999,
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current && !buttonRef.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      updatePosition();
      window.addEventListener('scroll', updatePosition);
      window.addEventListener('resize', updatePosition);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, [isOpen]);

  const handleSelectPlan = (plan: typeof plans[0]) => {
    setSelectedPlan(plan);
    setIsOpen(false);
  };

  const scrollToPricing = () => {
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleButtonClick = () => {
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <button
          ref={buttonRef}
          onClick={handleButtonClick}
          className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-primary text-primary font-semibold rounded-lg transition-all shadow-md min-w-[180px] justify-between"
        >
          <span className="truncate">{selectedPlan ? selectedPlan.name : 'Select Plan'}</span>
          <ChevronDown className={`w-5 h-5 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        
        {isOpen && createPortal(
          <div
            ref={dropdownRef}
            className="w-64 bg-white rounded-xl shadow-2xl border border-slate-200"
            style={dropdownStyle}
          >
            <div className="py-2 max-h-96 overflow-y-auto">
              <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                No Custom Resume
              </div>
              {plans.filter(p => p.category === 'No Custom Resume').map((plan) => (
                <button
                  key={plan.name}
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full px-4 py-2.5 text-left hover:bg-primary/10 transition-colors flex justify-between items-center ${selectedPlan?.name === plan.name ? 'bg-primary/10' : ''}`}
                >
                  <span className="font-medium text-slate-700">{plan.name}</span>
                  <span className="text-sm text-primary font-semibold">{plan.price}</span>
                </button>
              ))}
              <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-t border-slate-100 mt-1">
                Custom Resume
              </div>
              {plans.filter(p => p.category === 'Custom Resume').map((plan) => (
                <button
                  key={plan.name}
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full px-4 py-2.5 text-left hover:bg-primary/10 transition-colors flex justify-between items-center ${selectedPlan?.name === plan.name ? 'bg-primary/10' : ''}`}
                >
                  <span className="font-medium text-slate-700">{plan.name}</span>
                  <span className="text-sm text-primary font-semibold">{plan.price}</span>
                </button>
              ))}
            </div>
          </div>,
          document.body
        )}
      </div>
      
      {/* Read Button - Only shows when a plan is selected */}
      {selectedPlan && (
        <button
          onClick={scrollToPricing}
          className="px-4 py-2 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition-all shadow-md"
        >
          Read
        </button>
      )}
    </div>
  );
};

const StepCard = ({
  number,
  title,
  description,
  index
}: {
  number: string;
  title: string | React.ReactNode;
  description: string;
  index: number;
}) => {
  const { elementRef, isVisible } = useScrollAnimation({
    threshold: 0.1,
    triggerOnce: true,
    delay: index * 100
  });

  return (
    <div
      ref={elementRef as React.RefObject<HTMLDivElement>}
      className={`group relative flex flex-col items-start p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-sm transition-all duration-700 hover:shadow-2xl hover:-translate-y-2 hover:border-primary/40 h-full ${isVisible
        ? 'opacity-100 translate-y-0'
        : 'opacity-0 translate-y-12'
        }`}
    >
      {/* Decorative Top Line */}
      <div className="absolute top-0 left-4 sm:left-6 md:left-8 right-4 sm:right-6 md:right-8 h-0.5 sm:h-1 bg-gradient-to-r from-primary/0 via-primary/40 to-primary/0 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />

      {/* Step Number Badge */}
      <div className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl sm:rounded-2xl bg-primary/10 text-primary font-extrabold text-lg sm:text-xl md:text-2xl mb-4 sm:mb-6 md:mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-inner group-hover:rotate-6">
        {number}
      </div>

      <div className="space-y-2 sm:space-y-3 md:space-y-4 relative z-10">
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-primary-dark leading-tight group-hover:text-primary transition-colors duration-300">
          {title}
        </h3>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-body">
          {description}
        </p>
      </div>

      {/* Animated Background Element */}
      <div className="absolute -bottom-2 -right-2 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors duration-500" />

      {/* Subtle corner accent */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/5 to-transparent rounded-bl-full -mr-6 -mt-6 transition-transform duration-500 group-hover:scale-110" />
    </div>
  );
};

const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: "Let's Talk",
      description: 'Start with a free consultation to discuss your career goals, target roles, and current challenges. This helps us understand your background and expectations.',
    },
    {
      number: '02',
      title: (
        <>
          Sign Up &<br />Choose a Plan
        </>
      ),
      description: "Create your FirstStep account and subscribe to a plan that fits your goals. Once enrolled, your dashboard and support channels are activated immediately.",
    },
    {
      number: '03',
      title: 'We Apply, You Relax',
      description: 'Our team applies to relevant jobs on your behalf while you track all applied jobs, tailored resumes, submission proofs, and responses directly from your dashboard.',
    },
    {
      number: '04',
      title: 'Prepare and Succeed',
      description: "Use the Interview Prep Center and Learning Center to practice coding, MCQs, and mock interviews. Build confidence, sharpen skills, and be ready when opportunity knocks.",
    },
  ];

  const { elementRef: sectionRef, isVisible: sectionVisible } = useScrollAnimation({
    threshold: 0.1,
    triggerOnce: true
  });

  return (
    <section
      id="howitworks"
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="w-full pt-4 sm:pt-6 md:pt-8 lg:pt-10 xl:pt-12 pb-4 sm:pb-6 md:pb-8 lg:pb-10 xl:pb-12 bg-[#f8fafc] overflow-hidden relative"
    >
      {/* Enhanced Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full translate-x-1/2 -translate-y-1/2 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary-dark/5 rounded-full -translate-x-1/2 translate-y-1/2 blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.02] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(#2a8e9e 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div
          className={`flex flex-col items-center justify-center space-y-3 sm:space-y-4 text-center mb-10 sm:mb-14 md:mb-16 lg:mb-20 xl:mb-24 transition-all duration-1000 ${sectionVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-12'
            }`}
        >
          <div className="inline-block px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-bold text-[10px] sm:text-xs md:text-sm tracking-[0.2em] uppercase mb-3 sm:mb-4 shadow-sm">
            Roadmap to Success
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight font-display mb-3 sm:mb-4 px-2">
            <span className="text-primary-dark">How It </span>
            <span className="text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-dark">Works</span>
          </h2>
          <p className="max-w-2xl text-sm sm:text-base md:text-lg lg:text-xl text-slate-600 font-body leading-relaxed px-4 sm:px-0">
            A seamless, personalized process designed to land your dream job faster.
          </p>

          {/* Enhanced Graphical Flow Indicator */}
          <div className="hidden md:flex items-center justify-center mt-16 w-full max-w-5xl mx-auto px-10">
            <div className="flex flex-col items-center group">
              <div className="w-5 h-5 rounded-full bg-primary shadow-[0_0_15px_rgba(42,142,158,0.6)] group-hover:scale-125 transition-transform" />
              <span className="mt-4 text-xs font-black tracking-widest text-primary-dark uppercase">Talk</span>
            </div>
            <div className="h-[2px] flex-1 mx-4 bg-gradient-to-r from-primary via-primary/50 to-slate-200" />

            <div className="flex flex-col items-center group">
              <div className="w-5 h-5 rounded-full border-2 border-primary bg-white group-hover:bg-primary/10 transition-colors" />
              <span className="mt-4 text-xs font-black tracking-widest text-slate-400 group-hover:text-primary transition-colors uppercase">Sign Up</span>
            </div>
            <div className="h-[2px] flex-1 mx-4 bg-slate-200" />

            <div className="flex flex-col items-center group">
              <div className="w-5 h-5 rounded-full border-2 border-primary bg-white group-hover:bg-primary/10 transition-colors" />
              <span className="mt-4 text-xs font-black tracking-widest text-slate-400 group-hover:text-primary transition-colors uppercase">Apply</span>
            </div>
            <div className="h-[2px] flex-1 mx-4 bg-slate-200" />

            <div className="flex flex-col items-center group">
              <div className="w-5 h-5 rounded-full border-2 border-primary bg-white group-hover:bg-primary/10 transition-colors" />
              <span className="mt-4 text-xs font-black tracking-widest text-slate-400 group-hover:text-primary transition-colors uppercase">Succeed</span>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-7xl gap-4 sm:gap-6 md:gap-8 lg:gap-10 xl:gap-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <StepCard
              key={step.number}
              number={step.number}
              title={step.title}
              description={step.description}
              index={index}
            />
          ))}
        </div>

        {/* Bottom CTA or Note */}
        <div className="mt-8 sm:mt-10 md:mt-12 text-center mb-4 sm:mb-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-6 sm:px-8 py-4 bg-white/30 backdrop-blur-md rounded-xl border border-white/40 shadow-lg overflow-visible">
            <span className="text-primary font-bold text-lg sm:text-xl md:text-2xl">
              For more detailed process please select plan to read
            </span>
            <PlanDropdown />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;


