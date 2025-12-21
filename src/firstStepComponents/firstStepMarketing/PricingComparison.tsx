import React, { useState } from 'react';
import { Check, Info } from 'lucide-react';

// Currency configuration
const CURRENCY_CONFIG = {
  USD: { symbol: '$', name: 'USD', flag: '🇺🇸' },
  INR: { symbol: '₹', name: 'INR', flag: '🇮🇳' },
  CAD: { symbol: 'C$', name: 'CAD', flag: '🇨🇦' },
  AUD: { symbol: 'A$', name: 'AUD', flag: '🇦🇺' },
};

type CurrencyType = keyof typeof CURRENCY_CONFIG;
type PlanName = 'Essentials' | 'Elite' | 'Falcon Lite' | 'Falcon' | 'Premium' | 'Premium Plus';

interface Feature {
  name: string;
  tooltip?: string;
  values: Record<PlanName, string | boolean>;
}

interface FeatureCategory {
  category: string;
  features: Feature[];
}

// INR conversion rate from USD
const USD_TO_INR_RATE = 84;

// All plans data
const allPlans = [
  {
    name: 'Essentials',
    category: 'No Custom Resume',
    prices: { USD: 159, CAD: 249, AUD: 249 },
    color: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-900',
  },
  {
    name: 'Falcon Lite',
    category: 'No Custom Resume',
    prices: { USD: 199, CAD: 299, AUD: 299 },
    color: 'bg-teal-50',
    borderColor: 'border-teal-200',
    textColor: 'text-teal-900',
  },
  {
    name: 'Elite',
    category: 'No Custom Resume',
    prices: { USD: 249, CAD: 349, AUD: 399 },
    color: 'bg-purple-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-900',
    isPopular: true,
  },
  {
    name: 'Falcon',
    category: 'Custom Resume',
    prices: { USD: 349, CAD: 499, AUD: 499 },
    color: 'bg-orange-50',
    borderColor: 'border-orange-200',
    textColor: 'text-orange-900',
  },
  {
    name: 'Premium',
    category: 'Custom Resume',
    prices: { USD: 449, CAD: 599, AUD: 649 },
    color: 'bg-primary/10',
    borderColor: 'border-primary',
    textColor: 'text-primary',
    isPopular: true,
  },
  {
    name: 'Premium Plus',
    category: 'Custom Resume',
    prices: { USD: 599, CAD: 799, AUD: 899 },
    color: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    textColor: 'text-indigo-900',
  },
];

// Feature categories and their features
const featureCategories: FeatureCategory[] = [
  {
    category: 'Core Application Features',
    features: [
      {
        name: 'Daily Applications',
        values: {
          'Essentials': '25+',
          'Elite': '45+',
          'Falcon Lite': '999 for 100 days',
          'Falcon': '999 for 100 days',
          'Premium': '30+',
          'Premium Plus': '30+',
        },
      },
      {
        name: 'Job Titles or Categories',
        values: {
          'Essentials': '1',
          'Elite': '3',
          'Falcon Lite': '3',
          'Falcon': 'Unlimited',
          'Premium': 'Unlimited',
          'Premium Plus': 'Unlimited',
        },
      },
      {
        name: 'Resume Editing for Each Application',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
      {
        name: 'On Demand Job Application',
        values: {
          'Essentials': true,
          'Elite': true,
          'Falcon Lite': true,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
    ],
  },
  {
    category: 'Dashboard & Tools',
    features: [
      {
        name: 'FirstStep\'s Personalised Dashboard',
        values: {
          'Essentials': true,
          'Elite': true,
          'Falcon Lite': true,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
      {
        name: 'ATS Score for Resume',
        values: {
          'Essentials': false,
          'Elite': true,
          'Falcon Lite': true,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
    ],
  },
  {
    category: 'Support & Guidance',
    features: [
      {
        name: 'Dedicated Human Application Expert',
        values: {
          'Essentials': true,
          'Elite': true,
          'Falcon Lite': true,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
      {
        name: 'Interview Prep & Learning Center',
        values: {
          'Essentials': 'Limited Access',
          'Elite': 'Limited Access',
          'Falcon Lite': 'Limited Access',
          'Falcon': 'Full Access',
          'Premium': 'Full Access',
          'Premium Plus': 'Full Access',
        },
      },
      {
        name: 'Whatsapp/Slack Channel',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
    ],
  },
  {
    category: 'Interview & Career Development',
    features: [
      {
        name: '45 min Mock Interview with Industry Professional',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
      {
        name: 'LinkedIn Optimization Workshop',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
      {
        name: 'Career Strategy Session',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': false,
          'Premium Plus': 'Monthly',
        },
      },
    ],
  },
  {
    category: 'Advanced Features',
    features: [
      {
        name: 'Location Targeted Job Search',
        tooltip: 'Only for US & Canada Clients',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': true,
          'Premium': true,
          'Premium Plus': true,
        },
      },
      {
        name: 'Recruiter Contact Support',
        tooltip: 'Only for US Clients',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': 'Limited (5/week)',
          'Premium Plus': 'Unlimited',
        },
      },
      {
        name: 'Early Access to Beta Features',
        tooltip: 'Only for US Clients',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': true,
          'Premium Plus': true,
        },
      },
    ],
  },
  {
    category: 'Premium Plus Exclusive',
    features: [
      {
        name: 'Personalized Website',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': false,
          'Premium Plus': true,
        },
      },
      {
        name: 'Access to 2k+ FirstStep Recruiter Database',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': false,
          'Premium Plus': true,
        },
      },
      {
        name: 'Project Collaboration with Peers',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': false,
          'Premium Plus': true,
        },
      },
      {
        name: 'Managed GitHub',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': false,
          'Premium Plus': true,
        },
      },
      {
        name: 'Recruiter & Hiring Manager Outreach',
        values: {
          'Essentials': false,
          'Elite': false,
          'Falcon Lite': false,
          'Falcon': false,
          'Premium': false,
          'Premium Plus': true,
        },
      },
    ],
  },
];

const PricingComparison: React.FC = () => {
  const [currency, setCurrency] = useState<CurrencyType>('USD');
  const [selectedPlanForMobile, setSelectedPlanForMobile] = useState('Premium');
  const [isExpanded, setIsExpanded] = useState(false);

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

  // Calculate total applications for a plan
  const getTotalApplications = (planName: PlanName): string => {
    const dailyApps = featureCategories[0].features[0].values[planName];
    if (typeof dailyApps === 'string') {
      if (dailyApps.includes('999')) {
        return '999 jobs';
      }
      // Extract number from "25+" or "30+" format
      const match = dailyApps.match(/(\d+)\+/);
      if (match) {
        const daily = parseInt(match[1]);
        const total = daily * 80;
        if (total >= 1000) {
          const kValue = (total / 1000).toFixed(1);
          return `~${kValue}k jobs`;
        }
        return `~${total} jobs`;
      }
    }
    return '';
  };

  // Render feature value
  const renderFeatureValue = (value: any) => {
    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-5 h-5 text-slate-700 mx-auto" strokeWidth={2.5} />
      ) : (
        <span className="text-slate-300 text-center block">—</span>
      );
    }
    return <span className="text-sm font-medium text-slate-700 text-center block">{value}</span>;
  };

  return (
    <section
      id="pricing-comparison"
      className="bg-white text-slate-800 font-sans pt-20 pb-8 px-4"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">
            Compare All Plans
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
            Find the perfect plan for your career journey. Compare features across all our plans side-by-side.
          </p>
          
          {/* Currency Toggle */}
          <div className="flex justify-center">
            <div className="bg-slate-100 rounded-lg p-1 inline-flex gap-1">
              <button
                onClick={() => setCurrency('USD')}
                className={`px-4 py-2 rounded-md transition-all duration-200 font-medium text-sm flex items-center gap-1.5 ${
                  currency === 'USD'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🇺🇸</span>
                <span className="font-semibold">USD</span>
              </button>
              <button
                onClick={() => setCurrency('CAD')}
                className={`px-4 py-2 rounded-md transition-all duration-200 font-medium text-sm flex items-center gap-1.5 ${
                  currency === 'CAD'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🇨🇦</span>
                <span className="font-semibold">CAD</span>
              </button>
              <button
                onClick={() => setCurrency('AUD')}
                className={`px-4 py-2 rounded-md transition-all duration-200 font-medium text-sm flex items-center gap-1.5 ${
                  currency === 'AUD'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🇦🇺</span>
                <span className="font-semibold">AUD</span>
              </button>
              <button
                onClick={() => setCurrency('INR')}
                className={`px-4 py-2 rounded-md transition-all duration-200 font-medium text-sm flex items-center gap-1.5 ${
                  currency === 'INR'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🇮🇳</span>
                <span className="font-semibold">INR</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop View - Full Comparison Table */}
        <div className="hidden lg:block overflow-x-auto">
          <div className="bg-white rounded-xl border border-[#4fb3a9]/30 overflow-hidden shadow-md">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-[#4fb3a9]/20 via-[#4fb3a9]/15 to-[#4fb3a9]/20 border-b border-[#4fb3a9]/30">
                  <th className="py-6 px-6 text-left font-semibold text-sm text-[#023345] sticky left-0 z-10 w-1/4 bg-gradient-to-r from-[#4fb3a9]/20 to-[#4fb3a9]/15">
                    Features
                  </th>
                  {allPlans.map((plan) => (
                    <th
                      key={plan.name}
                      className="py-6 px-4 text-center font-normal relative border-l border-[#4fb3a9]/20"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <div className="text-lg font-bold text-[#023345]">
                          {plan.name}
                        </div>
                        <div className="text-xs text-[#4fb3a9] font-medium">
                          {plan.category}
                        </div>
                        <div className="text-3xl font-bold text-[#023345] leading-none mt-1">
                          {getPrice(plan.prices)}
                        </div>
                        <div className="text-xs text-slate-600">
                          / 100 days
                        </div>
                        <div className="text-xs font-medium text-[#4fb3a9] mt-1">
                          {getTotalApplications(plan.name as PlanName)}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {featureCategories.map((category, categoryIndex) => {
                  // Hide categories after Dashboard & Tools when collapsed
                  if (!isExpanded && categoryIndex >= 2) {
                    return null;
                  }
                  
                  return (
                    <React.Fragment key={categoryIndex}>
                      {/* Category Header */}
                      <tr className="bg-gradient-to-r from-[#4fb3a9]/15 to-[#4fb3a9]/10 border-b border-[#4fb3a9]/20">
                        <td
                          colSpan={allPlans.length + 1}
                          className="py-3 px-6 font-semibold text-[#023345] text-xs uppercase tracking-wider"
                        >
                          {category.category}
                        </td>
                      </tr>
                      {/* Features in Category */}
                      {category.features.map((feature, featureIndex) => {
                        // When collapsed, hide "ATS Score for Resume" from Dashboard & Tools category
                        const isATSScore = feature.name === 'ATS Score for Resume';
                        if (!isExpanded && categoryIndex === 1 && isATSScore) {
                          return null;
                        }
                        
                        // Check if this is "FirstStep's Personalised Dashboard" and table is collapsed
                        const isDashboardFeature = feature.name === "FirstStep's Personalised Dashboard";
                        const shouldShowSeeMore = !isExpanded && isDashboardFeature && categoryIndex === 1;
                        
                        return (
                          <React.Fragment key={featureIndex}>
                            <tr
                              className="border-b border-slate-100 hover:bg-[#4fb3a9]/8 transition-colors"
                            >
                              <td className="py-4 px-6 text-sm text-slate-700 sticky left-0 bg-white z-10">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{feature.name}</span>
                                  {feature.tooltip && (
                                    <div className="group relative">
                                      <Info className="w-4 h-4 text-[#4fb3a9] cursor-help" />
                                      <div className="absolute left-0 top-6 hidden group-hover:block bg-[#357a7a] text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap z-20 shadow-xl">
                                        {feature.tooltip}
                                        <div className="absolute -top-1 left-4 w-2 h-2 bg-[#357a7a] transform rotate-45"></div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </td>
                              {allPlans.map((plan) => (
                                <td
                                  key={plan.name}
                                  className="py-4 px-4 text-center border-l border-slate-100 bg-white"
                                >
                                  {renderFeatureValue(feature.values[plan.name as PlanName])}
                                </td>
                              ))}
                            </tr>
                            {/* See More Button Row - After FirstStep's Personalised Dashboard */}
                            {shouldShowSeeMore && (
                              <tr className="border-b border-slate-200">
                                <td colSpan={allPlans.length + 1} className="py-4 px-6 text-center">
                                  <button
                                    onClick={() => setIsExpanded(true)}
                                    className="bg-[#4fb3a9] text-white font-medium py-2 px-6 rounded-lg hover:bg-[#357a7a] transition-all duration-200 shadow-md hover:shadow-lg"
                                  >
                                    See More
                                  </button>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
                {/* See Less Button - When Expanded */}
                {isExpanded && (
                  <tr className="border-b border-slate-200">
                    <td colSpan={allPlans.length + 1} className="py-4 px-6 text-center">
                      <button
                        onClick={() => setIsExpanded(false)}
                        className="bg-slate-200 text-slate-700 font-medium py-2 px-6 rounded-lg hover:bg-slate-300 transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        See Less
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile/Tablet View - Plan Selector + Feature List */}
        <div className="lg:hidden">
          {/* Plan Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-3">
              Select a plan to view details:
            </label>
            <select
              value={selectedPlanForMobile}
              onChange={(e) => setSelectedPlanForMobile(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 font-medium focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            >
              {allPlans.map((plan) => (
                <option key={plan.name} value={plan.name}>
                  {plan.name} - {getPrice(plan.prices)} ({plan.category})
                </option>
              ))}
            </select>
          </div>

          {/* Selected Plan Details */}
          {(() => {
            const selectedPlan = allPlans.find((p) => p.name === selectedPlanForMobile);
            if (!selectedPlan) return null;

            return (
              <div className="bg-white rounded-xl border border-[#4fb3a9]/30 overflow-hidden shadow-md">
                {/* Plan Header */}
                <div className="bg-gradient-to-r from-[#4fb3a9]/20 to-[#4fb3a9]/15 py-8 px-6 text-center border-b border-[#4fb3a9]/30">
                  <h3 className="text-2xl font-bold mb-2 text-[#023345]">{selectedPlan.name}</h3>
                  <p className="text-sm text-[#4fb3a9] font-medium mb-4">{selectedPlan.category}</p>
                  <div className="text-4xl font-bold mb-1 text-[#023345]">{getPrice(selectedPlan.prices)}</div>
                  <div className="text-sm text-slate-600">/ 100 days</div>
                  <div className="text-sm font-medium text-[#4fb3a9] mt-1">
                    {getTotalApplications(selectedPlan.name as PlanName)}
                  </div>
                </div>

                {/* Features List */}
                <div className="p-6">
                  {featureCategories.map((category, categoryIndex) => (
                    <div key={categoryIndex} className="mb-6 last:mb-0">
                      <h4 className="text-xs font-semibold text-[#023345] uppercase tracking-wider mb-3 pb-2 border-b border-[#4fb3a9]/30">
                        {category.category}
                      </h4>
                      <div className="space-y-2">
                        {category.features.map((feature, featureIndex) => (
                          <div
                            key={featureIndex}
                            className="flex items-start justify-between py-2.5 border-b border-slate-100 last:border-0 hover:bg-[#4fb3a9]/8 transition-colors px-2 rounded"
                          >
                            <div className="flex items-center gap-2 flex-1">
                              <span className="text-sm text-slate-700 font-medium">{feature.name}</span>
                              {feature.tooltip && (
                                <div className="group relative">
                                  <Info className="w-4 h-4 text-[#4fb3a9] cursor-help" />
                                  <div className="absolute left-0 top-6 hidden group-hover:block bg-[#357a7a] text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap z-20 shadow-xl">
                                    {feature.tooltip}
                                    <div className="absolute -top-1 left-4 w-2 h-2 bg-[#357a7a] transform rotate-45"></div>
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="ml-4 flex-shrink-0">
                              {renderFeatureValue(feature.values[selectedPlan.name as PlanName])}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Compare Another Plan Button */}
          <div className="mt-4 text-center">
            <p className="text-sm text-slate-500">
              Select a different plan from the dropdown to compare
            </p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center bg-gradient-to-br from-[#4fb3a9]/15 via-[#4fb3a9]/10 to-[#4fb3a9]/5 rounded-xl p-8 border border-[#4fb3a9]/30">
          <h3 className="text-2xl md:text-3xl font-bold text-[#023345] mb-3">
            Still not sure which plan is right for you?
          </h3>
          <p className="text-slate-600 mb-6 max-w-2xl mx-auto">
            Our team is here to help you choose the perfect plan for your career goals. Get in touch with us today!
          </p>
          <button className="bg-[#4fb3a9] text-white font-semibold py-3 px-8 rounded-lg hover:bg-[#357a7a] transition-all duration-200 shadow-md hover:shadow-lg">
            Contact Our Team
          </button>
        </div>
      </div>
    </section>
  );
};

export default PricingComparison;

