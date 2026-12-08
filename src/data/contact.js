import { ABOUT_CONTENT } from './about.js';

/**
 * Centralized configuration for the Connect smartphone experience.
 * Reuses existing portfolio data (name, bio, GitHub handle, resume PDF path)
 * and keeps unlinked endpoints clearly configurable without invented URLs.
 */
export const CONTACT_CONFIG = {
  wordmark: 'byT',
  heading: "LET'S CONNECT.",
  subtitle: 'A little space to find me around the internet.',
  owner: {
    name: 'Tarun Kumar',
    role: 'Fourth-year ECE student · Software Developer',
    location: 'VIT Vellore, India',
    resumePreview:
      'Building software, exploring AI, and turning ideas into thoughtful products.',
  },
  github: {
    id: 'github',
    label: 'GitHub',
    handle: '@tarun7kumar',
    url: 'https://github.com/tarun7kumar',
  },
  linkedin: {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'tarun7kumar',
    url: 'https://www.linkedin.com/in/tarun7kumar/',
  },
  mail: {
    id: 'mail',
    label: 'Mail',
    email: 'tkofficial2004@gmail.com',
    subject: "Let's connect — from byT portfolio",
  },
  arcade: {
    id: 'arcade',
    label: 'Arcade',
  },
  get resumePdfUrl() {
    return ABOUT_CONTENT.resume?.pdfUrl?.trim() || '';
  },
};
