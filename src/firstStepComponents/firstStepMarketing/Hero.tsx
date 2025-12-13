import React, { useState, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import { useScrollAnimation } from './hooks/useScrollAnimation';

const Hero: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    comments: '',
  });
  const [errors, setErrors] = useState({
    email: '',
    phone: '',
  });
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [dashboardState, setDashboardState] = useState(0);
  const { elementRef: heroRef, isVisible: heroVisible } = useScrollAnimation({ threshold: 0.2, triggerOnce: true });
  const { elementRef: formRef, isVisible: formVisible } = useScrollAnimation({ threshold: 0.3, triggerOnce: true, delay: 200 });
  
  // Dashboard animation states
  useEffect(() => {
    if (!heroVisible) return;
    
    const interval = setInterval(() => {
      setDashboardState((prev) => (prev + 1) % 4);
    }, 2000);
    
    return () => clearInterval(interval);
  }, [heroVisible]);

  const validateEmail = (email: string) => {
    if (!email) return 'Email is required.';
    if (!/\S+@\S+\.\S+/.test(email)) return 'Email is invalid.';
    return '';
  };

  const validatePhone = (phone: string) => {
    if (!phone) return 'Phone number is required.';
    if (!/^\d{10}$/.test(phone)) return 'Phone number must be 10 digits.';
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormState((prevState) => ({ ...prevState, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const emailError = validateEmail(formState.email);
    const phoneError = validatePhone(formState.phone);
    if (emailError || phoneError) {
      setErrors({ email: emailError, phone: phoneError });
      return;
    }

    setErrors({ email: '', phone: '' });
    setSubmissionStatus('submitting');

    const serviceID = 'service_mp251wh';
    const templateID = 'template_kfw7nki';
    const publicId = 'sTJkhFmcZ56LyRXVp';

    const templateParams = {
      name: formState.name,
      email: formState.email,
      phone: formState.phone,
      message: formState.comments,
      time: new Date(),
    };

    try {
      const emailResponse = await emailjs.send(serviceID, templateID, templateParams, publicId);
      if (emailResponse.status === 200) {
        setSubmissionStatus('success');
      } else {
        setSubmissionStatus('error');
      }
    } catch (error) {
      setSubmissionStatus('error');
    }
  };

  return (
    <section className="w-full -mt-16 sm:-mt-20 md:-mt-24 lg:-mt-28 pt-16 sm:pt-20 md:pt-24 lg:pt-28 pb-8 sm:pb-12 md:pb-16 lg:pb-20 bg-gradient-to-b from-white to-primary/5">
      <div className="container mx-auto px-4 sm:px-6 md:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 sm:gap-12">
          <div 
            ref={heroRef as React.RefObject<HTMLDivElement>}
            className={`w-full md:w-1/2 text-center md:text-left transition-all duration-1000 ${
              heroVisible 
                ? 'opacity-100 translate-y-0' 
                : 'opacity-0 translate-y-10'
            }`}
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-primary-dark leading-tight">
              Your JobSearch Wingman
            </h1>
            <h2 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl font-medium text-primary-dark mt-2 leading-tight">
              from resume to results
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-primary-dark/60 mt-4 px-4 sm:px-0">
              say goodbye to auto rejections and ghosted applications
            </p>
            
            {/* Animated Dashboard Preview */}
            <div className="mt-8 hidden md:block">
              <div className="relative bg-white rounded-2xl shadow-xl p-6 border border-primary/20 overflow-hidden">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-4 text-sm text-primary-dark/60 font-medium">Dashboard</span>
                </div>
                
                <div className="space-y-3 relative min-h-[120px]">
                  <div 
                    key={dashboardState}
                    className="absolute inset-0 animate-fadeIn"
                  >
                    {dashboardState === 0 && (
                      <div className="bg-primary/10 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-primary-dark/60">Applications Today</p>
                            <p className="text-lg font-semibold text-primary-dark">45 Applications Submitted</p>
                            <p className="text-xs text-primary-dark/60 mt-1">All human-applied, no bots</p>
                          </div>
                          <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📋</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {dashboardState === 1 && (
                      <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-green-600">Interview Scheduled</p>
                            <p className="text-lg font-semibold text-primary-dark">Interview with Amazon</p>
                            <p className="text-xs text-primary-dark/60 mt-1">Tomorrow at 2:00 PM</p>
                          </div>
                          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">✅</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {dashboardState === 2 && (
                      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-blue-600">Resume Optimized</p>
                            <p className="text-lg font-semibold text-primary-dark">ATS Score: 95%</p>
                            <p className="text-xs text-primary-dark/60 mt-1">Custom resume for each role</p>
                          </div>
                          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">📄</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {dashboardState === 3 && (
                      <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-purple-600">Mock Interview Completed</p>
                            <p className="text-lg font-semibold text-primary-dark">Feedback Ready</p>
                            <p className="text-xs text-primary-dark/60 mt-1">Professional feedback available</p>
                          </div>
                          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <span className="text-2xl">💬</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div 
            ref={formRef as React.RefObject<HTMLDivElement>}
            className={`w-full md:w-1/2 flex justify-center px-4 sm:px-0 transition-all duration-1000 delay-200 ${
              formVisible 
                ? 'opacity-100 translate-y-0 scale-100' 
                : 'opacity-0 translate-y-10 scale-95'
            }`}
          >
            <div id="consultation-form-card" className="w-full max-w-md bg-primary/90 p-6 sm:p-8 md:p-8 rounded-2xl sm:rounded-[2rem] shadow-xl hover:shadow-2xl transition-shadow duration-300">
              <div
                className="p-4 sm:p-8 md:p-0 cursor-pointer md:cursor-auto text-center"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-center text-white md:mb-6">
                  Need a Free Career Consultation?
                </h3>
                <p className="text-xs sm:text-sm underline text-white md:hidden mt-2">
                  {isExpanded ? 'click here to collapse' : 'click here to book a Call'}
                </p>
              </div>
              <div className={`${isExpanded ? 'px-4 sm:px-8 pb-6 sm:pb-8' : 'hidden'} md:block md:p-0`}>
                {submissionStatus === 'success' ? (
                  <div className="p-8 text-center text-white">
                    <h3 className="text-2xl font-bold mb-4">Thank You!</h3>
                    <p>Your details have been submitted. We will contact you shortly.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-6">
                    <div>
                      <label htmlFor="name" className="sr-only">
                        Name
                      </label>
                      <input
                        id="name"
                        type="text"
                        placeholder="Your Name"
                        value={formState.name}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl sm:rounded-2xl bg-[#f5f9fa] border-2 border-transparent focus:border-primary-dark focus:outline-none px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base placeholder:text-black/60"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="sr-only">
                        Email
                      </label>
                      <input
                        id="email"
                        type="email"
                        placeholder="Your Email"
                        value={formState.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl sm:rounded-2xl bg-[#f5f9fa] border-2 border-transparent focus:border-primary-dark focus:outline-none px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base placeholder:text-black/60"
                      />
                      {errors.email && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.email}</p>}
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-primary-dark text-sm sm:text-base">
                        +1
                      </span>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="Phone number"
                        className="w-full rounded-xl sm:rounded-2xl bg-[#f5f9fa] border-2 border-transparent focus:border-primary-dark focus:outline-none pl-8 pr-3 sm:pr-4 py-2 sm:py-3 text-sm sm:text-base placeholder:text-black/60"
                        value={formState.phone}
                        onChange={handleChange}
                        required
                      />
                      {errors.phone && <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <label htmlFor="comments" className="sr-only">
                        Comments
                      </label>
                      <textarea
                        id="comments"
                        placeholder="Any questions for the career coach?"
                        value={formState.comments}
                        onChange={handleChange}
                        rows={4}
                        className="w-full rounded-xl sm:rounded-2xl bg-[#f5f9fa] border-2 border-transparent focus:border-primary-dark focus:outline-none px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base placeholder:text-black/60 min-h-[80px] sm:min-h-[100px] resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-white text-primary rounded-xl sm:rounded-2xl py-2 sm:py-3 px-4 sm:px-6 text-sm sm:text-base font-normal tracking-tight border border-transparent hover:bg-primary-dark hover:text-white hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={submissionStatus === 'submitting'}
                    >
                      {submissionStatus === 'submitting' ? 'Submitting...' : 'Submit'}
                    </button>
                    {submissionStatus === 'error' && (
                      <p className="text-red-500 text-center text-xs sm:text-sm">
                        There was an error submitting the form. Please try again.
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;