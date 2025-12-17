import React, { useState, useEffect, useRef } from 'react';

// On-Demand Job Applications Card
const OnDemandApplicationsCard = ({ index }: { index: number }) => {
    const topOffset = 120 + (index * 20);
    const cardColor = '#2a8e9e'; // primary teal

    return (
        <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg"
            style={{
                position: 'sticky',
                top: `${topOffset}px`,
                backgroundColor: '#ffffff'
            }}
        >
            <div className="flex flex-col lg:flex-row">
                {/* Left Side: Content Area */}
                <div className="flex-1 p-5 sm:p-7 md:p-9 lg:p-11 flex flex-col justify-center relative bg-white">
                    {/* Headline */}
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight mb-4" style={{ color: '#101619' }}>
                        On-Demand Job Applications
                    </h3>
                    
                    {/* Body Text */}
                    <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
                        Found a role on LinkedIn or elsewhere? Share the link and your <span className="font-semibold" style={{ color: '#101619' }}>Application In-Charge</span> will apply within minutes. Included with every plan—no extra cost, no limits.
                    </p>
                </div>
                
                {/* Right Side: Visual */}
                <div className="lg:w-5/12 xl:w-[45%] relative min-h-[340px] lg:min-h-[440px] overflow-hidden bg-gray-100 group">
                    {/* Background Image */}
                    <div 
                        className="absolute inset-0 w-full h-full bg-center bg-cover transition-transform duration-700 group-hover:scale-105"
                        style={{
                            backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCvYgw0RA8BU6lDGvkqMEfiv1s1XfE79_Rs0aRsNdUGGQwy10_BW1e-k7j1s2-sC3kGDXwon7a3b_wGV7pqUojOGUMX0v-jW108LVcIGF_a-JfwQmt6alGYRUrvtOYPoVwEMYFIxq8ydobdnopTlzROW29wozKUYZpSDo7Td4_2pSHVX397a7mztx2huM6tcCgkPJ2_HRswKf0dSnUfgRU4ToWCy4zh-821dvA5iax9Xg9tJ0MPf_DO6cFJClOEMQYa-9JBe8l5YSc")'
                        }}
                    ></div>
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent"></div>
                    
                    {/* Feature Items at Bottom */}
                    <div className="absolute bottom-0 left-0 right-0 z-10 p-5 flex flex-col gap-3">
                        {/* Fast Processing */}
                        <div className="flex items-start gap-2.5">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/10 shrink-0" style={{ color: cardColor }}>
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-white font-bold text-xs leading-tight">Fast Processing</h4>
                                <p className="text-gray-300 text-[10px] mt-0.5 leading-snug">Applications submitted within 15 minutes of your request.</p>
                            </div>
                        </div>
                        
                        {/* Expert Review */}
                        <div className="flex items-start gap-2.5">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/10 shrink-0" style={{ color: cardColor }}>
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-white font-bold text-xs leading-tight">Expert Review</h4>
                                <p className="text-gray-300 text-[10px] mt-0.5 leading-snug">Every link is checked by a human expert before applying.</p>
                            </div>
                        </div>
                        
                        {/* Unlimited */}
                        <div className="flex items-start gap-2.5">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-md border border-white/10 shrink-0" style={{ color: cardColor }}>
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-white font-bold text-xs leading-tight">Unlimited</h4>
                                <p className="text-gray-300 text-[10px] mt-0.5 leading-snug">No caps on how many jobs you can send us daily.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Special card for No Percentage Games
const NoPercentageGamesCard = ({ index }: { index: number }) => {
    const topOffset = 120 + (index * 20);
    const cardColor = '#2a8e9e'; // primary teal

    return (
        <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg"
            style={{
                position: 'sticky',
                top: `${topOffset}px`,
                backgroundColor: '#ffffff'
            }}
        >
            <div className="flex flex-col lg:flex-row">
                {/* Left Side: Content Area */}
                <div className="flex-1 p-5 sm:p-7 md:p-9 lg:p-11 flex flex-col justify-center relative bg-white">
                    {/* Main Header */}
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight mb-4" style={{ color: '#101619' }}>
                        No Percentage Games
                    </h3>
                    
                    {/* Sub Header */}
                    <h4 className="text-lg sm:text-xl lg:text-2xl font-bold leading-[1.1] mb-4" style={{ color: cardColor }}>
                        Simple pricing. Zero surprises.
                    </h4>
                    
                    {/* Body Text */}
                    <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
                        Choose a plan and pay once. No commissions. No salary cuts after placement. No hidden fees. Everything is clear, upfront, and transparent from day one.
                    </p>
                    
                    {/* Trust Indicators */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 pt-6 border-t border-gray-200">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>No Commission</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>One-time Fee</span>
                        </div>
                    </div>
                </div>
                
                {/* Right Side: Visual */}
                <div className="lg:w-5/12 xl:w-[45%] relative min-h-[280px] lg:min-h-[350px] overflow-hidden bg-gray-100 flex items-center justify-center p-5 lg:p-8 group">
                    {/* Background Image */}
                    <div 
                        className="absolute inset-0 w-full h-full bg-center bg-cover transition-transform duration-700 group-hover:scale-105"
                        style={{
                            backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBbpl6Wt8TXrJ8mTF9b-p69wkSgkSTkzGoSo45ZaiqdzKniqpbd0svsyOdQIoJZc7vEV1UkVd2SPj5eDEWikk6WfDDT6YD5VfmHmkygCCOcP6HKZ6U9YVBm6UgWwpTzOMvrD5i7drohP0Igd68b_w2eyp64qZsYV0ch6bJ75OAgOMNwZDK4KkDdAeF-n1xUgp07-_kM3pgxkWXKJE5j4e5TBBZ3Li7ghDk3fScwyuYwZQwhtxIRcZSaPN83lWt23Oe73W-WiYrnd1Q")'
                        }}
                    ></div>
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent"></div>
                    {/* Decorative Background Blobs */}
                    <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-30" style={{ backgroundColor: cardColor }}></div>
                    <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full blur-3xl translate-y-1/4 -translate-x-1/4 opacity-20" style={{ backgroundColor: cardColor }}></div>
                    
                    {/* Illustration Composition Container */}
                    <div className="relative w-full max-w-sm aspect-square flex flex-col items-center justify-center z-10">
                        {/* Central Invoice/Plan Graphic */}
                        <div className="relative w-36 h-48 bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col p-3 transform -rotate-3 hover:rotate-0 transition-transform duration-500">
                            {/* Icon */}
                            <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: `${cardColor}20` }}>
                                <svg className="w-5 h-5" style={{ color: cardColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            {/* Skeleton lines for invoice */}
                            <div className="w-2/3 h-2.5 bg-gray-200 rounded-full mb-2"></div>
                            <div className="w-full h-1.5 bg-gray-100 rounded-full mb-1.5"></div>
                            <div className="w-5/6 h-1.5 bg-gray-100 rounded-full mb-1.5"></div>
                            <div className="w-4/5 h-1.5 bg-gray-100 rounded-full mb-4"></div>
                            <div className="mt-auto pt-3 border-t border-dashed border-gray-300 flex justify-between items-center">
                                <div className="w-12 h-3 rounded-md" style={{ backgroundColor: `${cardColor}30` }}></div>
                                <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: cardColor }}>
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        
                        {/* Floating Badge: Simple Pricing */}
                        <div className="absolute top-6 right-0 sm:-right-3 bg-white p-2 pr-4 rounded-lg shadow-lg border border-gray-200 flex items-center gap-2 animate-bounce" style={{ animationDuration: '4s', animationIterationCount: 'infinite' }}>
                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-500 font-medium">Guarantee</span>
                                <span className="text-xs font-bold text-gray-900">Simple Pricing</span>
                            </div>
                        </div>
                        
                        {/* Floating Badge: Zero Hidden Fees */}
                        <div className="absolute bottom-6 left-0 sm:-left-3 bg-white p-2 pr-4 rounded-lg shadow-lg border border-gray-200 flex items-center gap-2 animate-bounce" style={{ animationDuration: '5s', animationIterationCount: 'infinite', animationDelay: '0.7s' }}>
                            <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                                <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-gray-500 font-medium">Transparency</span>
                                <span className="text-xs font-bold text-gray-900">Zero Hidden Fees</span>
                            </div>
                        </div>
                        
                        {/* Abstract Connectors (Background) */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none z-[-1]" fill="none" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="150" cy="150" r="100" stroke={cardColor} strokeDasharray="8 8" strokeOpacity="0.1" strokeWidth="2"></circle>
                        </svg>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Special card for Dedicated Support
const DedicatedSupportCard = ({ index, isLastCard = false }: { index: number; isLastCard?: boolean }) => {
    const topOffset = isLastCard ? 20 : 120 + (index * 20);
    const cardColor = '#2a8e9e'; // primary teal
    const [animationPhase, setAnimationPhase] = useState<'show-first' | 'show-second' | 'move-up' | 'hide'>('show-first');
    const phaseRef = useRef(animationPhase);

    useEffect(() => {
        phaseRef.current = animationPhase;
    }, [animationPhase]);

    useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        
        const scheduleNextPhase = () => {
            const currentPhase = phaseRef.current;
            let nextPhase: typeof animationPhase;
            let delay: number;
            
            switch(currentPhase) {
                case 'show-first':
                    nextPhase = 'move-up';
                    delay = 1000; // 1s
                    break;
                case 'move-up':
                    nextPhase = 'show-second';
                    delay = 500; // 0.5s
                    break;
                case 'show-second':
                    nextPhase = 'hide';
                    delay = 1000; // 0.25s
                    break;
                case 'hide':
                    nextPhase = 'show-first';
                    delay = 1500; // 1s
                    break;
                default:
                    nextPhase = 'show-first';
                    delay = 1000;
            }
            
            timeoutId = setTimeout(() => {
                setAnimationPhase(nextPhase);
                scheduleNextPhase();
            }, delay);
        };
        
        scheduleNextPhase();
        
        return () => {
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
        };
    }, []);

    return (
        <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg"
            style={{
                position: 'sticky',
                top: `${topOffset}px`,
                backgroundColor: '#ffffff',
                zIndex: isLastCard ? 20 : 'auto'
            }}
        >
            <div className="flex flex-col lg:flex-row">
                {/* Left Side: Content Area */}
                <div className="flex-1 p-5 sm:p-7 md:p-9 lg:p-11 flex flex-col justify-center relative bg-white">
                    {/* Headline */}
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight mb-4" style={{ color: '#101619' }}>
                        Dedicated Support:<br className="hidden lg:block"/>
                        <span style={{ color: cardColor }}>Ticketing + WhatsApp/ Slack</span>
                    </h3>
                    
                    {/* Body Text */}
                    <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
                        Get a dedicated WhatsApp group/ Slack Channel for quick updates and a ticketing system for tracking requests, issues, and follow-ups. Stay informed with clear communication throughout your 100-day journey.
                    </p>
                    
                    {/* Features Checklist */}
                    <div className="grid gap-4 mb-6">
                        {/* WhatsApp Group */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex-shrink-0" style={{ color: cardColor }}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-semibold text-base text-gray-900">Dedicated WhatsApp Group</h4>
                                <p className="text-sm text-gray-500 mt-1">Quick updates and instant communication with your support team.</p>
                            </div>
                        </div>
                        
                        {/* Slack Channel */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex-shrink-0" style={{ color: cardColor }}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-semibold text-base text-gray-900">Slack Channel Access</h4>
                                <p className="text-sm text-gray-500 mt-1">Organized communication channel for seamless collaboration.</p>
                            </div>
                        </div>
                        
                        {/* Ticketing System */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex-shrink-0" style={{ color: cardColor }}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-semibold text-base text-gray-900">Ticketing System</h4>
                                <p className="text-sm text-gray-500 mt-1">Track requests, issues, and follow-ups with a dedicated support system.</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Highlight Box */}
                    <div 
                        className="rounded-lg p-4 border-l-[3px] flex gap-3 items-center"
                        style={{ 
                            backgroundColor: '#f6f7f8',
                            borderLeftColor: cardColor 
                        }}
                    >
                        <div style={{ color: cardColor }} className="flex-shrink-0">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-gray-800">
                            Your job search, fully supported throughout your 100-day journey.
                        </p>
                    </div>
                </div>
                
                {/* Right Side: Visual */}
                <div className="lg:w-5/12 xl:w-[45%] relative min-h-[280px] lg:min-h-[350px] overflow-hidden bg-gray-100 group">
                    {/* Background Image */}
                    <div 
                        className="absolute inset-0 w-full h-full bg-center bg-cover transition-transform duration-700 group-hover:scale-105"
                        style={{
                            backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDXUdKa6k_5QjbO6iAhvUZs3b9HbOV0LZPYI2DOjdmBstcVUCOCiQR5ZOOnOTnBb_cB3uIzbAUDeGGjjpgwV_IAkqUPcd9nsY-hq-lSpn9REIQDYjAQgDscZ-WPGmqw5ouLXLbTCiEthIe4SzVSPCrhzHBGhr7jJsqyM2uiXtzwke2upgiQ-sBxH4XeSnu0_Cugd3sM-XDKxgiHslM63NKYDjLrfK10_Mq4ace7rO6CLKs9yZb1JxaBXGpvtJRugzVT1MGPe0YWoN4")'
                        }}
                    ></div>
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent lg:bg-gradient-to-l lg:from-transparent lg:to-black/40"></div>
                    
                    {/* Container for animated tickets */}
                    <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-64 z-10">
                        {/* Floating UI Element: Active Ticket Status (First Ticket) */}
                        <div 
                            className={`absolute bottom-0 left-0 right-0 transition-all duration-700 ease-in-out ${
                                animationPhase === 'show-first' || animationPhase === 'move-up' || animationPhase === 'show-second'
                                    ? 'opacity-100' 
                                    : 'opacity-0 pointer-events-none'
                            }`}
                            style={{
                                transform: animationPhase === 'move-up' || animationPhase === 'show-second'
                                    ? 'translateY(-110px)' 
                                    : 'translateY(0)',
                                transition: 'opacity 0.7s ease-in-out, transform 0.7s ease-in-out'
                            }}
                        >
                            <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-xl border border-white/20">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                                        <span className="text-[10px] font-bold text-slate-500 uppercase">Active Ticket #2049</span>
                                    </div>
                                    <span className="text-[9px] text-slate-400">Just now</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <div className="size-6 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${cardColor}20`, color: cardColor }}>
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-800">Support Agent</p>
                                        <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                                            I've updated your resume review status. Check your WhatsApp group for the link!
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating UI Element: Resolved Ticket Status (Second Ticket) */}
                        <div 
                            className={`absolute bottom-0 left-0 right-0 transition-all duration-700 ease-in-out ${
                                animationPhase === 'show-second'
                                    ? 'opacity-100' 
                                    : 'opacity-0 pointer-events-none'
                            }`}
                            style={{
                                transform: animationPhase === 'show-second'
                                    ? 'translateY(0)' 
                                    : 'translateY(20px)',
                                transition: 'opacity 0.7s ease-in-out, transform 0.7s ease-in-out'
                            }}
                        >
                            <div className="overflow-hidden rounded-lg bg-white/95 backdrop-blur-md shadow-2xl ring-1 ring-black/5 p-3">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-1.5">
                                        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-green-100 text-green-600">
                                            <svg className="w-[14px] h-[14px]" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Ticket #402</p>
                                            <p className="text-xs font-bold text-[#0d171b]">Profile Review</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center rounded-md bg-green-50 px-1.5 py-0.5 text-[10px] font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Resolved</span>
                                </div>
                                <div className="h-1 w-full rounded-full bg-gray-100 overflow-hidden">
                                    <div className="h-full w-full rounded-full" style={{ backgroundColor: cardColor }}></div>
                                </div>
                                <div className="mt-1.5 flex justify-between text-[10px] text-gray-500">
                                    <span>Status: Complete</span>
                                    <span>Updated: 2m ago</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Floating UI Element: Channel Icon */}
                    <div className="hidden lg:flex absolute top-4 right-4 bg-white p-1.5 rounded-lg shadow-lg items-center gap-1.5 z-10">
                        <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                        </svg>
                        <span className="text-[10px] font-bold text-slate-700 pr-0.5">Slack Channel Active</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Special card for Mock Interviews & Feedback
const MockInterviewsCard = ({ index }: { index: number }) => {
    const topOffset = 120 + (index * 20);
    const cardColor = '#2a8e9e'; // primary teal

    return (
        <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg"
            style={{
                position: 'sticky',
                top: `${topOffset}px`,
                backgroundColor: '#ffffff'
            }}
        >
            <div className="flex flex-col lg:flex-row">
                {/* Left Side: Content Area */}
                <div className="flex-1 p-5 sm:p-7 md:p-9 lg:p-11 flex flex-col justify-center relative bg-white">
                    {/* Icon */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-white border border-gray-200 flex items-center justify-center shadow-lg mb-4">
                        <svg className="w-5 h-5" style={{ color: cardColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    
                    {/* Headline */}
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight mb-4" style={{ color: '#101619' }}>
                        Portfolio, Interview &<br className="hidden lg:block"/>
                        <span style={{ color: cardColor }}> Learning Center</span>
                    </h3>
                    
                    {/* Divider */}
                    <div className="w-12 h-1 rounded-full mb-4" style={{ backgroundColor: cardColor }}></div>
                    
                    {/* Body Text */}
                    <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-4 max-w-2xl">
                        Get job-ready, end to end. Get a personal portfolio website, structured interview prep, and an industry-focused learning center.
                    </p>
                    <p className="text-gray-600 text-base leading-relaxed mb-6 max-w-2xl opacity-90">
                        Access real interview experiences shared by peers, company-specific preparation modules and guided learning paths tailored to your target roles and tech stack.
                    </p>
                    
                    {/* Features Checklist */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Mock Interviews</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Live Code Reviews</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-gray-500">
                            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Auto-Portfolio</span>
                        </div>
                    </div>
                    
                    {/* CTA Link */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <a className="inline-flex items-center text-base font-medium transition-colors" style={{ color: cardColor }} href="#">
                            Start your preparation
                            <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                        </a>
                    </div>
                </div>
                
                {/* Right Side: Visual */}
                <div className="lg:w-5/12 xl:w-[45%] relative min-h-[280px] lg:min-h-[350px] overflow-hidden bg-gray-50">
                    {/* Background gradients */}
                    <div className="absolute -top-30 -right-30 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none"></div>
                    <div className="absolute -bottom-30 -left-30 w-64 h-64 rounded-full blur-[80px] pointer-events-none" style={{ backgroundColor: `${cardColor}10` }}></div>
                    
                    {/* Container for floating cards with perspective */}
                    <div className="relative w-full h-full p-3 lg:p-6 flex items-center justify-center lg:justify-end" style={{ perspective: '1000px' }}>
                        {/* Learning Path Card - Main Card */}
                        <div className="absolute w-[85%] h-[240px] bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/5 rounded-lg shadow-2xl p-3 z-10 origin-center opacity-90 lg:right-0" style={{
                            animation: 'float 6s ease-in-out infinite',
                            transform: 'rotateY(-12deg) rotateX(5deg)'
                        }}>
                            <div className="flex items-center justify-between mb-3 border-b border-gray-200 dark:border-white/5 pb-1.5">
                                <div className="flex gap-1.5">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                                </div>
                                <div className="text-[9px] text-gray-400 uppercase tracking-widest font-mono">Learning Path: Full Stack</div>
                            </div>
                            <div className="grid grid-cols-3 gap-3 h-full">
                                <div className="col-span-1 bg-white dark:bg-black/20 rounded-lg p-1.5 h-24">
                                    <div className="w-full h-1.5 bg-gray-200 dark:bg-white/10 rounded mb-1.5"></div>
                                    <div className="w-2/3 h-1.5 bg-gray-200 dark:bg-white/10 rounded mb-3"></div>
                                    <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: `${cardColor}20` }}>
                                        <svg className="w-3 h-3" style={{ color: cardColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-6 h-6 rounded bg-blue-500/20 flex items-center justify-center text-blue-500 text-[10px] font-bold">R</div>
                                        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-white/10 rounded overflow-hidden">
                                            <div className="w-3/4 h-full bg-blue-500"></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-6 h-6 rounded bg-purple-500/20 flex items-center justify-center text-purple-500 text-[10px] font-bold">JS</div>
                                        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-white/10 rounded overflow-hidden">
                                            <div className="w-1/2 h-full bg-purple-500"></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-6 h-6 rounded bg-green-500/20 flex items-center justify-center text-green-500 text-[10px] font-bold">N</div>
                                        <div className="flex-1 h-1.5 bg-gray-200 dark:bg-white/10 rounded overflow-hidden">
                                            <div className="w-1/4 h-full bg-green-500"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Live Interview Card - Top Left */}
                        <div className="absolute top-6 left-0 lg:-left-3 w-[180px] bg-white dark:bg-[#222] border border-gray-200 dark:border-white/5 rounded-lg shadow-xl p-2.5 z-20 backdrop-blur-sm bg-opacity-90 dark:bg-opacity-90" style={{
                            animation: 'float 6s ease-in-out 3s infinite',
                            transform: 'rotateY(-12deg) rotateX(5deg)'
                        }}>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
                                <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">Live Interview</span>
                            </div>
                            <div className="w-full h-20 bg-gray-800 rounded-lg mb-1.5 relative overflow-hidden flex items-center justify-center">
                                <svg className="w-8 h-8 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <div className="absolute bottom-1.5 right-1.5 w-5 h-6 bg-gray-700 rounded border border-white/10"></div>
                            </div>
                            <div className="flex justify-between items-center px-0.5">
                                <div className="w-12 h-1.5 bg-gray-200 dark:bg-white/10 rounded"></div>
                                <div className="flex gap-0.5">
                                    <div className="w-3.5 h-3.5 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center text-[7px]">
                                        <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-1.68 3.84l1.23 1.23c.82-1.22 1.32-2.64 1.45-4.17h-1.68c-.13.99-.42 1.93-.9 2.79l-.1.15zM9 12c0 .93.21 1.78.58 2.56l1.23-1.23c-.24-.5-.38-1.06-.38-1.65 0-.59.14-1.15.38-1.65L9.58 9.44C9.21 10.22 9 11.07 9 12zm2.07-3.17l-1.23 1.23c.5.24 1.06.38 1.65.38.59 0 1.15-.14 1.65-.38l-1.23-1.23c-.78.37-1.63.58-2.56.58-.93 0-1.78-.21-2.56-.58l-1.23 1.23c.5.24 1.06.38 1.65.38.59 0 1.15-.14 1.65-.38L6.34 9.34C5.56 9.71 5 10.56 5 11.5v1c0 .94.56 1.79 1.34 2.16l1.23-1.23c-.24-.5-.38-1.06-.38-1.65 0-.59.14-1.15.38-1.65l1.23-1.23c.78.37 1.63.58 2.56.58.93 0 1.78-.21 2.56-.58zM19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/>
                                        </svg>
                                    </div>
                                    <div className="w-3.5 h-3.5 rounded-full bg-gray-200 dark:bg-white/10 text-gray-500 flex items-center justify-center text-[7px]">
                                        <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M17 10.5V7a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h12a1 1 0 001-1v-3.5l4 4v-11l-4 4z"/>
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Portfolio Card - Bottom Right */}
                        <div className="absolute bottom-3 right-3 lg:right-8 w-[170px] bg-white dark:bg-[#151515] border border-gray-200 dark:border-white/5 rounded-lg shadow-2xl p-2.5 z-30" style={{
                            animation: 'float 6s ease-in-out infinite',
                            transform: 'translateY(4px)'
                        }}>
                            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-white/5 pb-1.5 mb-1.5">
                                <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
                                    <img alt="Avatar" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBd6ivLIbSszfzbGPp6Pr8JvnxxP2F4v_WUCIfIn3VQZ0bxezNbp0eR_g6ibu2odZVrL_lbN61c8c-NFJlzCJNmAWKBk-dRbdFYMSI6Q7F43HQZeSaPvdN5lYy_KPN87_SIBx3rgRrbeohE5fVKz8rFFjuwbi2NXhYbh5Tuyw6f85dJ771r_14RQV69tHPKFLdYSNc1FGqA0z4RdGmBgRdq38CAuhxLbgulULqlNQ7CAH5_63NGmjUDV60SpNqQgMWAyi6SJlHtPM8"/>
                                </div>
                                <div>
                                    <div className="w-16 h-1.5 bg-gray-200 dark:bg-white/20 rounded mb-0.5"></div>
                                    <div className="w-10 h-1 bg-gray-100 dark:bg-white/10 rounded"></div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                <div className="h-10 rounded-lg flex items-center justify-center border" style={{ backgroundColor: `${cardColor}10`, borderColor: `${cardColor}20` }}>
                                    <svg className="w-4 h-4" style={{ color: cardColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                    </svg>
                                </div>
                                <div className="h-10 bg-gray-50 dark:bg-white/5 rounded-lg flex items-center justify-center border border-gray-200 dark:border-white/5">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                            </div>
                            <div className="mt-1.5 text-center">
                                <span className="text-[9px] text-green-500 font-mono">● Portfolio Online</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes float {
                    0% { transform: translateY(0px) rotateY(-12deg) rotateX(5deg); }
                    50% { transform: translateY(-15px) rotateY(-10deg) rotateX(2deg); }
                    100% { transform: translateY(0px) rotateY(-12deg) rotateX(5deg); }
                }
            `}</style>
        </div>
    );
};

// Special card for Custom Resume & Applications
const CustomResumeCard = ({ index }: { index: number }) => {
    const topOffset = 120 + (index * 20);
    const cardColor = '#2a8e9e'; // primary teal

    return (
        <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg"
            style={{
                position: 'sticky',
                top: `${topOffset}px`,
                backgroundColor: '#ffffff'
            }}
        >
            <div className="flex flex-col lg:flex-row">
                {/* Left Side: Content Area */}
                <div className="flex-1 p-5 sm:p-7 md:p-9 lg:p-11 flex flex-col justify-center relative bg-white">
                    {/* Headline */}
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight mb-4" style={{ color: '#101619' }}>
                        Custom Resume & <br className="hidden lg:block"/>
                        <span style={{ color: cardColor }}>                           45+ Daily Applications</span>
                    </h3>
                    
                    {/* Body Text */}
                    <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
                        Every application gets a custom resume crafted using FirstStep’s in-house engine. We apply to 45+ real jobs daily—
                    </p>
                    
                    {/* Features Checklist */}
                    <div className="grid gap-4 mb-6">
                        {/* Item 1 */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex-shrink-0" style={{ color: cardColor }}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-semibold text-base text-gray-900">No Easy Apply</h4>
                            </div>
                        </div>
                        
                        {/* Item 2 */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex-shrink-0" style={{ color: cardColor }}>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-semibold text-base text-gray-900">No bots.</h4>
                            </div>
                        </div>
                    </div>
                    
                    {/* Highlight Box */}
                    <div 
                        className="rounded-lg p-4 border-l-[3px] flex gap-3 items-center"
                        style={{ 
                            backgroundColor: '#f6f7f8',
                            borderLeftColor: cardColor 
                        }}
                    >
                        <div style={{ color: cardColor }} className="flex-shrink-0">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <p className="text-sm font-medium text-gray-800">
                            Every application is handled by a dedicated Application Incharge.
                        </p>
                    </div>
                </div>
                
                {/* Right Side: Visual */}
                <div className="lg:w-5/12 xl:w-[45%] relative min-h-[280px] lg:min-h-[350px] overflow-hidden bg-gray-100">
                    {/* Decorative pattern overlay */}
                    <div 
                        className="absolute inset-0 z-10 pointer-events-none mix-blend-multiply opacity-20"
                        style={{ backgroundColor: cardColor }}
                    ></div>
                    <img 
                        alt="Resume and Application Workspace" 
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105" 
                        src="/resumecrad_landing.png"
                    />
                    
                    {/* Floating Info Card (Decorative) */}
                    <div className="absolute bottom-4 left-4 right-4 z-20 hidden lg:block">
                        <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-lg border border-gray-100 flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 uppercase font-semibold tracking-wider">Daily Goal</p>
                                <p className="text-gray-900 font-bold text-sm">45+ Applications Sent</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StepCard = ({ title, description, index }: { title: string, description: string, index: number }) => {
    const topOffset = 120 + (index * 20); // Adjusted to account for header
    
    // Different color variations for each card
    const cardColors = [
        '#2a8e9e', // primary - teal
        '#1a7a8a', // darker teal
        '#3a9eae', // lighter teal
        '#023345', // primary-dark
        '#4ab0c0', // light teal
        '#0a4a5a', // medium dark teal
    ];

    return (
        <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-10 lg:p-12"
            style={{
                position: 'sticky',
                top: `${topOffset}px`,
                backgroundColor: cardColors[index % cardColors.length]
            }}
        >
            <div className="relative w-full">
                <h3 className={'text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-white mb-3'}>{title}</h3>
                <p className={'text-sm sm:text-base text-white/80 leading-relaxed'}>{description}</p>
            </div>
        </div>
    );
};

const steps = [
    {
        title: "Custom Resume & 45+ Daily Applications",
        description: "Every application gets a custom resume crafted using FirstStep's in-house engine. We apply to 45+ real jobs daily—no Easy Apply, no bots.",
        isSpecial: true,
        cardType: 'customResume'
    },
    {
        title: "On-Demand Job Applications",
        description: "Found a role on LinkedIn or elsewhere? Share the link and your Application In-Charge will apply within minutes. Included with every plan—no extra cost, no limits.",
        isSpecial: true,
        cardType: 'onDemand'
    },
    {
        title: "No Percentage Games",
        description: "Choose a plan and pay once. No commissions. No salary cuts after placement. No hidden fees. Everything is clear, upfront, and transparent from day one.",
        isSpecial: true,
        cardType: 'noPercentageGames'
    },
    {
        title: "Portfolio, Interview & Learning Center",
        description: "Get job-ready, end to end. Get a personal portfolio website, structured interview prep, and an industry-focused learning center. Access real interview experiences shared by peers, company-specific preparation modules and guided learning paths tailored to your target roles and tech stack.",
        isSpecial: true,
        cardType: 'mockInterviews'
    },
    {
        title: "Dedicated Support: Ticketing + WhatsApp/ Slack",
        description: "Get a dedicated WhatsApp group/ Slack Channel for quick updates and a ticketing system for tracking requests, issues, and follow-ups. Stay informed with clear communication throughout your 100-day journey.",
        isSpecial: true,
        cardType: 'dedicatedSupport'
    }
];

const WhyFirstStep = () => {
    return (
        <section id="whyfirststep" className="w-full pt-6 sm:pt-10 md:pt-12 pb-10 sm:pb-12 md:pb-20 lg:pb-28 xl:pb-36 bg-white text-primary-dark">
            <div className="container mx-auto px-4 sm:px-6 md:px-6">
                <div 
                    className="mb-5 sm:mb-6 md:mb-8 text-center"
                    style={{
                        position: 'sticky',
                        top: '20px',
                        zIndex: 10
                    }}
                >
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tighter text-[#023345]">Why FirstStep?</h2>
                </div>
                <div className="mx-auto flex flex-col max-w-7xl gap-5 sm:gap-6 md:gap-8 lg:gap-10">
                    {steps.map((step, index) => {
                        const isLastCard = index === steps.length - 1;
                        if (step.isSpecial && step.cardType === 'customResume') {
                            return <CustomResumeCard key={index} index={index} />;
                        } else if (step.isSpecial && step.cardType === 'onDemand') {
                            return <OnDemandApplicationsCard key={index} index={index} />;
                        } else if (step.isSpecial && step.cardType === 'noPercentageGames') {
                            return <NoPercentageGamesCard key={index} index={index} />;
                        } else if (step.isSpecial && step.cardType === 'mockInterviews') {
                            return <MockInterviewsCard key={index} index={index} />;
                        } else if (step.isSpecial && step.cardType === 'dedicatedSupport') {
                            return <DedicatedSupportCard key={index} index={index} isLastCard={isLastCard} />;
                        } else {
                            return (
                                <StepCard
                                    key={index}
                                    index={index}
                                    title={step.title}
                                    description={step.description}
                                />
                            );
                        }
                    })}
                </div>
            </div>
        </section>
    );
};

// Export the component as default
export default WhyFirstStep;