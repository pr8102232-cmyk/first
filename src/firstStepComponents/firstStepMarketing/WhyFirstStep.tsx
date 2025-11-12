import React from 'react';

const StepCard = ({ title, description, index }: { title: string; description: string; index: number }) => {
  const isEven = (index + 1) % 2 === 0;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-12 ${
        isEven ? 'bg-primary lg:bg-white/5' : 'bg-white/5 border-1 border-primary/50 lg:border-none'
      }`}
    >
      <div className="relative">
        <h3 className="text-2xl font-semibold text-white">{title}</h3>
        <p className="mt-4 text-white/70">{description}</p>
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
  return (
    <section id="whyfirststep" className="w-full py-20 md:py-32 lg:py-40 bg-primary-dark text-white">
      <div className="container mx-auto px-7 md:px-6">
        <div className="mb-16 text-center md:text-left">
          <h2 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
            Why FirstStep?
          </h2>
          <p className="max-w-[900px] text-white/70 md:text-xl/relaxed mt-4">
            We provide you with the tools and support to land your dream job faster.
          </p>
        </div>
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-3">
          {steps.map((step, index) => (
            <StepCard key={index} index={index} title={step.title} description={step.description} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyFirstStep;
