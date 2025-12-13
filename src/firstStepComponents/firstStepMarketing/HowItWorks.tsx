import React from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

const StepCard = ({ 
  number, 
  title, 
  description, 
  index 
}: { 
  number: string; 
  title: string; 
  description: string;
  index: number;
}) => {
  const { elementRef, isVisible } = useScrollAnimation({ 
    threshold: 0.3, 
    triggerOnce: true,
    delay: index * 150 
  });

  return (
    <div 
      ref={elementRef as React.RefObject<HTMLDivElement>}
      className={`flex flex-col items-start space-y-3 sm:space-y-4 p-6 sm:p-8 rounded-xl bg-white/5 border border-white/10 transition-all duration-700 hover:bg-white/10 hover:border-white/20 ${
        isVisible 
          ? 'opacity-100 translate-x-0' 
          : 'opacity-0 -translate-x-8'
      }`}
    >
      <div className="flex items-center space-x-3 sm:space-x-4">
        <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-white transform transition-transform duration-300 hover:scale-110 drop-shadow-lg">
          {number}
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-white">{title}</h3>
      </div>
      <p className="text-sm sm:text-base text-white/70">{description}</p>
    </div>
  );
};

const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '1',
      title: "Let's Talk",
      description: 'Start with a free consultation to discuss your career goals and challenges.',
    },
    {
      number: '2',
      title: 'Get a Custom Plan',
      description: "We'll design a personalized job search plan tailored to your profile and goals.",
    },
    {
      number: '3',
      title: 'We Apply, You Relax',
      description: 'Our team will apply on your behalf to relevant jobs that match your goals.',
    },
    {
      number: '4',
      title: 'Prepare and Succeed',
      description: "Get Mock Interviews, profile tips - so you're ready when oppurtunity knocks",
    },
  ];

  const { elementRef: sectionRef, isVisible: sectionVisible } = useScrollAnimation({ 
    threshold: 0.2, 
    triggerOnce: true 
  });

  return (
    <section 
      id="howitworks" 
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="w-full py-12 sm:py-16 md:py-24 lg:py-32 bg-gradient-to-b from-primary-dark via-primary/90 to-primary-dark text-white"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-8">
        <div 
          className={`flex flex-col items-center justify-center space-y-3 sm:space-y-4 text-center mb-8 sm:mb-12 transition-all duration-1000 ${
            sectionVisible 
              ? 'opacity-100 translate-y-0' 
              : 'opacity-0 translate-y-10'
          }`}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter">
            How It Works
          </h2>
          <p className="max-w-[900px] text-sm sm:text-base md:text-lg lg:text-xl text-white/70 px-4 sm:px-0">
            A clear path from where you are to where you want to be.
          </p>
          <div className="mt-6 sm:mt-8 px-4 sm:px-0">
            <p className="max-w-[900px] mx-auto text-2xl font-bold tracking-tight">
              <span className="text-white drop-shadow-lg">Talk</span>
              <span className="mx-2 sm:mx-4 text-white/80">➞</span>
              <span className="text-white drop-shadow-lg">Plan</span>
              <span className="mx-2 sm:mx-4 text-white/80">➞</span>
              <span className="text-white drop-shadow-lg">Apply</span>
              <span className="mx-2 sm:mx-4 text-white/80">➞</span>
              <span className="text-white drop-shadow-lg">Succeed</span>
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl items-start gap-8 sm:gap-10 md:gap-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 text-left">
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
      </div>
    </section>
  );
};

export default HowItWorks;
