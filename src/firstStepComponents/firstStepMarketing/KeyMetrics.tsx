import React from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

const Metric = ({ value, label, description, index }: { value: string; label: string; description?: string; index: number }) => {
  const { elementRef, isVisible } = useScrollAnimation({ 
    threshold: 0.3, 
    triggerOnce: true,
    delay: index * 100 
  });

  return (
    <div 
      ref={elementRef as React.RefObject<HTMLDivElement>}
      className={`flex flex-col items-center space-y-2 transition-all duration-700 p-3 sm:p-4 rounded-lg bg-white/50 backdrop-blur-sm border border-primary/10 shadow-sm hover:shadow-md w-full max-w-sm mx-auto ${index === 0 || index === 2 || index === 4 ? 'ml-44' : ''} ${
        isVisible 
          ? 'opacity-100 translate-y-0 scale-100' 
          : 'opacity-0 translate-y-8 scale-95'
      }`}
    >
      <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-primary transform transition-transform duration-500 hover:scale-110">
        {value}
      </div>
      <div className="flex flex-col items-center space-y-1.5">
        <p className="text-sm sm:text-base md:text-lg font-semibold text-primary-dark text-center">{label}</p>
        {description && (
          <p className="text-xs sm:text-sm text-primary-dark/70 leading-relaxed text-center">{description}</p>
        )}
      </div>
    </div>
  );
};

const KeyMetrics: React.FC = () => {
  const metrics = [
    { 
      value: '3x', 
      label: 'Higher Interview Rate',
      description: 'Three times more interview opportunities through optimized resume formatting and strategic application strategies.'
    },
    { 
      value: '200+', 
      label: 'Full time job offers since 2024',
      description: 'Over 200 professionals secured full-time positions across all industries and career levels.'
    },
    { 
      value: '100+', 
      label: 'Companies hired our clients',
      description: 'More than 100 leading companies trust our clients, including Fortune 500 companies and innovative startups.'
    },
    { 
      value: '250+', 
      label: 'Clients Served since 2025',
      description: 'We\'ve supported over 250 job seekers with personalized guidance and comprehensive job search support.'
    },
    { 
      value: '500+', 
      label: 'Hours saved per Client',
      description: 'Each client saves more than 500 hours through automated job matching and strategic guidance.'
    },
    { 
      value: '1500+', 
      label: 'Interviews secured since 2025',
      description: 'Over 1,500 interviews secured in the past year, from initial screens to final rounds.'
    },
  ];

  const { elementRef: sectionRef } = useScrollAnimation({ 
    threshold: 0.2, 
    triggerOnce: true 
  });

  const { elementRef: asideRef, isVisible: asideVisible } = useScrollAnimation({ 
    threshold: 0.1, 
    triggerOnce: true 
  });

  return (
    <section 
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="w-full py-12 sm:py-16 md:py-24 lg:py-32 bg-gradient-to-b from-white via-primary/5 to-white"
    >
      <div className="container mx-auto px-4 sm:px-6 md:px-6">
        <div className="w-full flex flex-col lg:flex-row justify-between gap-6 lg:gap-8">
          {/* Sticky Sidebar */}
          <aside 
            ref={asideRef as React.RefObject<HTMLElement>}
            className={`w-full lg:w-[28%] lg:sticky lg:top-[5vh] lg:self-start transition-all duration-1000 lg:pl-52 lg:pr-4 ${
              asideVisible 
                ? 'opacity-100 translate-y-0' 
                : 'opacity-0 translate-y-10'
            }`}
          >
            <div className="flex flex-col space-y-3 sm:space-y-4">
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter text-primary-dark flex flex-col gap-2 sm:gap-3">
                <span className="whitespace-nowrap">Stay in Control of</span>
                <span className="whitespace-nowrap">Your Job Search</span>
              </h2>
              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-primary-dark/60">
                Our approach has delivered tangible results for job seekers across industries.
              </p>
            </div>
          </aside>

          {/* Main Scrollable Content */}
          <main className="w-full lg:w-[70%] min-h-[600px]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 md:gap-6 lg:gap-6">
              {metrics.map((metric, index) => (
                <Metric key={index} value={metric.value} label={metric.label} description={metric.description} index={index} />
              ))}
            </div>
          </main>
        </div>
      </div>
    </section>
  );
};

export default KeyMetrics;
