import React, { useEffect, useRef } from 'react';
import { useScrollAnimation } from './hooks/useScrollAnimation';

interface LogoCarouselProps {
  className?: string;
  folder: string;
  title: string;
}

// University logos list
const universityLogos = [
  'asu-3.svg',
  'florida-state-university.svg',
  'georgia-state-university.svg',
  'georgia-tech-yellow-jackets-2.svg',
  'indiana-state-university.svg',
  'texas-university.svg',
  'the-university-of-california.svg',
  'university-of-houston-1.svg',
  'university-of-maryland.svg',
  'university-of-michigan-3.svg',
  'university-of-minnesota.svg',
  'university-of-south-carolina.svg',
  'university-of-virginia-3.svg',
];

// Company logos list
const companyLogos = [
  'ally-bank.svg',
  'american-airlines-2.svg',
  'bmw-2.svg',
  'compass-group.svg',
  'cvs-3.svg',
  'deloitte-1.svg',
  'discover-2.svg',
  'goldman-sachs-2.svg',
  'hcltech-1.svg',
  'honeywell-1.svg',
  'infosys-3.svg',
  'intel.svg',
  'jpmorgan-chase.svg',
  'lexis-nexis.svg',
  'logo-amazon.svg',
  'lowes-companies-logo-1.svg',
  'metlife-1.svg',
  'red-hat.svg',
  'rocket-homes9937.jpg',
  'salesforce-2.svg',
  'splunk-1.svg',
  'td-bank-1.svg',
  'the-home-depot.svg',
  'toyota-1.svg',
  'uber-2.svg',
];

const LogoCarousel: React.FC<LogoCarouselProps> = ({ className, folder, title }) => {
  const logos = folder === 'University logos' ? universityLogos : companyLogos;
  const trackRef = useRef<HTMLDivElement>(null);
  const { elementRef: sectionRef, isVisible } = useScrollAnimation({ threshold: 0.2, triggerOnce: true });

  useEffect(() => {
    if (!isVisible || !trackRef.current) return;
    
    const track = trackRef.current;
    let animationId: number;
    let position = 0;
    const speed = 0.5; // Adjust speed here
    
    const animate = () => {
      position -= speed;
      track.style.transform = `translateX(${position}px)`;
      
      // Reset position when one set of logos has scrolled completely
      const trackWidth = track.scrollWidth / 2;
      if (Math.abs(position) >= trackWidth) {
        position = 0;
      }
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [isVisible]);

  const logoElements = logos.map((logo, i) => {
    const imagePath = `/${folder.replace(/ /g, '%20')}/${logo}`;
    
    return (
      <img
        key={i}
        src={imagePath}
        alt={logo.split('.')[0].replace(/-/g, ' ')}
        width={112}
        height={48}
        className="object-contain opacity-80 hover:opacity-100 transition-opacity duration-300 mx-12 flex-shrink-0"
        loading="lazy"
      />
    );
  });

  return (
    <div 
      ref={sectionRef as React.RefObject<HTMLDivElement>}
      className={`py-6 sm:py-8 md:py-12 bg-white ${className || ''} transition-all duration-1000 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center mb-6 sm:mb-8 text-primary-dark px-4">
        {title}
      </h2>
      <div className="w-full overflow-hidden relative">
        <div 
          ref={trackRef}
          className="flex items-center"
          style={{ width: 'fit-content' }}
        >
          {/* First set of logos */}
          <div className="flex items-center flex-shrink-0">
            {logoElements}
          </div>
          {/* Duplicate set for seamless loop */}
          <div className="flex items-center flex-shrink-0" aria-hidden="true">
            {logoElements}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoCarousel;

