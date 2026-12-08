import aboutPortrait from '../../picturess/Untitled Design (7) (1).png';
import archiveScrapbookCard from '../../picturess/Tarun’s Personal Archive Scrapbook (1).png';
import resumeButtonImage from '../../picturess/Hand-Drawn Resume Pill Icon.png';
import hindiSignatureImage from '../../picturess/Bold Hand-Drawn Devanagari Text (1).png';

/**
 * Editorial content and approved image assets for the About section.
 * Keep copy, resume PDF link, and asset references isolated here for quick updates.
 */
export const ABOUT_CONTENT = {
  portrait: {
    src: aboutPortrait,
    width: 1701,
    height: 2081,
    alt: 'Black-and-white halftone portrait of Tarun with a burnt-orange cutout outline and byTarun handwritten tag',
  },
  heading: {
    prefix: "Hello, I'm",
    name: 'Tarun.',
  },
  paragraphs: [
    "I'm a fourth-year Electronics and Communication Engineering student who enjoys building software, exploring AI, and turning ideas into useful experiences.",
    "I'm curious by nature, always learning, and interested in the details that make products thoughtful and useful.",
  ],
  resume: {
    label: 'Resume',
    // Set this to your resume PDF path (e.g. '/resume.pdf' in public/) or URL when available
    pdfUrl: '',
    image: {
      src: resumeButtonImage,
      width: 2172,
      height: 724,
      alt: "Hand-drawn Resume button — open Tarun's resume PDF in a new tab",
    },
  },
  archiveCard: {
    src: archiveScrapbookCard,
    width: 1199,
    height: 1312,
    alt: "Tarun's Personal Archive scrapbook card with portrait polaroids, profile details, interests, hobbies, favorite music genres, and motto",
  },
  hindiSignature: {
    src: hindiSignatureImage,
    width: 2172,
    height: 724,
    alt: 'Handwritten Devanagari signature for Tarun (तरुण)',
  },
};
