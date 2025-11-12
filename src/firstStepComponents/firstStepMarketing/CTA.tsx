import React from 'react';

const CTA: React.FC = () => {
  return (
    <section className="w-full pt-12 md:pt-24 lg:pt-32 bg-primary-dark text-white">
      <div className="container max-w-5xl mx-auto px-4 md:px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl mb-4">
          Ready to Land Your Dream Job?
        </h2>
        <p className="max-w-[600px] mx-auto text-white/80 md:text-xl mb-8">
          Stop waiting for opportunities to come to you. Take the FirstStep with us and actively shape your career path.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-0 max-w-[500px] mx-auto">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 max-w-full sm:max-w-[300px] bg-white text-black rounded-l-2xl sm:rounded-r-none rounded-r-2xl sm:rounded-l-2xl border-2 border-white focus:outline-none focus:border-white px-4 py-3 text-base placeholder:text-black/60"
          />
          <button
            onClick={() => {
              const pricingSection = document.getElementById('pricing');
              if (pricingSection) {
                pricingSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="bg-primary text-white rounded-r-2xl sm:rounded-l-none rounded-l-2xl sm:rounded-r-2xl px-6 py-3 text-base font-normal tracking-tight border border-transparent hover:bg-primary/90 transition-colors"
          >
            Get Started Now
          </button>
        </div>
      </div>
    </section>
  );
};

export default CTA;
