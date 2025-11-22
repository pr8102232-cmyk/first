import React from 'react';
import { pdf } from '@react-pdf/renderer';
import ProfessionalResumeTemplate, { ResumeData } from '../firstStepComponents/firstStepPdfTemplates/ProfessionalResumeTemplate';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * Generate PDF from HTML content (for edited resumes)
 * @param htmlContent - The HTML content to convert
 * @param fileName - The name for the downloaded file
 * @param candidateName - The candidate's name for the header
 */
export const generatePDFFromHTML = async (
  htmlContent: string,
  fileName: string = 'resume.pdf',
  candidateName: string = 'Professional Resume'
): Promise<void> => {
  try {
    console.log('Generating PDF from HTML content...');
    
    // Create a temporary container element
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.width = '800px'; // A4 width at 96 DPI
    container.style.backgroundColor = 'white';
    
    // Add the styled HTML content directly
    container.innerHTML = htmlContent;
    
    document.body.appendChild(container);
    
    // Wait for any fonts or images to load
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Convert HTML to canvas
    const canvas = await html2canvas(container, {
      scale: 2.5, // Higher quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 800,
      windowHeight: container.scrollHeight
    });
    
    // Remove temporary container
    document.body.removeChild(container);
    
    // Calculate PDF dimensions
    const imgWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    
    // Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true
    });
    
    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    
    // Add image to PDF (split into multiple pages if needed)
    let heightLeft = imgHeight;
    let position = 0;
    
    // First page
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;
    
    // Additional pages if content is longer than one page
    while (heightLeft > 0) {
      position = -(pageHeight * Math.floor((imgHeight - heightLeft) / pageHeight));
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }
    
    // Download the PDF
    pdf.save(fileName);
    
    console.log('PDF generated successfully from HTML');
  } catch (error) {
    console.error('Error generating PDF from HTML:', error);
    throw new Error('Failed to generate PDF from HTML. Please try again.');
  }
};

/**
 * Generate and download a professional PDF resume
 * @param resumeData - The resume data from backend
 * @param fileName - The name for the downloaded file
 * @param htmlContent - Optional HTML content for edited resumes
 * @param candidateName - Optional candidate name
 */
export const generateAndDownloadResumePDF = async (
  resumeData: ResumeData,
  fileName: string = 'resume.pdf',
  htmlContent?: string,
  candidateName?: string
): Promise<void> => {
  try {
    // If HTML content is provided (edited resume), use HTML-to-PDF conversion
    if (htmlContent) {
      console.log('Using HTML-to-PDF conversion for edited resume...');
      await generatePDFFromHTML(htmlContent, fileName, candidateName || resumeData.candidateName || 'Professional Resume');
      return;
    }
    
    console.log('Starting PDF generation with sanitized data...');
    
    // Create the PDF document using React PDF renderer
    const blob = await pdf(<ProfessionalResumeTemplate data={resumeData} />).toBlob();
    
    console.log('PDF blob created successfully, size:', blob.size);
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('PDF downloaded successfully');
  } catch (error) {
    console.error('Error generating PDF:', error);
    console.error('Error details:', {
      name: error instanceof Error ? error.name : 'Unknown',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    });
    throw new Error('Failed to generate PDF. Please try again.');
  }
};

/**
 * Generate PDF blob without downloading (for preview or upload)
 * @param resumeData - The resume data from backend
 */
export const generateResumePDFBlob = async (resumeData: ResumeData): Promise<Blob> => {
  try {
    const blob = await pdf(<ProfessionalResumeTemplate data={resumeData} />).toBlob();
    return blob;
  } catch (error) {
    console.error('Error generating PDF blob:', error);
    throw new Error('Failed to generate PDF blob.');
  }
};

/**
 * Deep sanitize an object or array recursively
 */
const deepSanitize = (obj: any): any => {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'string') {
    return sanitizeForPDF(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => deepSanitize(item)).filter(item => {
      // Filter out empty strings and null/undefined
      if (typeof item === 'string') {
        return item.trim().length > 0;
      }
      return item !== null && item !== undefined;
    });
  }
  
  if (typeof obj === 'object') {
    const sanitized: any = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        sanitized[key] = deepSanitize(obj[key]);
      }
    }
    return sanitized;
  }
  
  return obj;
};

/**
 * Transform backend resume response to PDF-ready format
 * @param backendResponse - The response from resume generation API
 * @param candidateName - Optional candidate name
 */
export const transformResumeDataForPDF = (
  backendResponse: any,
  candidateName?: string
): ResumeData => {
  const output = backendResponse.output || backendResponse;
  
  // Deep sanitize all data before passing to PDF renderer
  const sanitizedOutput = deepSanitize(output);
  
  return {
    candidateName: sanitizeForPDF(candidateName || 'Professional Resume'),
    contactInfo: sanitizedOutput.contactInfo || {},
    summary: sanitizedOutput.summary || '',
    education: sanitizedOutput.education || [],
    experience: sanitizedOutput.experience || [],
    projects: sanitizedOutput.projects || [],
    technicalSkills: sanitizedOutput.technicalSkills || {},
    achievements: sanitizedOutput.achievements || [],
    certifications: sanitizedOutput.certifications || [],
    additionalInfo: sanitizedOutput.additionalInfo || {},
  };
};

/**
 * Sanitize text for PDF rendering (removes problematic characters)
 * AGGRESSIVE sanitization - only allows ASCII printable characters
 * @param text - Text to sanitize
 */
export const sanitizeForPDF = (text: string): string => {
  if (!text) return '';
  
  // Convert to string if needed
  const str = String(text);
  
  // Step 1: Replace special characters with ASCII equivalents
  let sanitized = str
    // Quotes
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2032]/g, "'")
    .replace(/[\u2033]/g, '"')
    // Dashes
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, '-')
    // Spaces
    .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ')
    // Ellipsis
    .replace(/[\u2026]/g, '...')
    // Bullets
    .replace(/[\u2022\u2023\u25CF\u25E6\u2043\u00B7]/g, '*')
    // Symbols
    .replace(/[\u00B0]/g, ' degrees')
    .replace(/[\u00A9]/g, '(c)')
    .replace(/[\u00AE]/g, '(R)')
    .replace(/[\u2122]/g, '(TM)')
    .replace(/[\u00D7]/g, 'x')
    .replace(/[\u00F7]/g, '/')
    .replace(/[\u00B1]/g, '+/-')
    // Accented lowercase vowels
    .replace(/[àáâãäåāăąǎǻ]/g, 'a')
    .replace(/[èéêëēĕėęě]/g, 'e')
    .replace(/[ìíîïĩīĭįı]/g, 'i')
    .replace(/[òóôõöøōŏőǿ]/g, 'o')
    .replace(/[ùúûüũūŭůűų]/g, 'u')
    .replace(/[ýÿŷ]/g, 'y')
    // Accented uppercase vowels
    .replace(/[ÀÁÂÃÄÅĀĂĄǍǺ]/g, 'A')
    .replace(/[ÈÉÊËĒĔĖĘĚ]/g, 'E')
    .replace(/[ÌÍÎÏĨĪĬĮI]/g, 'I')
    .replace(/[ÒÓÔÕÖØŌŎŐǾ]/g, 'O')
    .replace(/[ÙÚÛÜŨŪŬŮŰŲ]/g, 'U')
    .replace(/[ÝŶŸ]/g, 'Y')
    // Other accented letters
    .replace(/[ñń]/g, 'n')
    .replace(/[ÑŃ]/g, 'N')
    .replace(/[çćĉċč]/g, 'c')
    .replace(/[ÇĆĈĊČ]/g, 'C')
    .replace(/[ß]/g, 'ss')
    .replace(/[æ]/g, 'ae')
    .replace(/[Æ]/g, 'AE')
    .replace(/[œ]/g, 'oe')
    .replace(/[Œ]/g, 'OE')
    .replace(/[ðþ]/g, 'd')
    .replace(/[ÐÞ]/g, 'D')
    .replace(/[ł]/g, 'l')
    .replace(/[Ł]/g, 'L')
    // Remove control characters
    .replace(/[\x00-\x1F\x7F-\x9F]/g, '')
    // Remove zero-width characters
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
  
  // Step 2: Keep ONLY printable ASCII characters (space through tilde: 32-126)
  sanitized = sanitized.replace(/[^\x20-\x7E]/g, '');
  
  // Step 3: Clean up multiple spaces and trim
  sanitized = sanitized.replace(/\s+/g, ' ').trim();
  
  return sanitized;
};

