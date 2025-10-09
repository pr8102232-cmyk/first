// URL Validation Service for Phase 1 Frontend Implementation

export interface URLValidationResult {
  isValid: boolean;
  url: string;
  error?: string;
  domain?: string;
}

export interface ParsedURLs {
  valid: string[];
  invalid: string[];
  total: number;
}

/**
 * Validates a single URL
 * @param url - The URL to validate
 * @returns URLValidationResult object
 */
export const validateURL = (url: string): URLValidationResult => {
  try {
    const urlObj = new URL(url);
    
    // Check if URL has proper protocol
    if (!urlObj.protocol.startsWith('http')) {
      return {
        isValid: false,
        url,
        error: 'URL must start with http:// or https://'
      };
    }

    // Check if URL has a valid hostname
    if (!urlObj.hostname || urlObj.hostname.length < 3) {
      return {
        isValid: false,
        url,
        error: 'Invalid hostname'
      };
    }

    return {
      isValid: true,
      url,
      domain: urlObj.hostname
    };
  } catch (error) {
    return {
      isValid: false,
      url,
      error: 'Invalid URL format'
    };
  }
};

/**
 * Parses comma-separated URLs and validates them
 * @param text - Comma-separated URL string
 * @returns ParsedURLs object with valid and invalid URLs
 */
export const parseCommaSeparatedUrls = (text: string): ParsedURLs => {
  if (!text || text.trim().length === 0) {
    return { valid: [], invalid: [], total: 0 };
  }

  const urls = text
    .split(',')
    .map(url => url.trim())
    .filter(url => url.length > 0);

  const valid: string[] = [];
  const invalid: string[] = [];

  urls.forEach(url => {
    const validation = validateURL(url);
    if (validation.isValid) {
      valid.push(url);
    } else {
      invalid.push(url);
    }
  });

  return {
    valid,
    invalid,
    total: urls.length
  };
};

/**
 * Extracts domain from URL
 * @param url - The URL to extract domain from
 * @returns Domain string or null if invalid
 */
export const extractDomainFromUrl = (url: string): string | null => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return null;
  }
};

/**
 * Checks if URL is a job posting URL based on common patterns
 * @param url - The URL to check
 * @returns boolean indicating if it's likely a job posting
 */
export const isJobPostingURL = (url: string): boolean => {
  const jobKeywords = [
    'career', 'careers', 'job', 'jobs', 'employment', 'hiring',
    'position', 'positions', 'opportunity', 'opportunities',
    'apply', 'application', 'recruit', 'recruitment'
  ];

  const urlLower = url.toLowerCase();
  return jobKeywords.some(keyword => urlLower.includes(keyword));
};

/**
 * Formats URL for display (truncates if too long)
 * @param url - The URL to format
 * @param maxLength - Maximum length before truncation
 * @returns Formatted URL string
 */
export const formatUrlForDisplay = (url: string, maxLength: number = 50): string => {
  if (url.length <= maxLength) {
    return url;
  }

  const domain = extractDomainFromUrl(url);
  if (domain && domain.length < maxLength - 10) {
    return `${domain}...`;
  }

  return `${url.substring(0, maxLength - 3)}...`;
};

/**
 * Gets URL favicon URL
 * @param url - The URL to get favicon for
 * @returns Favicon URL or null
 */
export const getFaviconUrl = (url: string): string | null => {
  try {
    const urlObj = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
  } catch {
    return null;
  }
};

/**
 * Validates multiple URLs and returns detailed results
 * @param urls - Array of URLs to validate
 * @returns Array of URLValidationResult objects
 */
export const validateMultipleUrls = (urls: string[]): URLValidationResult[] => {
  return urls.map(url => validateURL(url));
};

/**
 * Filters URLs by domain
 * @param urls - Array of URLs
 * @param domain - Domain to filter by
 * @returns Array of URLs from the specified domain
 */
export const filterUrlsByDomain = (urls: string[], domain: string): string[] => {
  return urls.filter(url => {
    const urlDomain = extractDomainFromUrl(url);
    return urlDomain === domain;
  });
};

/**
 * Gets unique domains from array of URLs
 * @param urls - Array of URLs
 * @returns Array of unique domains
 */
export const getUniqueDomains = (urls: string[]): string[] => {
  const domains = urls
    .map(url => extractDomainFromUrl(url))
    .filter(domain => domain !== null) as string[];
  
  return [...new Set(domains)];
};

/**
 * Groups URLs by domain
 * @param urls - Array of URLs
 * @returns Object with domains as keys and arrays of URLs as values
 */
export const groupUrlsByDomain = (urls: string[]): Record<string, string[]> => {
  const grouped: Record<string, string[]> = {};
  
  urls.forEach(url => {
    const domain = extractDomainFromUrl(url);
    if (domain) {
      if (!grouped[domain]) {
        grouped[domain] = [];
      }
      grouped[domain].push(url);
    }
  });
  
  return grouped;
};

export default {
  validateURL,
  parseCommaSeparatedUrls,
  extractDomainFromUrl,
  isJobPostingURL,
  formatUrlForDisplay,
  getFaviconUrl,
  validateMultipleUrls,
  filterUrlsByDomain,
  getUniqueDomains,
  groupUrlsByDomain
};
