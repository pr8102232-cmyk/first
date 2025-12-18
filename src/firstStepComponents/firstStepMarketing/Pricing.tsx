import React, { useState, useEffect } from 'react';
import { CheckCircle, X } from 'lucide-react';

const noCustomResumePlans = [
  {
    plan: 'Essentials',
    price: '$159',
    perDay: '~$1.6 per day',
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
    plan: 'Elite',
    price: '$249',
    perDay: '~$2.5 per day',
    description: 'Ideal for those who are actively applying and want to level up.',
    features: [
      '45+ Applications a day',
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
    plan: 'Falcon Lite',
    price: '$199',
    perDay: '~$2 per day',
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
    isPopular: false,
  },
];

const customResumePlans = [
  {
    plan: 'Falcon',
    price: '$349',
    perDay: '~$3.5 per day',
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
    price: '$449',
    perDay: '~$4.5 per day',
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
    price: '$599',
    perDay: '~$6 per day',
    description: 'All-inclusive service with unlimited revisions and dedicated concierge.',
    features: [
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
      'Project collaboration with peers',
      'Recruiter & Hiring Manager Outreach',
      'Career Strategy Session (Monthly)',
      'Unlimited Recruiter Contact Support (Only for US Clients)',
      'Early Access to beta features (Only for US Clients)',
    ],
    isPopular: false,
  },
];

// USD to INR conversion rate (approximate)
const USD_TO_INR_RATE = 84;

const Pricing: React.FC = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [resumeType, setResumeType] = useState<'custom' | 'no-custom'>('no-custom');
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [selectedPlan, setSelectedPlan] = useState<{ plan: typeof customResumePlans[0] | typeof noCustomResumePlans[0]; resumeType: 'custom' | 'no-custom' } | null>(null);

  const pricingPlansData = resumeType === 'custom' ? customResumePlans : noCustomResumePlans;

  // Convert price based on currency
  const convertPrice = (usdPrice: string): string => {
    if (currency === 'USD') return usdPrice;
    const numericPrice = parseInt(usdPrice.replace('$', ''));
    const inrPrice = Math.round(numericPrice * USD_TO_INR_RATE);
    return `₹${inrPrice.toLocaleString('en-IN')}`;
  };

  // Convert per day price based on currency
  const convertPerDay = (perDay: string): string => {
    if (currency === 'USD') return perDay;
    const match = perDay.match(/~\$(\d+\.?\d*)/);
    if (match) {
      const usdAmount = parseFloat(match[1]);
      const inrAmount = Math.round(usdAmount * USD_TO_INR_RATE);
      return `~₹${inrAmount} per day`;
    }
    return perDay;
  };

  const openFeaturesModal = (plan: typeof customResumePlans[0] | typeof noCustomResumePlans[0]) => {
    setSelectedPlan({ plan, resumeType });
  };

  const closeFeaturesModal = () => {
    setSelectedPlan(null);
  };

  useEffect(() => {
    // Check for dark mode preference
    const htmlElement = document.documentElement;
    if (isDarkMode) {
      htmlElement.classList.add('dark');
    } else {
      htmlElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    // Close modal when resume type changes
    setSelectedPlan(null);
  }, [resumeType]);


  return (
    <section
      id="pricing"
      className="bg-background-light dark:bg-background-dark text-slate-800 dark:text-slate-200 font-sans transition-colors duration-300 min-h-screen flex flex-col items-center py-12 px-4"
    >
      <div className="text-center max-w-3xl mx-auto mb-10">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 dark:text-white mb-4">
          Plans & Pricing
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Simple, transparent pricing. Choose the plan that's right for your career journey.
        </p>
      </div>

      {/* Currency Toggle */}
      <div className="flex justify-center mb-6">
        <div className="flex items-center gap-3 bg-white dark:bg-card-dark rounded-full px-4 py-2 shadow-sm border border-slate-200 dark:border-slate-700">
          <span className={`text-sm font-medium transition-colors ${currency === 'USD' ? 'text-primary' : 'text-slate-400'}`}>
            USD ($)
          </span>
          <button
            onClick={() => setCurrency(currency === 'USD' ? 'INR' : 'USD')}
            className="relative w-14 h-7 bg-slate-200 dark:bg-slate-600 rounded-full transition-colors duration-300 focus:outline-none"
          >
            <span
              className={`absolute top-0.5 w-6 h-6 bg-primary rounded-full shadow-md transition-transform duration-300 flex items-center justify-center text-white text-xs font-bold ${
                currency === 'INR' ? 'translate-x-7' : 'translate-x-0.5'
              }`}
            >
              {currency === 'USD' ? '$' : '₹'}
            </span>
          </button>
          <span className={`text-sm font-medium transition-colors ${currency === 'INR' ? 'text-primary' : 'text-slate-400'}`}>
            INR (₹)
          </span>
        </div>
      </div>

      {/* Resume Type Toggle */}
      <div className="flex justify-center mb-12">
        <div className="bg-white dark:bg-card-dark rounded-full p-1 flex shadow-sm border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setResumeType('no-custom')}
            className={`px-6 py-2 rounded-full transition-colors font-medium text-sm ${
              resumeType === 'no-custom'
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            No Custom Resume
          </button>
          <button
            onClick={() => setResumeType('custom')}
            className={`px-6 py-2 rounded-full transition-colors font-medium text-sm ${
              resumeType === 'custom'
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Custom Resume
          </button>
        </div>
      </div>

      <div className="w-full max-w-7xl bg-surface-light dark:bg-surface-dark border border-primary/20 dark:border-primary/10 rounded-2xl p-6 md:p-12 relative">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
          {pricingPlansData.map((plan) => {
            const isHighlighted = plan.isPopular;
            const displayedFeatures = plan.features.slice(0, 4);
            const hasBadge = plan.plan === 'Premium' || plan.plan === 'Elite' || plan.plan === 'Premium Plus';
            
            return (
              <div
                key={`${resumeType}-${plan.plan}`}
                className={`group rounded-xl p-6 shadow-soft flex flex-col border transition-all duration-300 w-full max-w-[340px] relative ${
                  hasBadge ? 'overflow-visible mt-4' : 'overflow-hidden'
                } ${
                  isHighlighted
                    ? 'bg-primary transform md:-translate-y-3 md:scale-[1.03] relative border-primary-dark shadow-xl'
                    : 'bg-card-light dark:bg-card-dark border-slate-100 dark:border-slate-700 hover:shadow-card'
                }`}
              >
                {/* Split Reveal Overlay - Left Side */}
                <div
                  className={`absolute top-0 left-0 bottom-0 w-0 transition-all duration-700 ease-out origin-left ${
                    isHighlighted
                      ? 'bg-gradient-to-r from-white/20 via-white/10 to-transparent'
                      : 'bg-gradient-to-r from-primary/20 via-primary/10 to-transparent'
                  } group-hover:w-1/2`}
                />
                {/* Split Reveal Overlay - Right Side */}
                <div
                  className={`absolute top-0 right-0 bottom-0 w-0 transition-all duration-700 ease-out delay-200 origin-right ${
                    isHighlighted
                      ? 'bg-gradient-to-l from-white/20 via-white/10 to-transparent'
                      : 'bg-gradient-to-l from-primary/20 via-primary/10 to-transparent'
                  } group-hover:w-1/2`}
                />
                {/* Badge positioned outside the card at the top */}
                {(() => {
                  const isPopular = plan.plan === 'Premium' || plan.plan === 'Elite';
                  const isGradOffer = plan.plan === 'Premium Plus' || plan.plan === 'Premium';
                  if (!isPopular && !isGradOffer) return null;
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

                  {/* Default/Collapsed View */}
                  <div className="flex flex-col">
                      <div className={`mb-2 ${isHighlighted ? 'text-white' : ''}`}>
                        <h3 className={`text-xl font-bold mb-1 ${isHighlighted ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                          {plan.plan}
                        </h3>
                        <div className="flex items-baseline">
                          <span className={`text-3xl font-bold ${isHighlighted ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                            {convertPrice(plan.price)}
                          </span>
                          <span
                            className={`ml-1 text-xs font-medium ${
                              isHighlighted ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            / 100 days
                          </span>
                        </div>
                        {plan.perDay && (
                          <p className={`text-xs mt-0.5 ${isHighlighted ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'}`}>
                            {convertPerDay(plan.perDay)}
                          </p>
                        )}
                      </div>

                      <p
                        className={`text-sm mb-3 leading-snug ${
                          isHighlighted ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {plan.description}
                      </p>

                      <ul className="pr-2 space-y-2 mb-0">
                        {displayedFeatures.map((feature, featureIndex) => (
                          <li
                            key={featureIndex}
                            className={`flex items-start text-sm leading-snug ${
                              isHighlighted ? 'text-white' : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <CheckCircle
                              className={`mr-1.5 mt-0.5 shrink-0 w-4 h-4 ${
                                isHighlighted ? 'text-white/80' : 'text-primary'
                              }`}
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-col mt-4">
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            openFeaturesModal(plan);
                          }}
                          className={`text-center text-sm font-medium transition-all cursor-pointer mb-1 ${
                            isHighlighted
                              ? 'text-white/90 hover:text-white border-b border-transparent hover:border-white/50'
                              : 'text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-primary border-b border-transparent hover:border-primary'
                          }`}
                        >
                          See All Features
                        </a>
                        <button
                          className={`w-full font-medium py-2 rounded-lg transition-colors shadow-md text-sm ${
                            isHighlighted
                              ? 'bg-white text-primary hover:bg-gray-50 font-bold'
                              : 'bg-primary hover:bg-primary-dark text-white'
                          }`}
                        >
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

      {/* Full Page Features Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-[9999] bg-white dark:bg-slate-900">
          {/* Modal Content - Full Screen with Left/Right Split */}
          <div className="h-screen w-full flex flex-col md:flex-row overflow-hidden">
            {/* Left Section - Plan Info */}
            <div className="relative flex flex-col justify-between p-8 md:p-12 w-full md:w-[45%] h-full bg-primary text-white">
              {/* Plan Info Content */}
              <div className="flex-1 flex flex-col pt-4">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    <h2 className="text-4xl md:text-5xl font-bold text-white">
                      {selectedPlan.plan.plan}
                    </h2>
                    {/* Badge Component - Beside plan name */}
                    {(() => {
                      const isPopular = selectedPlan.plan.plan === 'Premium' || selectedPlan.plan.plan === 'Falcon';
                      const isFeatured = selectedPlan.plan.plan === 'Premium Plus' || selectedPlan.plan.plan === 'Premium';
                      return (isPopular || isFeatured) && (
                        <div className="flex gap-2">
                          {isPopular && (
                            <div className="bg-yellow-400 text-gray-900 px-4 sm:px-5 py-2 text-sm sm:text-base font-semibold rounded-full shadow-md whitespace-nowrap">
                              Popular 🔥
                            </div>
                          )}
                          {isFeatured && (
                            <div className="bg-yellow-400 text-gray-900 px-4 sm:px-5 py-2 text-sm sm:text-base font-semibold rounded-full shadow-md whitespace-nowrap">
                              Grad Offer 🎓
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex items-baseline mb-2">
                    <span className="text-4xl md:text-5xl font-bold text-white">
                      {convertPrice(selectedPlan.plan.price)}
                    </span>
                    <span className="ml-2 text-sm font-medium text-white/80">
                      / 100 days
                    </span>
                  </div>
                  {selectedPlan.plan.perDay && (
                    <p className="text-sm text-white/80">
                      {convertPerDay(selectedPlan.plan.perDay)}
                    </p>
                  )}
                </div>

                <p className="text-base md:text-lg leading-relaxed mb-8 text-white/90">
                  {selectedPlan.plan.description}
                </p>
              </div>

              {/* Get Started Button */}
              <div className="mt-auto pt-4">
                <button
                  className="w-full font-medium py-3 rounded-lg transition-colors shadow-md text-base bg-white text-primary hover:bg-gray-50 font-bold"
                >
                  Get Started
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="w-px hidden md:block bg-white/30" />

            {/* Right Section - Features */}
            <div className="relative flex-1 overflow-y-auto p-8 md:p-12 bg-white dark:bg-card-dark h-full">
              {/* Close Button - Positioned at top right */}
              <button
                onClick={closeFeaturesModal}
                className="absolute top-6 right-6 p-2 rounded-full transition-colors z-20 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
              
              <h3 className={`text-2xl font-semibold mb-6 text-slate-900 dark:text-white`}>
                All Features Included:
              </h3>
              <ul className="space-y-3">
                {selectedPlan.plan.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start text-base text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle
                      className={`mr-3 mt-0.5 shrink-0 w-5 h-5 text-primary`}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Pricing;