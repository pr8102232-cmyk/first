import React from 'react';

const StepCard = ({ title, description, index }: { title: string, description: string, index: number }) => {
    const topOffset = 250 + (index * 20); // 50px, 100px, 150px, 200px, etc.
    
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
            <div className="relative">
                <h3 className={'text-lg sm:text-xl md:text-2xl font-semibold text-white'}>{title}</h3>
                <p className={'mt-3 sm:mt-4 text-sm sm:text-base text-white/70'}>{description}</p>
            </div>
        </div>
    );
};

const steps = [
    {
        title: "No Percentage Games",
        description: "You pay once and only once, You choose your plan and you pay the relative amount. No % cuts, no commissions. Everything is Transparent."
    },
    {
        title: "45+ Daily Applications",
        description: "We apply to upto 45 jobs every day for 100 days, all applications done by our human application experts - no bots or AI and No Easy Apply"
    },
    {
        title: "Custom Resume for each application",
        description: "We professionally craft and optimize your resume to ensure it gets past automated screening systems (ATS)."
    },
    {
        title: "Mock Interviews & Feedback",
        description: "Receive mock interviews with industry professionals and get comprehensive feedback to help you succeed."
    },
    {
        title: "On-Demand Applications",
        description: "Find a role you like on LinkedIn? Send it to us, and we will handle the application for you."
    },
    {
        title: "Full-Time & Intern Roles",
        description: "We focus exclusively on full-time and intern (W2) positions to help you build a meaningful career."
    }
];

const WhyFirstStep = () => {
    return (
        <section id="whyfirststep" className="w-full py-12 sm:py-16 md:py-24 lg:py-32 xl:py-40 bg-white text-primary-dark">
            <div className="container mx-auto px-4 sm:px-6 md:px-6">
                <div 
                    className="mb-10 sm:mb-14 md:mb-16 text-center"
                    style={{
                        position: 'sticky',
                        top: '100px',
                     
                    }}
                >
                    <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter">Why FirstStep?</h2>
                    <p className="max-w-[900px] text-sm sm:text-base md:text-lg lg:text-xl text-white/70 mt-3 sm:mt-4 mx-auto">
                        We provide you with the tools and support to land your dream job faster.
                    </p>
                </div>
                <div className="mx-auto flex flex-col max-w-7xl gap-6 sm:gap-8 md:gap-10 lg:gap-12">
                    {steps.map((step, index) => (
                        <StepCard
                            key={index}
                            index={index}
                            title={step.title}
                            description={step.description}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};

export default WhyFirstStep; 