import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, X } from 'lucide-react';

// Currency configuration
const CURRENCY_CONFIG = {
  USD: { symbol: '$', name: 'USD', flag: '🇺🇸' },
  INR: { symbol: '₹', name: 'INR', flag: '🇮🇳' },
  CAD: { symbol: 'C$', name: 'CAD', flag: '🇨🇦' },
  AUD: { symbol: 'A$', name: 'AUD', flag: '🇦🇺' },
};

type CurrencyType = keyof typeof CURRENCY_CONFIG;

// INR conversion rate from USD
const USD_TO_INR_RATE = 84;

const noCustomResumePlans = [
  {
    plan: 'Essentials',
    prices: { USD: 159, CAD: 249, AUD: 249 },
    description: 'Perfect for getting started with your job search journey.',
    features: [
      '25+ Applications a day',
      "FirstStep's Personalised Dashboard.",
      '1 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      'Interview Prep & Learning center (Limited Access)',
    ],
    isPopular: false,
  },
  {
    plan: 'Falcon Lite',
    prices: { USD: 199, CAD: 299, AUD: 299 },
    description: 'Great value with 999 jobs for 100 days of comprehensive support.',
    features: [
      '999 jobs for 100 days',
      "FirstStep's Personalised Dashboard.",
      '3 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      'ATS score for resume',
      'Interview Prep & Learning center (Limited Access)',
    ],
    isPopular: true,
  },
  {
    plan: 'Elite',
    prices: { USD: 249, CAD: 349, AUD: 399 },
    description: 'Ideal for those who are actively applying and want to level up.',
    features: [
      'Everything in Essentials and',
      '45+ Applications a day',
      '3 Job Title or Category',
      'ATS score for resume',
    ],
    fullFeatures: [
      '45+ Applications a day',
      "FirstStep's Personalised Dashboard.",
      '3 Job Title or Category',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      'ATS score for resume',
      'Interview Prep & Learning center (Limited Access)',
    ],
    isPopular: false,
  },
];

const customResumePlans = [
  {
    plan: 'Falcon',
    prices: { USD: 349, CAD: 499, AUD: 499 },
    description: 'Comprehensive job search with resume editing for each application.',
    features: [
      '999 jobs for 100 days',
      'Resume Editing for Each Application',
      "FirstStep's Personalised Dashboard.",
      'No Limit on Job titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      '45 min Mock Interview with industry professional',
      'LinkedIn Optimization Workshop',
      'Location targeted Job search (Only for US & Canada Clients)',
      'Whatsapp/Slack Channel',
      'Interview Prep & Learning center',
    ],
    isPopular: false,
  },
  {
    plan: 'Premium',
    prices: { USD: 449, CAD: 599, AUD: 649 },
    description: 'The ultimate package for a comprehensive job search strategy with dedicated support.',
    features: [
      '30+ Applications a day',
      'Resume Editing for Each Application',
      'No Limit on Job titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      '45 min Mock Interview with industry professional',
      'LinkedIn Optimization Workshop',
      'Location targeted Job search (Only for US & Canada Clients)',
      'Whatsapp/Slack Channel',
      'Interview Prep & Learning center',
      'Recruiter Contact Support (Limited 5 per week) (Only for US Clients)',
      'Early Access to beta features (Only for US Clients)',
    ],
    isPopular: true,
  },
  {
    plan: 'Premium Plus',
    prices: { USD: 599, CAD: 799, AUD: 899 },
    description: 'All-inclusive service with unlimited revisions and dedicated concierge.',
    features: [
      'Everything in Premium and',
      'Personalized website',
      'Access to 2k+ FirstStep Recruiter Database',
      'Recruiter & Hiring Manager Outreach',
      'Project collaboration with peers',
      'Managed GitHub',
      
      'Career Strategy Session (Monthly)',
      'Unlimited Recruiter Contact Support (Only for US Clients)',
      'Early Access to beta features (Only for US Clients)',
    ],
    fullFeatures: [
      '30+ Applications a day',
      'Resume Editing for Each Application',
      'No Limit on Job titles or Categories',
      'Dedicated Human Application Expert',
      'On Demand Job application',
      '45 min Mock Interview with industry professional',
      'LinkedIn Optimization Workshop',
      'Location targeted Job search (Only for US Clients)',
      'Whatsapp/Slack Channel',
      'Interview Prep & Learning center',
      'Personalized website',
      'Access to 2k+ FirstStep Recruiter Database',
      'Recruiter & Hiring Manager Outreach',
      'Managed GitHub',
      'Project collaboration with peers',
      'Career Strategy Session (Monthly)',
      'Unlimited Recruiter Contact Support (Only for US Clients)',
      'Early Access to beta features (Only for US Clients)',
    ],
    isPopular: false,
  },
];

const Pricing: React.FC = () => {
  const [resumeType, setResumeType] = useState<'custom' | 'no-custom'>('no-custom');
  const [currency, setCurrency] = useState<CurrencyType>('USD');
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  
  const noCustomRef = useRef<HTMLDivElement>(null);
  const customRef = useRef<HTMLDivElement>(null);

  // Auto-toggle based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (!noCustomRef.current || !customRef.current) return;
      
      const customRect = customRef.current.getBoundingClientRect();
      const viewportMiddle = window.innerHeight / 2;
      
      // If custom section top is above viewport middle, show custom
      if (customRect.top <= viewportMiddle && customRect.bottom > viewportMiddle) {
        setResumeType('custom');
      } else {
        // Otherwise show no-custom
        setResumeType('no-custom');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Get price based on currency
  const getPrice = (prices: { USD: number; CAD: number; AUD: number }): string => {
    const { symbol } = CURRENCY_CONFIG[currency];
    if (currency === 'INR') {
      const inrPrice = Math.round(prices.USD * USD_TO_INR_RATE);
      return `${symbol}${inrPrice.toLocaleString('en-IN')}`;
    }
    const price = prices[currency as 'USD' | 'CAD' | 'AUD'];
    return `${symbol}${price}`;
  };

  // Get per day price based on currency
  const getPerDay = (prices: { USD: number; CAD: number; AUD: number }): string => {
    const { symbol } = CURRENCY_CONFIG[currency];
    let price: number;
    if (currency === 'INR') {
      price = Math.round(prices.USD * USD_TO_INR_RATE);
    } else {
      price = prices[currency as 'USD' | 'CAD' | 'AUD'];
    }
    const perDay = (price / 100).toFixed(1);
    return `~${symbol}${perDay} per day`;
  };

  // Calculate total applications for a plan
  const getTotalApplications = (features: string[]): string => {
    // Find the daily applications feature
    const dailyAppsFeature = features.find(f => 
      f.toLowerCase().includes('applications a day') || 
      f.toLowerCase().includes('jobs for 100 days')
    );
    
    if (!dailyAppsFeature) return '';
    
    // Check if it's "999 for 100 days" format
    if (dailyAppsFeature.includes('999')) {
      return '999 jobs';
    }
    
    // Extract number from "25+ Applications a day" or "30+ Applications a day" format
    const match = dailyAppsFeature.match(/(\d+)\+/);
    if (match) {
      const daily = parseInt(match[1]);
      const total = daily * 80;
      if (total >= 1000) {
        const kValue = (total / 1000).toFixed(1);
        return `~${kValue}k jobs`;
      }
      return `~${total} jobs`;
    }
    
    return '';
  };

  const toggleCardExpand = (planName: string) => {
    setExpandedCard(expandedCard === planName ? null : planName);
  };

  useEffect(() => {
    // Force light mode - remove dark class if browser theme adds it
    const htmlElement = document.documentElement;
    htmlElement.classList.remove('dark');
    
    // Monitor for changes and remove dark class if added
    const observer = new MutationObserver(() => {
      if (htmlElement.classList.contains('dark')) {
        htmlElement.classList.remove('dark');
      }
    });
    
    observer.observe(htmlElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Close expanded card when resume type changes
    setExpandedCard(null);
  }, [resumeType]);


  return (
    <section
      id="pricing"
      className="bg-background-light dark:bg-background-dark text-slate-800 dark:text-slate-200 font-sans transition-colors duration-300 min-h-screen flex flex-col items-center pt-4 pb-12 px-4"
    >
      <div className="text-center max-w-3xl mx-auto mb-10">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">
          Plans & Pricing
        </h1>
        <p className="text-lg text-slate-600">
          Simple, transparent pricing. Choose the plan that's right for your career journey.
        </p>
      </div>

      {/* Sticky Container - Toggle + Custom Resume Section together */}
      <div className="sticky top-16 z-30 w-full flex flex-col items-center pb-[250px]">
        {/* Resume Type Toggle + Currency Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6 py-2 bg-background-light/90 backdrop-blur-sm w-full">
          {/* Resume Type Toggle */}
          <div className="bg-white rounded-full p-1 flex shadow-sm border border-slate-200">
            <button
              onClick={() => {
                setResumeType('custom');
                customRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`px-4 sm:px-6 py-2 rounded-full transition-colors font-medium text-sm ${
                resumeType === 'custom'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Custom Resume
            </button>
            <button
              onClick={() => {
                setResumeType('no-custom');
                noCustomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={`px-4 sm:px-6 py-2 rounded-full transition-colors font-medium text-sm ${
                resumeType === 'no-custom'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              No Custom Resume
            </button>
          </div>

          {/* Currency Toggle - Horizontal */}
          <div className="bg-white rounded-full p-1 flex shadow-sm border border-slate-200">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-3 py-2 rounded-full transition-all duration-300 font-medium text-xs sm:text-sm flex items-center gap-1 ${
                currency === 'USD'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🇺🇸</span>
              <span className="font-semibold">$</span>
            </button>
            <button
              onClick={() => setCurrency('CAD')}
              className={`px-3 py-2 rounded-full transition-all duration-300 font-medium text-xs sm:text-sm flex items-center gap-1 ${
                currency === 'CAD'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🇨🇦</span>
              <span className="font-semibold">C$</span>
            </button>
            <button
              onClick={() => setCurrency('AUD')}
              className={`px-3 py-2 rounded-full transition-all duration-300 font-medium text-xs sm:text-sm flex items-center gap-1 ${
                currency === 'AUD'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🇦🇺</span>
              <span className="font-semibold">A$</span>
            </button>
            <button
              onClick={() => setCurrency('INR')}
              className={`px-3 py-2 rounded-full transition-all duration-300 font-medium text-xs sm:text-sm flex items-center gap-1 ${
                currency === 'INR'
                  ? 'bg-primary text-white shadow-md'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>🇮🇳</span>
              <span className="font-semibold">₹</span>
            </button>
          </div>
        </div>

        {/* Custom Resume Section */}
        <div ref={customRef} className="w-full max-w-7xl bg-white border border-primary/20 rounded-2xl p-6 md:p-12 relative scroll-mt-32 shadow-lg">
          {/* Container-level Overlay for Custom Resume */}
          {expandedCard?.startsWith('custom-') && (() => {
            const selectedPlanName = expandedCard.replace('custom-', '');
            const selectedPlan = customResumePlans.find(p => p.plan === selectedPlanName);
            if (!selectedPlan) return null;
            const allFeatures = (selectedPlan as any).fullFeatures || selectedPlan.features;
            const isPopular = selectedPlan.plan === 'Premium';
            const isGradOffer = selectedPlan.plan === 'Premium Plus' || selectedPlan.plan === 'Premium';
            const isPremiumPlus = selectedPlan.plan === 'Premium Plus';
            
            return (
              <div className={`absolute inset-0 z-50 bg-white rounded-2xl p-6 md:p-12 ${isPremiumPlus ? '' : 'overflow-y-auto'}`}>
                <button
                  onClick={() => setExpandedCard(null)}
                  className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
                
                <div className="max-w-6xl mx-auto">
                  <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-stretch">
                    {/* Left Column - Pricing Details */}
                    <div className={`flex-shrink-0 lg:w-1/2 rounded-xl p-6 flex flex-col ${isPopular ? 'bg-primary' : 'bg-white'}`}>
                      <div className="flex items-center gap-3 mb-4 flex-wrap">
                        <h3 className={`text-3xl font-bold ${isPopular ? 'text-white' : 'text-slate-900'}`}>{selectedPlan.plan}</h3>
                        {isPopular && (
                          <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                            Popular 🔥
                          </span>
                        )}
                        {isGradOffer && (
                          <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                            Grad Offer 🎓
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-baseline mb-2">
                        <span className={`text-4xl font-bold ${isPopular ? 'text-white' : 'text-slate-900'}`}>{getPrice(selectedPlan.prices)}</span>
                        <span className={`ml-2 text-sm ${isPopular ? 'text-white/80' : 'text-slate-500'}`}>/ 100 days</span>
                      </div>
                      <p className={`text-sm mb-1 ${isPopular ? 'text-white/80' : 'text-slate-400'}`}>{getPerDay(selectedPlan.prices)}</p>
                      <p className={`text-sm font-medium mb-6 ${isPopular ? 'text-white/90' : 'text-primary'}`}>
                        {getTotalApplications(allFeatures)}
                      </p>
                      
                      <p className={`mb-8 leading-relaxed ${isPopular ? 'text-white/90' : 'text-slate-600'}`}>{selectedPlan.description}</p>
                      
                      <div className="mt-auto">
                        <button className={`w-auto px-8 font-medium py-3 rounded-lg transition-colors shadow-md ${isPopular ? 'bg-white text-primary hover:bg-gray-50' : 'bg-primary hover:bg-primary-dark text-white'}`}>
                          Get Started
                        </button>
                      </div>
                    </div>
                    
                    {/* Right Column - Features List */}
                    <div className="flex-1 lg:w-1/2 -mt-4">
                      <h4 className="text-lg font-semibold mb-4 text-slate-900">All Features Included:</h4>
                      <ul className={isPremiumPlus ? "grid grid-cols-2 gap-x-6 gap-y-3" : "space-y-3"}>
                        {allFeatures.map((feature: string, idx: number) => (
                          <li key={idx} className="flex items-start text-sm text-slate-700">
                            <CheckCircle className="mr-3 mt-0.5 shrink-0 w-5 h-5 text-primary" />
                            <span className="leading-relaxed">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
          
          <h3 className="text-2xl font-bold text-center mb-8 text-slate-900">Custom Resume Plans</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
            {customResumePlans.map((plan) => {
              const isHighlighted = plan.isPopular;
              const displayedFeatures = plan.features.slice(0, 4);
              const hasBadge = plan.plan === 'Premium' || plan.plan === 'Premium Plus';
              
              return (
                <div
                  key={`custom-${plan.plan}`}
                  className={`group rounded-xl p-6 shadow-soft flex flex-col border transition-all duration-300 w-full max-w-[340px] relative ${
                    hasBadge ? 'overflow-visible mt-4' : 'overflow-hidden'
                  } ${
                    isHighlighted
                      ? 'bg-primary transform md:-translate-y-3 md:scale-[1.03] relative border-primary-dark shadow-xl'
                      : 'bg-white border-slate-100 hover:shadow-card'
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 bottom-0 w-0 transition-all duration-700 ease-out origin-left ${
                      isHighlighted
                        ? 'bg-gradient-to-r from-white/20 via-white/10 to-transparent'
                        : 'bg-gradient-to-r from-primary/20 via-primary/10 to-transparent'
                    } group-hover:w-1/2`}
                  />
                  <div
                    className={`absolute top-0 right-0 bottom-0 w-0 transition-all duration-700 ease-out delay-200 origin-right ${
                      isHighlighted
                        ? 'bg-gradient-to-l from-white/20 via-white/10 to-transparent'
                        : 'bg-gradient-to-l from-primary/20 via-primary/10 to-transparent'
                    } group-hover:w-1/2`}
                  />
                  {(() => {
                    const isPopular = plan.plan === 'Premium';
                    const isGradOffer = plan.plan === 'Premium Plus' || plan.plan === 'Premium';
                    if (!hasBadge) return null;
                    return (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20 flex gap-2">
                        {isPopular && (
                          <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                            Popular 🔥
                          </span>
                        )}
                        {isGradOffer && (
                          <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                            Grad Offer 🎓
                          </span>
                        )}
                      </div>
                    );
                  })()}
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex flex-col">
                      <div className={`mb-2 ${isHighlighted ? 'text-white' : ''}`}>
                        <h3 className={`text-xl font-bold mb-1 ${isHighlighted ? 'text-white' : 'text-slate-900'}`}>
                          {plan.plan}
                        </h3>
                        <div className="flex items-baseline">
                          <span className={`text-3xl font-bold ${isHighlighted ? 'text-white' : 'text-slate-900'}`}>
                            {getPrice(plan.prices)}
                          </span>
                          <span className={`ml-1 text-xs font-medium ${isHighlighted ? 'text-white/80' : 'text-slate-500'}`}>
                            / 100 days
                          </span>
                        </div>
                        <p className={`text-xs mt-0.5 ${isHighlighted ? 'text-white/80' : 'text-slate-400'}`}>
                          {getPerDay(plan.prices)}
                        </p>
                        <p className={`text-xs mt-0.5 font-medium ${isHighlighted ? 'text-white/90' : 'text-primary'}`}>
                          {getTotalApplications((plan as any).fullFeatures || plan.features)}
                        </p>
                      </div>
                      <p className={`text-sm mb-3 leading-snug ${isHighlighted ? 'text-white/90' : 'text-slate-600'}`}>
                        {plan.description}
                      </p>
                      <ul className="pr-2 space-y-2 mb-0">
                        {displayedFeatures.map((feature, featureIndex) => (
                          <li key={featureIndex} className={`flex items-start text-sm leading-snug ${isHighlighted ? 'text-white' : 'text-slate-700'}`}>
                            <CheckCircle className={`mr-1.5 mt-0.5 shrink-0 w-4 h-4 ${isHighlighted ? 'text-white/80' : 'text-primary'}`} />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-col mt-4">
                        <a
                          href="#"
                          onClick={(e) => { e.preventDefault(); toggleCardExpand(`custom-${plan.plan}`); }}
                          className={`text-center text-sm font-medium transition-all cursor-pointer mb-1 ${
                            isHighlighted ? 'text-white/90 hover:text-white' : 'text-slate-600 hover:text-primary'
                          }`}
                        >
                          See All Features
                        </a>
                        <button className={`w-full font-medium py-2 rounded-lg transition-colors shadow-md text-sm ${
                          isHighlighted ? 'bg-white text-primary hover:bg-gray-50 font-bold' : 'bg-primary hover:bg-primary-dark text-white'
                        }`}>
                          Get Started
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* No Custom Resume Section - Overlaps 50% of Custom Resume */}
      <div ref={noCustomRef} className="w-full max-w-7xl bg-white border border-primary/20 rounded-2xl p-6 md:p-12 relative z-40 -mt-[280px] shadow-2xl scroll-mt-32">
        {/* Container-level Overlay for No Custom Resume */}
        {expandedCard?.startsWith('no-custom-') && (() => {
          const selectedPlanName = expandedCard.replace('no-custom-', '');
          const selectedPlan = noCustomResumePlans.find(p => p.plan === selectedPlanName);
          if (!selectedPlan) return null;
          const allFeatures = (selectedPlan as any).fullFeatures || selectedPlan.features;
          
          return (
            <div className="absolute inset-0 z-40 bg-white rounded-2xl p-6 md:p-12 overflow-y-auto">
              <button
                onClick={() => setExpandedCard(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-600"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="max-w-6xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-stretch">
                  {/* Left Column - Pricing Details */}
                  <div className={`flex-shrink-0 lg:w-1/2 rounded-xl p-6 flex flex-col ${selectedPlan.isPopular ? 'bg-primary' : 'bg-white'}`}>
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className={`text-3xl font-bold ${selectedPlan.isPopular ? 'text-white' : 'text-slate-900'}`}>{selectedPlan.plan}</h3>
                      {selectedPlan.plan === 'Elite' && (
                        <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                          Popular 🔥
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-baseline mb-2">
                      <span className={`text-4xl font-bold ${selectedPlan.isPopular ? 'text-white' : 'text-slate-900'}`}>{getPrice(selectedPlan.prices)}</span>
                      <span className={`ml-2 text-sm ${selectedPlan.isPopular ? 'text-white/80' : 'text-slate-500'}`}>/ 100 days</span>
                    </div>
                    <p className={`text-sm mb-1 ${selectedPlan.isPopular ? 'text-white/80' : 'text-slate-400'}`}>{getPerDay(selectedPlan.prices)}</p>
                    <p className={`text-sm font-medium mb-6 ${selectedPlan.isPopular ? 'text-white/90' : 'text-primary'}`}>
                      {getTotalApplications(allFeatures)}
                    </p>
                    
                    <p className={`mb-8 leading-relaxed ${selectedPlan.isPopular ? 'text-white/90' : 'text-slate-600'}`}>{selectedPlan.description}</p>
                    
                    <div className="mt-auto">
                      <button className={`w-auto px-8 font-medium py-3 rounded-lg transition-colors shadow-md ${selectedPlan.isPopular ? 'bg-white text-primary hover:bg-gray-50' : 'bg-primary hover:bg-primary-dark text-white'}`}>
                        Get Started
                      </button>
                    </div>
                  </div>
                  
                  {/* Right Column - Features List */}
                  <div className="flex-1 lg:w-1/2 -mt-4">
                    <h4 className="text-lg font-semibold mb-4 text-slate-900">All Features Included:</h4>
                    <ul className="space-y-3">
                      {allFeatures.map((feature: string, idx: number) => (
                        <li key={idx} className="flex items-start text-sm text-slate-700">
                          <CheckCircle className="mr-3 mt-0.5 shrink-0 w-5 h-5 text-primary" />
                          <span className="leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
        
        <h3 className="text-2xl font-bold text-center mb-8 text-slate-900">No Custom Resume Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
          {noCustomResumePlans.map((plan) => {
              const isHighlighted = plan.isPopular;
              const displayedFeatures = plan.features.slice(0, 4);
              const hasBadge = plan.plan === 'Elite';
              
              return (
                <div
                  key={`no-custom-${plan.plan}`}
                  className={`group rounded-xl p-6 shadow-soft flex flex-col border transition-all duration-300 w-full max-w-[340px] relative ${
                    hasBadge ? 'overflow-visible mt-4' : 'overflow-hidden'
                  } ${
                    isHighlighted
                      ? 'bg-primary transform md:-translate-y-3 md:scale-[1.03] relative border-primary-dark shadow-xl'
                      : 'bg-white border-slate-100 hover:shadow-card'
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 bottom-0 w-0 transition-all duration-700 ease-out origin-left ${
                      isHighlighted
                        ? 'bg-gradient-to-r from-white/20 via-white/10 to-transparent'
                        : 'bg-gradient-to-r from-primary/20 via-primary/10 to-transparent'
                    } group-hover:w-1/2`}
                  />
                  <div
                    className={`absolute top-0 right-0 bottom-0 w-0 transition-all duration-700 ease-out delay-200 origin-right ${
                      isHighlighted
                        ? 'bg-gradient-to-l from-white/20 via-white/10 to-transparent'
                        : 'bg-gradient-to-l from-primary/20 via-primary/10 to-transparent'
                    } group-hover:w-1/2`}
                  />
                  
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex flex-col">
                      <div className={`mb-2 ${isHighlighted ? 'text-white' : ''}`}>
                        <h3 className={`text-xl font-bold mb-1 ${isHighlighted ? 'text-white' : 'text-slate-900'}`}>
                          {plan.plan}
                        </h3>
                        <div className="flex items-baseline">
                          <span className={`text-3xl font-bold ${isHighlighted ? 'text-white' : 'text-slate-900'}`}>
                            {getPrice(plan.prices)}
                          </span>
                          <span className={`ml-1 text-xs font-medium ${isHighlighted ? 'text-white/80' : 'text-slate-500'}`}>
                            / 100 days
                          </span>
                        </div>
                        <p className={`text-xs mt-0.5 ${isHighlighted ? 'text-white/80' : 'text-slate-400'}`}>
                          {getPerDay(plan.prices)}
                        </p>
                        <p className={`text-xs mt-0.5 font-medium ${isHighlighted ? 'text-white/90' : 'text-primary'}`}>
                          {getTotalApplications((plan as any).fullFeatures || plan.features)}
                        </p>
                      </div>
                      <p className={`text-sm mb-3 leading-snug ${isHighlighted ? 'text-white/90' : 'text-slate-600'}`}>
                        {plan.description}
                      </p>
                      <ul className="pr-2 space-y-2 mb-0">
                        {displayedFeatures.map((feature, featureIndex) => (
                          <li key={featureIndex} className={`flex items-start text-sm leading-snug ${isHighlighted ? 'text-white' : 'text-slate-700'}`}>
                            <CheckCircle className={`mr-1.5 mt-0.5 shrink-0 w-4 h-4 ${isHighlighted ? 'text-white/80' : 'text-primary'}`} />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-col mt-4">
                        <a
                          href="#"
                          onClick={(e) => { e.preventDefault(); toggleCardExpand(`no-custom-${plan.plan}`); }}
                          className={`text-center text-sm font-medium transition-all cursor-pointer mb-1 ${
                            isHighlighted ? 'text-white/90 hover:text-white' : 'text-slate-600 hover:text-primary'
                          }`}
                        >
                          See All Features
                        </a>
                        <button className={`w-full font-medium py-2 rounded-lg transition-colors shadow-md text-sm ${
                          isHighlighted ? 'bg-white text-primary hover:bg-gray-50 font-bold' : 'bg-primary hover:bg-primary-dark text-white'
                        }`}>
                          Get Started
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

    </section>
  );
};

export default Pricing;