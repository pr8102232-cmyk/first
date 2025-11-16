import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useMediaQuery } from 'react-responsive';

const pricingPlans = [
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
    isFeatured: false,
    isPopular: false,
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
    isFeatured: true,
    isPopular: true,
  },
];

const PricingCard = ({
  plan,
  priceUSD,
  priceINR,
  perDayPriceUSD,
  perDayPriceINR,
  userType,
  features,
  isFeatured,
  isPopular,
  isExpanded,
  onToggle,
  currency,
}: {
  plan: string;
  priceUSD: string;
  priceINR: string;
  perDayPriceUSD: string;
  perDayPriceINR: string;
  userType: string;
  features: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  currency: 'USD' | 'INR';
}) => {
  const displayedFeatures = isExpanded ? features : features.slice(0, 2);
  const currentPrice = currency === 'USD' ? priceUSD : priceINR;
  const currentPerDayPrice = currency === 'USD' ? perDayPriceUSD : perDayPriceINR;

  return (
    <div
      className={`relative p-6 sm:p-8 rounded-lg flex flex-col h-full ${
        isFeatured ? 'bg-primary text-white' : 'bg-white shadow-lg text-primary-dark'
      }`}
    >
      {(isPopular || isFeatured) && (
        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 flex gap-2">
          {isPopular && (
            <div className="bg-yellow-400 text-gray-900 px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full shadow-md whitespace-nowrap">
              Popular 🔥
            </div>
          )}
          {isFeatured && (
            <div className="bg-yellow-400 text-gray-900 px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full shadow-md whitespace-nowrap">
              Grad Offer 🎓
            </div>
          )}
        </div>
      )}
      <h3 className="text-xl sm:text-2xl font-bold">{plan}</h3>
      <div className="flex items-baseline mt-4 flex-wrap">
        <p className={`text-3xl sm:text-4xl font-bold ${isFeatured ? 'text-white' : 'text-primary-dark'}`}>{currentPrice}</p>
        <p className={`ml-2 text-xs sm:text-sm ${isFeatured ? 'text-white/80' : 'text-primary-dark/60'}`}>for 100 days</p>
      </div>
      <p className={`text-xs sm:text-sm ${isFeatured ? 'text-white/80' : 'text-primary-dark/60'}`}>{currentPerDayPrice}</p>
      <p className={`mt-4 text-xs sm:text-sm ${isFeatured ? 'text-white/80' : 'text-primary-dark/60'}`}>{userType}</p>

      <ul className="mt-4 sm:mt-6 space-y-3 sm:space-y-4 flex-grow">
        {displayedFeatures.map((feature, index) => (
          <li key={index} className="flex items-start">
            <Check className={`w-5 h-5 sm:w-6 sm:h-6 mr-2 shrink-0 mt-0.5 ${isFeatured ? 'text-white' : 'text-primary'}`} />
            <span className="text-sm sm:text-base">{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={onToggle}
        className={`w-full mt-4 sm:mt-6 rounded-xl sm:rounded-2xl py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base font-light tracking-tight border border-transparent transition-colors ${
          isFeatured
            ? 'bg-white text-primary hover:bg-primary-dark hover:text-white'
            : 'bg-primary text-white hover:bg-primary/90'
        }`}
      >
        {isExpanded ? 'Show Less' : 'Learn More'}
      </button>
    </div>
  );
};

const Pricing: React.FC = () => {
  const [expandedStates, setExpandedStates] = useState(pricingPlans.map(() => false));
  const isDesktop = useMediaQuery({ query: '(min-width: 768px)' });
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');

  const handleToggle = (index: number) => {
    if (isDesktop) {
      const isAnyCardExpanded = expandedStates.some((state) => state);
      setExpandedStates(pricingPlans.map(() => !isAnyCardExpanded));
    } else {
      const newExpandedStates = [...expandedStates];
      newExpandedStates[index] = !newExpandedStates[index];
      setExpandedStates(newExpandedStates);
    }
  };

  const handleCurrencyChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrency(event.target.checked ? 'INR' : 'USD');
  };

  return (
    <section id="pricing" className="w-full py-8 sm:py-12 md:py-24 lg:py-32">
      <div className="container mx-auto px-4 sm:px-6 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter text-primary-dark px-4 sm:px-0">Plans & Pricing</h2>
          <p className="max-w-[900px] text-sm sm:text-base md:text-xl text-primary-dark/60 px-4 sm:px-0">
            Simple, transparent pricing. Choose the plan that's right for you.
          </p>

          {/* Currency Toggle Switch */}
          <div className="flex items-center space-x-3 mt-2 sm:mt-4">
            <span className={`text-xs sm:text-sm font-medium ${currency === 'USD' ? 'text-primary-dark' : 'text-primary-dark/60'}`}>
              USD
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={currency === 'INR'}
                onChange={handleCurrencyChange}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
            <span className={`text-xs sm:text-sm font-medium ${currency === 'INR' ? 'text-primary-dark' : 'text-primary-dark/60'}`}>
              INR
            </span>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-6 sm:gap-8 md:gap-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 text-left">
          {pricingPlans.map((p, index) => (
            <PricingCard
              key={p.plan}
              plan={p.plan}
              priceUSD={p.priceUSD}
              priceINR={p.priceINR}
              perDayPriceUSD={p.perDayPriceUSD}
              perDayPriceINR={p.perDayPriceINR}
              userType={p.userType}
              features={p.features}
              isFeatured={p.isFeatured}
              isPopular={p.isPopular}
              isExpanded={expandedStates[index]}
              onToggle={() => handleToggle(index)}
              currency={currency}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
