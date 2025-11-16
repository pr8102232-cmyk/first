import React from 'react';

const StepCard = ({ number, title, description }: { number: string; title: string; description: string }) => (
  <div className="flex flex-col items-start space-y-3 sm:space-y-4">
    <div className="flex items-center space-x-3 sm:space-x-4">
      <div className="text-4xl sm:text-5xl font-bold text-primary/40">{number}</div>
      <h3 className="text-xl sm:text-2xl font-bold">{title}</h3>
    </div>
    <p className="text-sm sm:text-base text-white/70">{description}</p>
  </div>
);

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

  return (
    <section id="howitworks" className="w-full py-12 sm:py-16 md:py-24 lg:py-32 bg-primary-dark text-white">
      <div className="container mx-auto px-4 sm:px-6 md:px-8">
        <div className="flex flex-col items-center justify-center space-y-3 sm:space-y-4 text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter">How It Works</h2>
          <p className="max-w-[900px] text-sm sm:text-base md:text-lg lg:text-xl text-white/70 px-4 sm:px-0">
            A clear path from where you are to where you want to be.
          </p>
          <p className="max-w-[900px] text-primary text-xl sm:text-2xl md:text-2xl lg:text-2xl xl:text-2xl font-bold px-4 sm:px-0">
            Talk ➞ Plan ➞ Apply ➞ Succeed
          </p>
        </div>
        <div className="mx-auto grid max-w-7xl items-start gap-8 sm:gap-10 md:gap-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 text-left">
          {steps.map((step) => (
            <StepCard key={step.number} number={step.number} title={step.title} description={step.description} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
