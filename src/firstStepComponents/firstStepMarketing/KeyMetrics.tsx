import React from 'react';

const Metric = ({ value, label }: { value: string; label: string }) => (
  <div className="flex flex-col items-center space-y-2">
    <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-primary">{value}</div>
    <p className="text-xs sm:text-sm md:text-base text-primary-dark/80 text-center px-2">{label}</p>
  </div>
);

const KeyMetrics: React.FC = () => {
  const metrics = [
    { value: '3x', label: 'Higher Interview Rate' },
    { value: '200+', label: 'Full time job offers since 2024' },
    { value: '100+', label: 'Companies hired our clients' },
    { value: '250+', label: 'Clients Served since 2025' },
    { value: '500+', label: 'Hours saved per Client' },
    { value: '1500+', label: 'Interviews secured since 2025' },
  ];

  return (
    <section className="w-full py-12 sm:py-16 md:py-24 lg:py-32 bg-white">
      <div className="container mx-auto px-4 sm:px-6 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-3 sm:space-y-4 text-center mb-8 sm:mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter text-primary-dark px-4 sm:px-0">
            Not just Promises, Real Results
          </h2>
          <p className="max-w-[900px] text-sm sm:text-base md:text-lg lg:text-xl text-primary-dark/60 px-4 sm:px-0">
            Our approach has delivered tangible results for job seekers across industries.
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-6 sm:gap-8 md:gap-10 lg:gap-12 grid-cols-2 sm:grid-cols-3 text-center">
          {metrics.map((metric, index) => (
            <Metric key={index} value={metric.value} label={metric.label} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default KeyMetrics;
