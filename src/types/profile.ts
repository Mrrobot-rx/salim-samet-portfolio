/**
 * Profile Data Types
 * Centralized type definitions for the portfolio
 */

export interface Experience {
  id: string;
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  responsibilities: string[];
  type: 'professional' | 'practical';
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startYear: number;
  endYear: number | 'present';
  completed: boolean;
  description?: string;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId?: string;
  url?: string;
}

export interface Language {
  id: string;
  name: string;
  nativeName: string;
  code: string;
  proficiency: 'native' | 'fluent' | 'b2' | 'b1' | 'a2' | 'a1';
  rtl?: boolean;
  flag?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: 'technical' | 'creative' | 'productivity' | 'ai' | 'os';
  proficiency: number; // 1-100
  icon?: string;
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  purpose: string;
  features: string[];
  technologies: string[];
  status: 'concept' | 'in-progress' | 'prototype' | 'completed';
  startDate: string;
  endDate?: string;
  category: 'ai-platform' | 'nutrition' | 'it-support' | 'creative';
  images: string[];
  links: {
    demo?: string;
    repo?: string;
    caseStudy?: string;
  };
  honestStatus: string; // Transparent development status
}

export interface ProfileData {
  name: string;
  title: string;
  tagline: string;
  location: string;
  email: string;
  /** WhatsApp display number exactly as the owner provided it, e.g. "+213669989786". */
  phone?: string;
  whatsapp?: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
  bio: string;
  experience: Experience[];
  education: Education[];
  certificates: Certificate[];
  languages: Language[];
  skills: Skill[];
  projects: Project[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  language?: string;
}

export interface VoiceState {
  isRecording: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  transcript: string;
  error?: string;
}

export interface ImageGenerationState {
  prompt: string;
  images: GeneratedImage[];
  isGenerating: boolean;
  error?: string;
  history: GenerationHistory[];
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: Date;
  model?: string;
  dimensions?: { width: number; height: number };
}

export interface GenerationHistory {
  id: string;
  prompt: string;
  images: string[];
  timestamp: Date;
  status: 'completed' | 'failed' | 'generating';
}