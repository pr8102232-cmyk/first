import React from 'react';
import { motion } from 'framer-motion';
import { Info, AlertTriangle, XCircle, CheckCircle, X } from 'lucide-react';

export type BannerType = 'info' | 'warning' | 'danger' | 'success';

export interface BannerProps {
  type: BannerType;
  message: string;
  title?: string;
  onClose?: () => void;
  isDismissible?: boolean;
  className?: string;
}

const Banner: React.FC<BannerProps> = ({
  type,
  message,
  title,
  onClose,
  isDismissible = true,
  className = '',
}) => {
  // Configuration for each banner type
  const bannerConfig = {
    info: {
      colors: {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        accent: 'border-l-blue-500',
        text: 'text-blue-900',
        textSecondary: 'text-blue-700',
        iconBg: 'bg-blue-100',
        icon: 'text-blue-600',
        shadow: 'shadow-blue-100',
      },
      icon: Info,
      defaultTitle: 'Information',
    },
    warning: {
      colors: {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        accent: 'border-l-orange-500',
        text: 'text-orange-900',
        textSecondary: 'text-orange-700',
        iconBg: 'bg-orange-100',
        icon: 'text-orange-600',
        shadow: 'shadow-orange-100',
      },
      icon: AlertTriangle,
      defaultTitle: 'Warning',
    },
    danger: {
      colors: {
        bg: 'bg-red-50',
        border: 'border-red-200',
        accent: 'border-l-red-500',
        text: 'text-red-900',
        textSecondary: 'text-red-700',
        iconBg: 'bg-red-100',
        icon: 'text-red-600',
        shadow: 'shadow-red-100',
      },
      icon: XCircle,
      defaultTitle: 'Error',
    },
    success: {
      colors: {
        bg: 'bg-green-50',
        border: 'border-green-200',
        accent: 'border-l-green-500',
        text: 'text-green-900',
        textSecondary: 'text-green-700',
        iconBg: 'bg-green-100',
        icon: 'text-green-600',
        shadow: 'shadow-green-100',
      },
      icon: CheckCircle,
      defaultTitle: 'Success',
    },
  };

  const config = bannerConfig[type];
  const Icon = config.icon;
  const displayTitle = title || config.defaultTitle;

  // Animation variants
  const containerVariants = {
    hidden: {
      opacity: 0,
      y: -20,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 300,
        damping: 25,
        duration: 0.5,
      },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: {
        duration: 0.2,
      },
    },
  };

  const iconVariants = {
    hidden: { scale: 0, rotate: -180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        type: 'spring' as const,
        stiffness: 200,
        damping: 15,
        delay: 0.1,
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={`relative w-full rounded-lg border ${config.colors.border} ${config.colors.accent} border-l-4 ${config.colors.bg} ${config.colors.shadow} shadow-md overflow-hidden ${className}`}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent pointer-events-none" />
      
      {/* Content container */}
      <div className="relative p-3 sm:p-4 md:p-5 flex items-start gap-2 sm:gap-3 md:gap-4">
        {/* Icon */}
        <motion.div
          variants={iconVariants}
          initial="hidden"
          animate="visible"
          className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full ${config.colors.iconBg} flex items-center justify-center ${config.colors.icon}`}
        >
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" strokeWidth={2.5} />
        </motion.div>

        {/* Text content */}
        <div className="flex-1 min-w-0 pr-2 sm:pr-0">
          <motion.h3
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className={`font-semibold text-sm sm:text-base md:text-lg ${config.colors.text} mb-0.5 sm:mb-1`}
          >
            {displayTitle}
          </motion.h3>
          <motion.p
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.3 }}
            className={`text-xs sm:text-sm md:text-base ${config.colors.textSecondary} leading-relaxed break-words`}
          >
            {message}
          </motion.p>
        </div>

        {/* Close button */}
        {isDismissible && onClose && (
          <motion.button
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.2 }}
            whileHover={{ scale: 1.1, opacity: 0.8 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className={`flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full ${config.colors.iconBg} flex items-center justify-center ${config.colors.icon} transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 sm:focus:ring-offset-2`}
            style={{
              '--tw-ring-color': type === 'info' ? '#3b82f6' : type === 'warning' ? '#f97316' : type === 'danger' ? '#ef4444' : '#22c55e',
            } as React.CSSProperties & { '--tw-ring-color': string }}
            aria-label="Close banner"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.5} />
          </motion.button>
        )}
      </div>

      {/* Bottom accent line */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-0.5 opacity-30"
        style={{
          backgroundColor: type === 'info' ? '#3b82f6' : type === 'warning' ? '#f97316' : type === 'danger' ? '#ef4444' : '#22c55e',
        }}
      />
    </motion.div>
  );
};

export default Banner;

