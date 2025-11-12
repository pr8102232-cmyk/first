import React from 'react';
import WhatsappIcon from './WhatsappIcon';

const WhatsAppButton: React.FC = () => {
  return (
    <a
      href="https://wa.me/19803109859"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Us"
      className="fixed bottom-8 right-8 flex items-center gap-2 bg-white text-black shadow-lg z-50 px-3 py-3 rounded-2xl hover:bg-gray-50 transition-colors"
    >
      <WhatsappIcon color="#22c55e" size={24} />
      <span className="text-base font-medium">WhatsApp Us</span>
    </a>
  );
};

export default WhatsAppButton;

