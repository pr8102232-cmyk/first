import React, { useState } from 'react';
import { Check, Star } from 'lucide-react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

// Updated Order: Essentials (Left), Elite (Center), Premium (Right)
const pricingPlansData = [
  {
    plan: 'Essentials',
    priceUSD: '$159',
    priceINR: '₹13,399',
    perDayPriceUSD: '~$1.5 per day',
    perDayPriceINR: '~₹133 per day',
    userType: 'Perfect for getting started with your job search.',
    features: [
      '25+ Applications a Day',
      '1 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job Application',
    ],
    isFeatured: false,
    isPopular: false,
  },
  {
    plan: 'Elite',
    priceUSD: '$210',
    priceINR: '₹18,399',
    perDayPriceUSD: '~$2 per day',
    perDayPriceINR: '~₹183 per day',
    userType: 'Ideal for those who are actively applying and wanna level up.',
    features: [
      '45+ Applications a Day',
      '3 Job Titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job Application',
      'ATS score for Resume',
      'Round the clock support',
    ],
    isFeatured: true, // Center Card - Highlighted
    isPopular: true,
  },
  {
    plan: 'Premium',
    priceUSD: '$410',
    priceINR: '₹35,999',
    perDayPriceUSD: '~$4 per day',
    perDayPriceINR: '~₹359 per day',
    userType: 'The ultimate package for a comprehensive job search strategy.',
    features: [
      'Resume Editing for each Application',
      '30+ Tailored Applications a Day (US Timings)',
      'No Limit on Job Titles or Categories',
      'Human Application Expert and a Career Coach',
      'On Demand Job Application',
      'ATS score for each Resume',
      'Round the clock support',
      '45min mock Interview',
      'LinkedIn Optimization Workshop',
      'Targeted Location Job Search',
      'Recruiter Outreach *',
    ],
    isFeatured: false,
    isPopular: false,
  },
];

const PhoneMockup = ({
  children,
  index,
}: {
  children: React.ReactNode;
  isHighlighted: boolean;
  index: number;
}) => {
  const { elementRef, isVisible } = useScrollAnimation({
    threshold: 0.2,
    triggerOnce: false,
    delay: index * 100,
  });

  // Check if this is the Premium card (index 2)
  const isPremium = index === 2;

  // Calculate Z-Index Class
  const getZIndexClass = () => {
    if (!isVisible) {
      return index === 1 ? 'z-20' : 'z-10';
    }
    if (index === 1) return 'z-40';
    return 'z-30';
  };

  const getTransformStyle = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;

    if (isMobile) {
      if (!isVisible) return 'translateY(40px) scale(0.95)';
      return 'translateY(0px) scale(1)';
    }

    // Desktop
    if (!isVisible) {
      // Stacked Position
      if (index === 1) {
        return 'translateX(0px) translateY(0px) rotate(0deg) scale(1)';
      }
      const xOffset = index === 0 ? -6 : 6;
      return `translateX(${xOffset}px) translateY(0px) rotate(0deg) scale(0.95)`;
    } else {
      // Fanned Position 
      // Left: Standard
      if (index === 0) {
        return 'translateX(-400px) translateY(10px) rotate(-2deg) scale(1)';
      }
      // Center: Standard
      if (index === 1) {
        return 'translateX(0px) translateY(0px) rotate(0deg) scale(1.05)';
      }
      // Right (Premium): Pushed further right to accommodate wider width (450px)
      return 'translateX(480px) translateY(10px) rotate(2deg) scale(1)';
    }
  };

  return (
    <div
      ref={elementRef as React.RefObject<HTMLDivElement>}
      // Apply different max-width for Premium card (450px) vs others (350px)
      className={`lg:absolute w-full ${isPremium ? 'max-w-[450px]' : 'max-w-[350px]'} mx-auto transition-all duration-700 ease-out will-change-transform ${getZIndexClass()}`}
      style={{
        transform: getTransformStyle(),
        opacity: isVisible || (index === 1 && !isVisible) ? 1 : 0.7,
      }}
    >
      <div className="relative bg-gray-900 rounded-[2.5rem] p-3 shadow-2xl h-auto select-none transition-all duration-500 ease-in-out">
        <div className="bg-white rounded-[2rem] overflow-hidden flex flex-col border-[5px] border-gray-900 transition-all duration-500 ease-in-out">
          {/* Status Bar */}
          <div className="bg-gray-900 h-8 flex items-center justify-center relative shrink-0">
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-36 h-5 bg-gray-900 rounded-b-3xl"></div>
            <div className="absolute top-1 left-5 text-white text-[10px] font-semibold">9:41</div>
            <div className="absolute top-1 right-5 flex gap-1.5">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
          </div>
          <div className="bg-gray-50 flex-grow">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

const PricingCard = ({
  plan,
  badge,
  price,
  secondaryPrice,
  description,
  features,
  isHighlighted,
  currency,
  isExpanded,
  onToggleExpand,
}: {
  plan: string;
  badge: React.ReactNode | null;
  price: string;
  secondaryPrice: string;
  description: string;
  features: string[];
  isHighlighted: boolean;
  currency: 'USD' | 'INR';
  isExpanded: boolean;
  onToggleExpand: () => void;
}) => {
  const displayedFeatures = isExpanded ? features : features.slice(0, 2);

  return (
    <div className="flex flex-col h-auto transition-all duration-500 ease-in-out">
      <div className="p-4 pb-6 flex-grow flex flex-col">
        <div className={`flex-grow relative rounded-3xl p-5 shadow-sm border flex flex-col transition-colors duration-300
          ${isHighlighted
            ? 'bg-gradient-to-b from-primary to-primary-dark text-white border-transparent shadow-xl'
            : 'bg-white text-gray-800 border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className={`text-2xl font-bold ${isHighlighted ? 'text-white' : 'text-gray-800'}`}>{plan}</h3>
              {badge && (
                <div className="px-3 py-0.5 rounded-full text-xs font-bold bg-yellow-400 text-gray-900 shadow-sm flex items-center gap-1">
                  {badge}
                </div>
              )}
            </div>
            {isHighlighted && <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-pulse"></div>}
          </div>

          <div className="mb-4">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-4xl font-bold">{price}</span>
              <span className={`text-sm font-medium ${isHighlighted ? 'text-white/80' : 'text-gray-500'}`}>/ 100 days</span>
            </div>
            <p className={`text-sm font-medium ${isHighlighted ? 'text-white/90' : 'text-gray-600'}`}>{secondaryPrice}</p>
          </div>

          <p className={`text-sm mb-6 leading-relaxed font-medium ${isHighlighted ? 'text-white/90' : 'text-gray-600'}`}>
            {description}
          </p>

          <div className={`h-px w-full mb-5 ${isHighlighted ? 'bg-white/20' : 'bg-gray-100'}`}></div>

          <ul className="space-y-3 mb-6 transition-all duration-500 ease-in-out">
            {displayedFeatures.map((feature, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <div className={`mt-0.5 p-0.5 rounded-full shrink-0 ${isHighlighted ? 'bg-white/20' : 'bg-green-100'}`}>
                  <Check className={`w-4 h-4 ${isHighlighted ? 'text-white' : 'text-green-600'}`} />
                </div>
                <span className={`text-sm font-medium leading-tight ${isHighlighted ? 'text-white/90' : 'text-gray-700'}`}>
                  {feature}
                </span>
              </li>
            ))}
            {!isExpanded && features.length > 2 && (
              <li className={`text-sm italic pl-7 opacity-70 ${isHighlighted ? 'text-white' : 'text-gray-500'}`}>
                + {features.length - 2} more features
              </li>
            )}
          </ul>

          <div className="mt-auto pt-4">
            <button
              onClick={onToggleExpand}
              className={`w-full py-3 rounded-xl font-semibold text-base transition-all duration-200 active:scale-95 ${isHighlighted
                  ? 'bg-white text-primary hover:bg-gray-50 shadow-lg'
                  : 'bg-primary text-white hover:bg-primary-dark shadow-md'
                }`}
            >
              {isExpanded ? 'Show Less' : 'Learn More'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Pricing: React.FC = () => {
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [areCardsExpanded, setAreCardsExpanded] = useState(false);
  const { elementRef: sectionRef } = useScrollAnimation({
    threshold: 0.1,
    triggerOnce: true,
  });

  const handleCurrencyChange = () => {
    setCurrency((prev) => (prev === 'USD' ? 'INR' : 'USD'));
  };

  const handleToggleExpand = () => {
    setAreCardsExpanded((prev) => !prev);
  }

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="pricing"
      className="w-full py-12 sm:py-16 md:py-24 bg-gray-50 overflow-hidden"
    >
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <h2 className="text-3xl sm:text-headers md:text-5xl font-bold tracking-tight text-gray-900">
            Plans & Pricing
          </h2>
          <p className="max-w-[600px] text-gray-500 md:text-lg">
            Simple, transparent pricing. Choose the plan that's right for you.
          </p>

          <div
            onClick={handleCurrencyChange}
            className="flex items-center p-1 bg-white border border-gray-200 rounded-full shadow-sm cursor-pointer select-none transition-all hover:border-gray-300"
          >
            <div className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${currency === 'USD' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:text-gray-900'
              }`}>
              USD
            </div>
            <div className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${currency === 'INR' ? 'bg-gray-900 text-white shadow-md' : 'text-gray-500 hover:text-gray-900'
              }`}>
              INR
            </div>
          </div>
        </div>

        {/* Stack/Fan Layout Container with Adjusted Height */}
        <div className="relative mx-auto max-w-[1400px] flex flex-col gap-8 lg:block lg:h-[850px] lg:flex-none">
          {/* Center Anchor for Desktop */}
          <div className="hidden lg:flex items-center justify-center h-full w-full relative">
            {pricingPlansData.map((plan, index) => {
              let badge = null;
              if (plan.isPopular) badge = <><span className="mr-1">🔥</span> Popular</>;
              return (
                <PhoneMockup key={plan.plan} isHighlighted={plan.isFeatured} index={index}>
                  <PricingCard
                    plan={plan.plan}
                    badge={badge}
                    price={currency === 'USD' ? plan.priceUSD : plan.priceINR}
                    secondaryPrice={currency === 'USD' ? plan.perDayPriceUSD : plan.perDayPriceINR}
                    description={plan.userType}
                    features={plan.features}
                    isHighlighted={plan.isFeatured}
                    currency={currency}
                    isExpanded={areCardsExpanded}
                    onToggleExpand={handleToggleExpand}
                  />
                </PhoneMockup>
              );
            })}
          </div>

          {/* Mobile View (Simple Stack) */}
          <div className="flex flex-col gap-8 lg:hidden">
            {pricingPlansData.map((plan, index) => {
              let badge = null;
              if (plan.isPopular) badge = <><span className="mr-1">🔥</span> Popular</>;
              return (
                <PhoneMockup key={plan.plan} isHighlighted={plan.isFeatured} index={index}>
                  <PricingCard
                    plan={plan.plan}
                    badge={badge}
                    price={currency === 'USD' ? plan.priceUSD : plan.priceINR}
                    secondaryPrice={currency === 'USD' ? plan.perDayPriceUSD : plan.perDayPriceINR}
                    description={plan.userType}
                    features={plan.features}
                    isHighlighted={plan.isFeatured}
                    currency={currency}
                    isExpanded={areCardsExpanded}
                    onToggleExpand={handleToggleExpand}
                  />
                </PhoneMockup>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
