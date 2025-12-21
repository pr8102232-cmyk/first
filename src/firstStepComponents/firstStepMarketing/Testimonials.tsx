import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  title: string;
  company: string;
  logo?: string;
  initials?: string;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    quote: "FirstStep transformed my job search completely. Within weeks of using their service, I was getting interviews from top tech companies. The personalized approach and dedicated support made all the difference.",
    author: "Sarah Chen",
    title: "Software Engineer",
    company: "Google",
    initials: "SC",
  },
  {
    id: 2,
    quote: "I was skeptical at first, but the results speak for themselves. FirstStep helped me land my dream job in data science. Their resume optimization and application tracking saved me countless hours.",
    author: "Michael Rodriguez",
    title: "Data Scientist",
    company: "Amazon",
    initials: "MR",
  },
  {
    id: 3,
    quote: "The mock interviews and career coaching were game-changers. I went from feeling lost in my job search to confidently negotiating offers. Highly recommend FirstStep to any job seeker.",
    author: "Emily Thompson",
    title: "Product Manager",
    company: "Microsoft",
    initials: "ET",
  },
  {
    id: 4,
    quote: "As an international student, finding a job in the US seemed impossible. FirstStep's team understood my situation and helped me navigate the process successfully. Now I'm working at my dream company!",
    author: "Raj Patel",
    title: "Frontend Developer",
    company: "Meta",
    initials: "RP",
  },
  {
    id: 5,
    quote: "The personalized dashboard and daily applications feature kept me organized and motivated. FirstStep's systematic approach turned my chaotic job search into a structured, successful journey.",
    author: "Jessica Williams",
    title: "UX Designer",
    company: "Apple",
    initials: "JW",
  },
];

const Testimonials: React.FC = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrevious = () => {
    setCurrentIndex((prev) => 
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  };

  const goToNext = () => {
    setCurrentIndex((prev) => 
      prev === testimonials.length - 1 ? 0 : prev + 1
    );
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section className="bg-white py-0 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-12 lg:gap-20 pt-4 pb-4">
          {/* Left Section - Title */}
          <div className="flex-shrink-0 lg:w-[280px]">
            <h2 className="text-4xl md:text-5xl font-display font-black text-slate-900 leading-[1.1] tracking-tight">
              Trusted by
              <br />
              growing
              <br />
              careers
            </h2>
          </div>

          {/* Middle Section - Testimonial Content */}
          <div className="flex-1 max-w-xl">
            {/* Quote */}
            <blockquote className="text-base md:text-lg text-slate-700 leading-relaxed mb-6">
              {currentTestimonial.quote}
            </blockquote>

            {/* Author Info */}
            <p className="font-bold text-slate-900 text-base">
              {currentTestimonial.author}, {currentTestimonial.title} at {currentTestimonial.company}
            </p>

            {/* Navigation Arrows - Centered */}
            <div className="flex items-center justify-center gap-4 mt-12">
              <button
                onClick={goToPrevious}
                className="w-12 h-12 rounded-full border-2 border-slate-900 flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all duration-200 group"
                aria-label="Previous testimonial"
              >
                <ArrowLeft className="w-5 h-5 text-slate-900 group-hover:text-white" strokeWidth={2} />
              </button>
              <button
                onClick={goToNext}
                className="w-12 h-12 rounded-full border-2 border-slate-300 flex items-center justify-center hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-all duration-200 group"
                aria-label="Next testimonial"
              >
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-white" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Right Section - Company Logo Card */}
          <div className="flex-shrink-0 hidden lg:block">
            <div className="w-64 h-64 bg-slate-100 rounded-2xl flex items-center justify-center">
              {currentTestimonial.logo ? (
                <img
                  src={currentTestimonial.logo}
                  alt={`${currentTestimonial.company} logo`}
                  className="max-w-[70%] max-h-[70%] object-contain"
                />
              ) : (
                <div className="text-center px-4">
                  <div className="w-16 h-16 bg-slate-200 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <span className="text-xl font-bold text-slate-600">
                      {currentTestimonial.initials}
                    </span>
                  </div>
                  <p className="text-xl font-bold text-slate-800 tracking-tight">
                    {currentTestimonial.company}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-12">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 md:p-12 text-center">
            <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Still got questions?
            </h3>
            <p className="text-lg text-slate-600 mb-8">
              We might have answers
            </p>
            <button
              onClick={() => navigate('/faq')}
              className="bg-[#4fb3a9] text-white font-semibold py-3 px-8 rounded-lg hover:bg-[#357a7a] transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Read FAQs
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
