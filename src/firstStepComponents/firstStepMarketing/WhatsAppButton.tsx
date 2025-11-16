import React from 'react';
import WhatsappIcon from './WhatsappIcon';

const WhatsAppButton: React.FC = () => {
  return (
    <a
      href="https://wa.me/19803109859"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Us"
      className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 flex items-center gap-2 bg-white text-black shadow-lg z-50 px-2 sm:px-3 py-2 sm:py-3 rounded-xl sm:rounded-2xl hover:bg-gray-50 transition-colors"
    >
      <WhatsappIcon color="#22c55e" size={20} />
      <span className="text-sm sm:text-base font-medium hidden sm:inline">WhatsApp Us</span>
    </a>
  );
};

export default WhatsAppButton;

