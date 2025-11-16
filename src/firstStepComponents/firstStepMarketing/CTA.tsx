import React from 'react';

const CTA: React.FC = () => {
  return (
    <section className="w-full pt-12 sm:pt-16 md:pt-24 lg:pt-32 pb-12 sm:pb-16 md:pb-20 bg-primary-dark text-white">
      <div className="container max-w-5xl mx-auto px-4 sm:px-6 md:px-6 text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter mb-3 sm:mb-4 px-4 sm:px-0">
          Ready to Land Your Dream Job?
        </h2>
        <p className="max-w-[600px] mx-auto text-sm sm:text-base md:text-lg lg:text-xl text-white/80 mb-6 sm:mb-8 px-4 sm:px-0">
          Stop waiting for opportunities to come to you. Take the FirstStep with us and actively shape your career path.
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-3 sm:gap-0 px-4 sm:px-0 max-w-md sm:max-w-none mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="w-full sm:max-w-[300px] bg-white text-black sm:rounded-r-none rounded-lg sm:rounded-l-lg border-2 border-white focus:outline-none focus:border-white px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base placeholder:text-black/60"
          />
          <button
            onClick={() => {
              const pricingSection = document.getElementById('pricing');
              if (pricingSection) {
                pricingSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="bg-primary text-white sm:rounded-l-none rounded-lg sm:rounded-r-lg px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base font-normal tracking-tight border border-transparent hover:bg-primary/90 transition-colors"
          >
            Get Started Now
          </button>
        </div>
      </div>
    </section>
  );
};

export default CTA;
