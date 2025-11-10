import axios from 'axios';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import mammoth from 'mammoth';

// Configure PDF.js worker - import from local package
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

// Get API URL from environment or use default
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// API endpoint (routes through backend to avoid CORS issues)
const AI_INTERVIEW_API = `${API_BASE_URL}/api/ai-interview/webhook`;

// Direct n8n webhook URL (kept for reference, but using backend proxy instead)
// const N8N_WEBHOOK_URL = 'https://firststepjob.app.n8n.cloud/webhook/66579a26-2c15-4b21-aca1-9f53082fda0d';

export interface InitialInterviewRequest {
  jobTitle: string;
  jobDescription: string;
  resumeText: string;
}

export interface FollowUpRequest {
  jobTitle: string;
  conversationHistory: string;
  lastQuestion: string;
  answer: string;
}

export interface InterviewResponse {
  question: string;
  conversationHistory: string;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

/**
 * Get the first interview question from AI
 */
export const getInitialQuestion = async (
  data: InitialInterviewRequest
): Promise<InterviewResponse> => {
  try {
    const response = await axios.post<InterviewResponse>(AI_INTERVIEW_API, {
      jobTitle: data.jobTitle,
      jobDescription: data.jobDescription,
      resumeText: data.resumeText,
      conversationHistory: '' // Empty for initial question
    });

    return {
      question: response.data.question,
      conversationHistory: response.data.conversationHistory,
      tokenUsage: response.data.tokenUsage
    };
  } catch (error) {
    console.error('Error getting initial question:', error);
    throw new Error('Failed to get initial interview question. Please try again.');
  }
};

/**
 * Get a follow-up interview question based on the user's answer
 */
export const getFollowUpQuestion = async (
  data: FollowUpRequest
): Promise<InterviewResponse> => {
  try {
    const response = await axios.post<InterviewResponse>(AI_INTERVIEW_API, {
      jobTitle: data.jobTitle,
      conversationHistory: data.conversationHistory,
      lastQuestion: data.lastQuestion,
      answer: data.answer
    });

    return {
      question: response.data.question,
      conversationHistory: response.data.conversationHistory,
      tokenUsage: response.data.tokenUsage
    };
  } catch (error) {
    console.error('Error getting follow-up question:', error);
    throw new Error('Failed to get follow-up question. Please try again.');
  }
};

/**
 * Extract text from PDF files using PDF.js
 */
const extractPDFText = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  
  let fullText = '';
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(' ');
    fullText += pageText + '\n';
  }
  
  return fullText.trim();
};

/**
 * Extract text from DOC/DOCX files using Mammoth
 */
const extractDocText = async (file: File): Promise<string> => {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value.trim();
};

/**
 * Extract text from TXT files
 */
const extractTxtText = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const text = e.target?.result as string;
      resolve(text || '');
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
};

/**
 * Extract text from SDE files (treating as plain text)
 */
const extractSdeText = async (file: File): Promise<string> => {
  // SDE files might be plain text or have specific format
  // Try reading as text first
  try {
    return await extractTxtText(file);
  } catch (error) {
    throw new Error('Could not extract text from SDE file. Please copy and paste the text manually.');
  }
};

/**
 * Extract text from resume files - supports all common formats
 * Supports: PDF, DOC, DOCX, TXT, SDE
 */
export const extractTextFromPDF = async (file: File): Promise<string> => {
  const fileExtension = file.name.split('.').pop()?.toLowerCase();
  
  try {
    console.log(`📄 Extracting text from ${fileExtension?.toUpperCase()} file...`);
    
    switch (fileExtension) {
      case 'pdf':
        return await extractPDFText(file);
        
      case 'doc':
      case 'docx':
        return await extractDocText(file);
        
      case 'txt':
        return await extractTxtText(file);
        
      case 'sde':
        return await extractSdeText(file);
        
      default:
        throw new Error(`Unsupported file type: ${fileExtension}. Supported types: PDF, DOC, DOCX, TXT, SDE`);
    }
  } catch (error: any) {
    console.error(`❌ Error extracting text from ${fileExtension}:`, error);
    throw new Error(`Failed to extract text from ${fileExtension?.toUpperCase()} file: ${error.message}`);
  }
};

/**
 * Check if backend API is configured
 */
export const isN8nConfigured = (): boolean => {
  // Always return true since we're using backend proxy now
  // The backend handles the n8n webhook configuration
  return true;
};

/**
 * Speech-to-Text using Web Speech API
 */
export class SpeechToTextService {
  private recognition: any = null;
  private isListening: boolean = false;

  constructor() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
    }
  }

  isSupported(): boolean {
    return this.recognition !== null;
  }

  startListening(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError?: (error: any) => void,
    onEnd?: () => void
  ): void {
    if (!this.recognition) {
      onError?.(new Error('Speech recognition not supported'));
      return;
    }

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        onResult(finalTranscript.trim(), true);
      } else if (interimTranscript) {
        onResult(interimTranscript.trim(), false);
      }
    };

    // Handle when recognition ends (important for capturing final transcript)
    this.recognition.onend = () => {
      console.log('Speech recognition ended');
      this.isListening = false;
      onEnd?.();
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      onError?.(event.error);
      this.isListening = false;
    };

    this.recognition.start();
    this.isListening = true;
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      // Don't set isListening to false here, let onend handle it
      // this ensures any final results are captured
    }
  }

  getIsListening(): boolean {
    return this.isListening;
  }
}

/**
 * Text-to-Speech using Web Speech API
 */
export class TextToSpeechService {
  private synthesis: SpeechSynthesis | null = null;
  private utterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if ('speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
    }
  }

  isSupported(): boolean {
    return this.synthesis !== null;
  }

  speak(
    text: string,
    options?: {
      rate?: number;
      pitch?: number;
      volume?: number;
      voice?: SpeechSynthesisVoice;
      onEnd?: () => void;
      onError?: (error: any) => void;
    }
  ): void {
    if (!this.synthesis) {
      options?.onError?.(new Error('Speech synthesis not supported'));
      return;
    }

    // Cancel any ongoing speech
    this.stop();

    this.utterance = new SpeechSynthesisUtterance(text);
    this.utterance.rate = options?.rate || 1.0;
    this.utterance.pitch = options?.pitch || 1.0;
    this.utterance.volume = options?.volume || 1.0;

    if (options?.voice) {
      this.utterance.voice = options.voice;
    }

    this.utterance.onend = () => {
      options?.onEnd?.();
    };

    this.utterance.onerror = (event) => {
      // 'interrupted' is normal when user navigates or stops speech
      if (event.error !== 'interrupted') {
        console.error('Speech synthesis error:', event.error);
        options?.onError?.(event);
      } else {
        // Just log as info, not an error
        console.log('Speech interrupted (normal behavior)');
      }
    };

    this.synthesis.speak(this.utterance);
  }

  stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  pause(): void {
    if (this.synthesis) {
      this.synthesis.pause();
    }
  }

  resume(): void {
    if (this.synthesis) {
      this.synthesis.resume();
    }
  }

  getVoices(): SpeechSynthesisVoice[] {
    if (!this.synthesis) return [];
    return this.synthesis.getVoices();
  }

  isSpeaking(): boolean {
    return this.synthesis?.speaking || false;
  }
}

