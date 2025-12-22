import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

const PortfolioTemplates: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = [
    { id: 'All', label: 'All', emoji: '🟢' },
    { id: 'Minimal', label: 'Minimal', emoji: '🟢' },
    { id: 'Classic', label: 'Classic', emoji: '🔵' },
    { id: 'Creative', label: 'Creative', emoji: '🟣' },
    { id: 'Technical', label: 'Technical', emoji: '🟠' },
    { id: 'Academic', label: 'Academic', emoji: '🟡' },
    { id: 'Executive', label: 'Executive', emoji: '⚫' },
  ];

  const templates = [
    {
      category: 'Minimal',
      name: 'Minimalist One',
      description: 'Clean, modern, and distraction-free layouts focused on clarity and readability.',
      portfolios: ['Portfolio 1', 'Portfolio 2', 'Portfolio 3', 'Portfolio 4'],
      gradient: 'from-orange-200 via-pink-200 to-purple-600',
    },
    {
      category: 'Classic',
      name: 'The Professional',
      description: 'Structured and professional designs inspired by traditional resume formats.',
      portfolios: ['Portfolio 5'],
      gradient: 'from-yellow-200 via-green-200 to-teal-500',
    },
    {
      category: 'Creative',
      name: 'Bold Creative',
      description: 'Visually expressive layouts with emphasis on design, branding, and personality.',
      portfolios: [],
      gradient: 'from-teal-200 via-cyan-200 to-blue-400',
    },
    {
      category: 'Technical',
      name: 'Tech Focus',
      description: 'Content-focused templates designed to highlight projects, tools, and technical depth.',
      portfolios: [],
      gradient: 'from-orange-200 via-red-200 to-pink-400',
    },
    {
      category: 'Academic',
      name: 'Scholar',
      description: 'Layouts focused on education, research, publications, and structured achievements.',
      portfolios: [],
      gradient: 'from-yellow-200 via-amber-200 to-orange-400',
    },
    {
      category: 'Executive',
      name: 'Executive Suite',
      description: 'Polished, high-impact templates designed for experience-driven storytelling.',
      portfolios: [],
      gradient: 'from-slate-300 via-slate-400 to-slate-600',
    },
  ];

  const filteredTemplates = selectedCategory === 'All' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-4 text-center font-['Geologica']">
          Portfolio Templates, Designed for Different Styles
        </h2>
        
        <p className="text-lg text-slate-600 text-center max-w-3xl mx-auto mb-4">
          We've developed multiple portfolio templates, grouped into categories, so you can choose a design that fits your personal style and career goals.
        </p>

        <p className="text-base text-slate-500 text-center max-w-3xl mx-auto mb-12">
          Each category includes multiple templates you can explore and select from.
        </p>

        {/* Category Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                selectedCategory === category.id
                  ? 'text-slate-900 border-slate-900'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {/* Template Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
          {filteredTemplates.map((template, index) => {
            const categoryInfo = categories.find(c => c.id === template.category);
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Template Preview Card */}
                <div className={`h-48 bg-gradient-to-br ${template.gradient} relative`}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white/20 text-6xl font-bold">
                      {template.name.charAt(0)}
                    </div>
                  </div>
                </div>

                {/* Template Info */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{categoryInfo?.emoji}</span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">
                      {template.category}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-slate-900 mb-2 font-['Geologica']">
                    {template.name}
                  </h3>
                  
                  <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                    {template.description}
                  </p>

                  {/* Portfolio List */}
                  {template.portfolios.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-slate-500 mb-2">Available templates:</p>
                      <div className="flex flex-wrap gap-2">
                        {template.portfolios.map((portfolio, pIndex) => (
                          <span
                            key={pIndex}
                            className="px-2 py-1 bg-slate-50 text-slate-700 text-xs rounded border border-slate-200"
                          >
                            {portfolio}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button className="w-full px-4 py-2 bg-white border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 text-sm">
                    View Portfolio Template
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PortfolioTemplates;

