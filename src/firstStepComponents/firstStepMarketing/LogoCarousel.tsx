import React from 'react';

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

  const logoElements = logos.map((logo, i) => {
    // Pure React/Vite approach: Vite serves public folder from root
    // For paths with spaces, we need to URL encode them
    const imagePath = `/${folder.replace(/ /g, '%20')}/${logo}`;
    
    return (
      <img
        key={i}
        src={imagePath}
        alt={logo.split('.')[0].replace(/-/g, ' ')}
        width={112}
        height={48}
        className="object-contain opacity-80 hover:opacity-100 transition-all mx-12"
        loading="lazy"
      />
    );
  });

  return (
    <div className={`py-6 sm:py-8 md:py-12 bg-white ${className || ''}`}>
      <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center mb-6 sm:mb-8 text-primary-dark px-4">{title}</h2>
      <div className="w-full flex flex-nowrap overflow-hidden logo-carousel-mask-effect">
        <div className="logo-carousel-track flex-shrink-0 flex items-center">
          {logoElements}
        </div>
        <div className="logo-carousel-track flex-shrink-0 flex items-center" aria-hidden="true">
          {logoElements}
        </div>
      </div>
    </div>
  );
};

export default LogoCarousel;

