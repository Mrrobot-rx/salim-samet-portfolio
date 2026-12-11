/**
 * Internationalization (i18n) System
 * Supports: English, French, Arabic, Algerian Darija
 * RTL support for Arabic and Darija
 */

export type SupportedLocale = 'en' | 'fr' | 'ar' | 'ar-DZ';

export interface LocaleConfig {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  rtl: boolean;
  flag: string;
}

export const locales: LocaleConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', rtl: false, flag: '🇺🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', rtl: false, flag: '🇫🇷' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', rtl: true, flag: '🇸🇦' },
  { code: 'ar-DZ', name: 'Algerian Darija', nativeName: 'الدارجة الجزائرية', rtl: true, flag: '🇩🇿' },
];

export const defaultLocale: SupportedLocale = 'en';

export function isRTL(locale: SupportedLocale): boolean {
  const config = locales.find((l) => l.code === locale);
  return config?.rtl ?? false;
}

export function getLocaleConfig(locale: SupportedLocale): LocaleConfig {
  return locales.find((l) => l.code === locale) ?? locales[0];
}

// Translation keys type
export type TranslationKeys = {
  // Navigation
  nav: {
    signal: string;
    mindset: string;
    journey: string;
    capabilities: string;
    lab: string;
    knowledge: string;
    connections: string;
    nextSignal: string;
  };
  // Hero / The Signal
  hero: {
    greeting: string;
    role: string;
    introduction: string;
    cta: string;
    primaryWork: string;
    enterWorld: string;
    contact: string;
    scrollHint: string;
    stats: {
      experience: string;
      projects: string;
      languages: string;
      certificates: string;
    };
  };
  // About / The Mindset
  about: {
    title: string;
    subtitle: string;
    philosophy: string;
    approach: string;
    values: string;
    valueItems: {
      curiosity: { label: string; desc: string };
      craftsmanship: { label: string; desc: string };
      empathy: { label: string; desc: string };
      transparency: { label: string; desc: string };
    };
  };
  // Experience / The Journey
  journey: {
    title: string;
    subtitle: string;
    professional: string;
    practical: string;
    education: string;
    timeline: string;
  };
  // Skills / The Capabilities
  capabilities: {
    title: string;
    subtitle: string;
    categories: {
      technical: string;
      creative: string;
      productivity: string;
      ai: string;
      os: string;
    };
    proficiency: string;
    outcomeLabel: string;
    outcomes: {
      technical: string;
      creative: string;
      productivity: string;
      ai: string;
      os: string;
    };
  };
  // Projects / The Lab
  lab: {
    title: string;
    subtitle: string;
    projects: {
      goabroad: {
        title: string;
        tagline: string;
        status: string;
        honestStatus: string;
      };
      nutrivox: {
        title: string;
        tagline: string;
        status: string;
        honestStatus: string;
      };
      itSupport: {
        title: string;
        tagline: string;
        status: string;
        honestStatus: string;
      };
      creative: {
        title: string;
        tagline: string;
        status: string;
        honestStatus: string;
      };
    };
    viewCaseStudy: string;
    techStack: string;
    features: string;
    purpose: string;
    contribution: string;
    categories: {
      aiPlatform: string;
      nutrition: string;
      itSupport: string;
      creative: string;
    };
  };
  // Certificates / The Knowledge
  knowledge: {
    title: string;
    subtitle: string;
    certificates: string;
    education: string;
    issuedBy: string;
    date: string;
    credentialId: string;
    viewCertificate: string;
  };
  // Languages / Global Connections
  connections: {
    title: string;
    subtitle: string;
    proficiency: {
      native: string;
      fluent: string;
      b2: string;
      b1: string;
      a1: string;
    };
  };
  // Contact / The Next Signal
  contact: {
    title: string;
    subtitle: string;
    form: {
      name: string;
      email: string;
      subject: string;
      message: string;
      send: string;
      sending: string;
      success: string;
      error: string;
      selectToSend: string;
      exportNote: string;
      subjects: {
        collaboration: string;
        freelance: string;
        employment: string;
        speaking: string;
        other: string;
      };
      validation: {
        nameRequired: string;
        emailInvalid: string;
        messageRequired: string;
      };
    };
    info: {
      email: string;
      whatsapp: string;
      location: string;
      availability: string;
    };
    social: string;
  };
  // Digital World intro
  intro: {
    bootLines: string[];
    enter: string;
    explore: string;
    note: string;
    replay: string;
    welcome: string;
    beginsHere: string;
    skip: string;
    tagline: string;
    detected: string;
    powering: string;
    signalLabel: string;
  };
  // Digital World destinations / portal map
  world: {
    title: string;
    subtitle: string;
    explore3d: string;
    explore3dNote: string;
    exit3d: string;
    quality: string;
    qualityAuto: string;
    qualityHigh: string;
    qualityBalanced: string;
    qualityBattery: string;
    hub: string;
    discovered: string;
    controlsHint: string;
    controlsMove: string;
    controlsInteract: string;
    controlsMap: string;
    controlsClose: string;
    joystickLabel: string;
    interactPrompt: string;
    interactAction: string;
    webglUnavailable: string;
    batterySaverNote: string;
    distanceLabel: string;
    returnHub: string;
    missionTitle: string;
    missionProgress: string;
    discoveryFound: string;
    allDiscovered: string;
    exploreAction: string;
    robotSignal: string;
    robotSignalHint: string;
    destinations: {
      signalCore: string;
      origin: string;
      systems: string;
      innovationLab: string;
      creativeDimension: string;
      memoryArchive: string;
      globalGateway: string;
      transmission: string;
    };
  };
  // Mr Robot Assistant
  assistant: {
    title: string;
    subtitle: string;
    modeLive: string;
    modeOffline: string;
    stop: string;
    retry: string;
    speak: string;
    suggestions: string[];
    placeholder: string;
    send: string;
    clear: string;
    copy: string;
    copied: string;
    voice: {
      start: string;
      stop: string;
      listening: string;
      processing: string;
      speaking: string;
      error: string;
      permissionDenied: string;
      notSupported: string;
      interrupt: string;
      mute: string;
      unmute: string;
      tapToSpeak: string;
      tapToStop: string;
    };
    transcribe: {
      title: string;
      record: string;
      stop: string;
      upload: string;
      transcribing: string;
      hint: string;
      copy: string;
      copied: string;
      error: string;
      unavailable: string;
      dropAudio: string;
    };
    navigation: {
      title: string;
      goTo: string;
      sections: string[];
    };
    thinking: string;
    error: string;
    contextual: {
      hub: string;
      signal: string;
      origin: string;
      systems: string;
      lab: string;
      privacyNote: string;
      privacyOff: string;
      creative: string;
      knowledge: string;
      connections: string;
      contact: string;
    };
  };
  // Creative Lab
  creativeLab: {
    title: string;
    subtitle: string;
    prompt: {
      label: string;
      placeholder: string;
      examples: string;
      generate: string;
      generating: string;
    };
    image: {
      preview: string;
      download: string;
      retry: string;
      error: string;
      errors: {
        notConfigured: string;
        rateLimited: string;
        auth: string;
        invalidRequest: string;
        modelUnavailable: string;
        upstreamUnavailable: string;
        noImageReturned: string;
        network: string;
      };
    };
    history: {
      title: string;
      empty: string;
      clear: string;
    };
    status: {
      ready: string;
      generating: string;
      completed: string;
      failed: string;
    };
    providerNotice: string;
    unavailableTitle: string;
    unavailableNote: string;
    style: {
      label: string;
      cosmic: string;
      circuit: string;
      minimal: string;
      vibrant: string;
    };
    copyPrompt: string;
    promptCopied: string;
    downloadNote: string;
    generatingNote: string;
    artwork: {
      orbit: string;
      dunes: string;
      garden: string;
    };
  };
  // Common
  common: {
    loading: string;
    error: string;
    retry: string;
    close: string;
    back: string;
    next: string;
    previous: string;
    readMore: string;
    viewDetails: string;
    status: {
      concept: string;
      inProgress: string;
      prototype: string;
      completed: string;
    };
  };
  // Footer
  footer: {
    rights: string;
    builtWith: string;
    privacy: string;
    terms: string;
  };
  // Section micro-copy (Phase 2.5 localization sweep)
  sections: {
    quickFacts: string;
    basedIn: string;
    languages: string;
    skillsTracked: string;
    projects: string;
    certificates: string;
    yearsExperience: string;
    completed: string;
    incomplete: string;
    present: string;
    allSkills: string;
    getInTouch: string;
    getInTouchDesc: string;
    honestStatus: string;
    languageStats: {
      languages: string;
      rtlLanguages: string;
      fluentPlus: string;
    };
    languageDescriptions: {
      ar: string;
      arDZ: string;
      en: string;
      fr: string;
      de: string;
    };
  };
};

// English translations (base)
export const en: TranslationKeys = {
  nav: {
    signal: 'THE SIGNAL',
    mindset: 'THE MINDSET',
    journey: 'THE JOURNEY',
    capabilities: 'THE CAPABILITIES',
    lab: 'THE LAB',
    knowledge: 'THE KNOWLEDGE',
    connections: 'GLOBAL CONNECTIONS',
    nextSignal: 'THE NEXT SIGNAL',
  },
  hero: {
    greeting: 'Hello, I\'m Salim Samet.',
    role: 'IT SUPPORT · AI & WORKFLOW AUTOMATION · DIGITAL SOLUTIONS',
    introduction: 'Building practical digital solutions through technology, AI and automation — IT support, intelligent workflows, product concepts and creative technology.',
    cta: 'Explore the Universe',
    primaryWork: 'Explore My Work',
    enterWorld: 'Enter The Digital World',
    contact: 'Contact Me',
    scrollHint: 'Scroll to begin',
    stats: {
      experience: 'Years Experience',
      projects: 'Major Projects',
      languages: 'Languages',
      certificates: 'Certificates',
    },
  },
  about: {
    title: 'THE MINDSET',
    subtitle: 'Professional identity and core philosophy',
    philosophy: 'Technology should amplify human potential, not replace it. Every solution starts with understanding the person behind the problem.',
    approach: 'I bridge 7+ years of hands-on technical troubleshooting with modern AI-assisted development. This hybrid perspective — practical repair mindset meets cutting-edge tooling — lets me build solutions that are both technically sound and genuinely useful.',
    values: 'Core Values',
    valueItems: {
      curiosity: {
        label: 'Relentless Curiosity',
        desc: 'Always asking "what if?" and "why not?" — the engine behind every project here.',
      },
      craftsmanship: {
        label: 'Quiet Craftsmanship',
        desc: 'Code, design, and systems built with care. Details matter, especially the invisible ones.',
      },
      empathy: {
        label: 'Human-First Empathy',
        desc: 'Technology serves people. Every decision filtered through: does this make someone\'s life better?',
      },
      transparency: {
        label: 'Radical Transparency',
        desc: 'Honest about what works, what doesn\'t, and what\'s still just an idea. No fake metrics.',
      },
    },
  },
  journey: {
    title: 'THE JOURNEY',
    subtitle: 'Experience, education, and the path that led here',
    professional: 'Professional Experience',
    practical: 'Practical Experience',
    education: 'Education',
    timeline: 'Timeline',
  },
  capabilities: {
    title: 'THE CAPABILITIES',
    subtitle: 'Technical, creative, and AI-powered skills',
    categories: {
      technical: 'Technical',
      creative: 'Creative',
      productivity: 'Productivity',
      ai: 'AI & Automation',
      os: 'Operating Systems',
    },
    proficiency: 'Proficiency',
    outcomeLabel: 'Practical outcome',
    outcomes: {
      technical: 'Diagnose, repair and maintain computers — hardware, data recovery, custom builds.',
      creative: 'Brand, social and video content built with design tools and AI-assisted workflows.',
      productivity: 'Office suites and collaboration tools that keep day-to-day work organized.',
      ai: 'AI-assisted development and n8n workflows that remove repetitive manual tasks.',
      os: 'Windows and GNU/Linux installed, configured, secured and supported.',
    },
  },
  lab: {
    title: 'THE LAB',
    subtitle: 'Project case studies — concepts, prototypes, and real work',
    projects: {
      goabroad: {
        title: 'GOABROAD AI',
        tagline: 'International Opportunities Platform Concept',
        status: 'Concept',
        honestStatus: 'Early concept phase. No code written, no users, no funding. Core user flows and data models designed. Seeking validation and potential collaborators.',
      },
      nutrivox: {
        title: 'NUTRIVOX',
        tagline: 'Algerian Nutrition & Food Intelligence Concept',
        status: 'Concept',
        honestStatus: 'Concept and research phase. Food database research initiated. No mobile app developed. Requires nutritionist collaboration and regulatory review for health claims.',
      },
      itSupport: {
        title: 'IT SUPPORT & DIGITAL SOLUTIONS',
        tagline: 'Comprehensive Technical Services',
        status: 'Active',
        honestStatus: 'Active service offering with real clients. 7+ years practical experience. Continuously expanding service scope to include automation and cloud solutions.',
      },
      creative: {
        title: 'DIGITAL CREATIVITY',
        tagline: 'Visual Design & Content Creation',
        status: 'Active',
        honestStatus: 'Active freelance practice. Portfolio of real client work. Actively integrating AI tools into creative pipeline. No agency or team — solo practitioner.',
      },
    },
    viewCaseStudy: 'View Case Study',
    techStack: 'Tech Stack',
    features: 'Key Features',
    purpose: 'Purpose',
    contribution: 'My contribution',
    categories: {
      aiPlatform: 'AI Platform',
      nutrition: 'Nutrition & Health',
      itSupport: 'IT Services',
      creative: 'Digital Creative',
    },
  },
  knowledge: {
    title: 'THE KNOWLEDGE',
    subtitle: 'Certificates, education, and continuous learning',
    certificates: 'Certificates',
    education: 'Education',
    issuedBy: 'Issued by',
    date: 'Date',
    credentialId: 'Credential ID',
    viewCertificate: 'View Certificate',
  },
  connections: {
    title: 'GLOBAL CONNECTIONS',
    subtitle: 'Languages that connect worlds',
    proficiency: {
      native: 'Native',
      fluent: 'Fluent',
      b2: 'Upper Intermediate (B2)',
      b1: 'Intermediate (B1)',
      a1: 'Beginner (A1)',
    },
  },
  contact: {
    title: 'THE NEXT SIGNAL',
    subtitle: 'Ready to connect? Let\'s start a conversation.',
    form: {
      name: 'Name',
      email: 'Email',
      subject: 'Subject',
      message: 'Message',
      send: 'Send Signal',
      sending: 'Transmitting...',
      success: 'Your message is ready!',
      error: 'Transmission failed. Please try again.',
      selectToSend: 'Select a subject to send',
      exportNote: 'This preview copies your message as text. Direct email delivery requires a server connection.',
      subjects: {
        collaboration: 'Collaboration Opportunity',
        freelance: 'Freelance Project',
        employment: 'Employment Inquiry',
        speaking: 'Speaking Engagement',
        other: 'Other',
      },
      validation: {
        nameRequired: 'Please enter your name.',
        emailInvalid: 'Please enter a valid email address.',
        messageRequired: 'Please write a message.',
      },
    },
    info: {
      email: 'Salimsamet00@gmail.com',
      whatsapp: 'WhatsApp',
      location: 'Algeria',
      availability: 'Open to opportunities & collaborations',
    },
    social: 'Connect Elsewhere',
  },
  intro: {
    bootLines: ['SYSTEM INITIALIZING', 'ESTABLISHING NEURAL LINK', 'SCANNING ORBITAL NETWORK', 'LOADING EXPLORATION ENVIRONMENT', 'IDENTITY VERIFIED'],
    enter: 'ENTER THE WORLD',
    explore: 'EXPLORE WITHOUT INTRO',
    note: 'A short, skippable entrance. The full portfolio remains one click away.',
    replay: 'Replay intro',
    welcome: 'WELCOME TO SALIM SAMET\'S DIGITAL WORLD',
    beginsHere: 'YOUR EXPLORATION BEGINS HERE',
    skip: 'SKIP INTRO',
    tagline: 'An interactive universe of technology, creativity and exploration.',
    detected: 'EXPLORER DETECTED.',
    powering: 'POWERING UP...',
    signalLabel: 'MR ROBOT SIGNAL',
  },
  world: {
    title: 'THE DIGITAL WORLD MAP',
    subtitle: 'Eight destinations. One continuous signal.',
    explore3d: 'EXPLORE THE STATION',
    explore3dNote: 'Walk the orbital station with the robot explorer, or continue with the accessible portfolio below.',
    exit3d: 'Exit 3D',
    quality: '3D quality',
    qualityAuto: 'Auto',
    qualityHigh: 'High',
    qualityBalanced: 'Balanced',
    qualityBattery: 'Battery saver',
    hub: 'CENTRAL HUB',
    discovered: 'discovered',
    controlsHint: 'Walk the station and interact with each terminal.',
    controlsMove: 'Move',
    controlsInteract: 'Interact',
    controlsMap: 'Map',
    controlsClose: 'Close',
    joystickLabel: 'Movement joystick',
    interactPrompt: 'Press E or tap Interact',
    interactAction: 'INTERACT',
    webglUnavailable: '3D is unavailable on this device/browser, so the full accessible portfolio is shown instead.',
    batterySaverNote: 'Battery saver is on: reduced resolution and motion.',
    distanceLabel: 'm away',
    returnHub: 'Return to hub',
    missionTitle: 'Mission',
    missionProgress: 'destinations discovered',
    discoveryFound: 'Destination discovered',
    allDiscovered: 'All destinations discovered. Well done, explorer.',
    exploreAction: 'EXPLORE',
    robotSignal: 'MR ROBOT',
    robotSignalHint: 'Talk to Mr Robot',
    destinations: {
      signalCore: 'SIGNAL CORE',
      origin: 'ORIGIN',
      systems: 'SYSTEMS',
      innovationLab: 'INNOVATION LAB',
      creativeDimension: 'CREATIVE DIMENSION',
      memoryArchive: 'MEMORY ARCHIVE',
      globalGateway: 'GLOBAL GATEWAY',
      transmission: 'TRANSMISSION',
    },
  },
  assistant: {
    title: 'MR ROBOT',
    subtitle: 'Portfolio guide — offline preview (no live AI connected yet)',
    modeLive: 'Live AI connected',
    modeOffline: 'Offline mode — portfolio knowledge base',
    stop: 'Stop',
    retry: 'Retry',
    speak: 'Listen',
    suggestions: ['Who is Salim?', 'Show his skills', 'His projects', 'How to contact him'],
    placeholder: 'Ask me anything about Salim\'s work, skills, or projects...',
    send: 'Send',
    clear: 'Clear Chat',
    copy: 'Copy',
    copied: 'Copied!',
    voice: {
      start: 'Start Voice',
      stop: 'Stop Voice',
      listening: 'Listening...',
      processing: 'Processing...',
      speaking: 'Speaking...',
      error: 'Voice error occurred',
      permissionDenied: 'Microphone permission denied',
      notSupported: 'Voice not supported in this browser',
      interrupt: 'Interrupt',
      mute: 'Mute replies',
      unmute: 'Unmute replies',
      tapToSpeak: 'Tap to speak',
      tapToStop: 'Tap to stop',
    },
    transcribe: {
      title: 'Transcribe audio',
      record: 'Record',
      stop: 'Stop',
      upload: 'Upload audio',
      transcribing: 'Transcribing...',
      hint: 'Record a short clip or upload audio (webm, mp4, wav, mp3 — under ~2 MB). Audio is sent only for transcription and is not stored.',
      copy: 'Copy transcript',
      copied: 'Transcript copied!',
      error: 'Transcription failed. Please try again.',
      unavailable: 'Transcription is not connected yet — use the microphone button in chat for live browser speech instead.',
      dropAudio: 'Drop an audio file to transcribe',
    },
    navigation: {
      title: 'Quick Navigation',
      goTo: 'Go to',
      sections: ['Signal', 'Mindset', 'Journey', 'Capabilities', 'Lab', 'Knowledge', 'Connections', 'Next Signal'],
    },
    thinking: 'Thinking...',
    error: 'Something went wrong. Please try again.',
    contextual: {
      hub: 'Welcome to the central hub. Eight destinations surround you — ask me where to begin.',
      signal: 'You are at the Signal Core. This is Salim in one signal.',
      origin: 'Welcome to Origin — philosophy, background and the path so far.',
      systems: 'You are in the Systems sector. I can explain Salim\'s IT support experience and skills.',
      lab: 'Welcome to the Innovation Lab. Would you like to explore his projects?',
      privacyNote: 'Conversation history is saved on this device only when you enable it. You can clear it any time.',
      privacyOff: 'History saving is off. Nothing from this chat is stored on this device.',
      creative: 'Welcome to the Creative Dimension — design, artwork and the Creative Lab.',
      knowledge: 'Welcome to the Memory Archive. Here you can explore experience, education and certificates.',
      connections: 'Welcome to the Global Gateway — five languages that connect worlds.',
      contact: 'You are at Transmission. Email, WhatsApp, GitHub and LinkedIn are all here.',
    },
  },
  creativeLab: {
    title: 'CREATIVE LAB',
    subtitle: 'AI Image Generation Studio',
    prompt: {
      label: 'Prompt',
      placeholder: 'Describe the image you want to create...',
      examples: 'Example Prompts',
      generate: 'Generate',
      generating: 'Generating...',
    },
    image: {
      preview: 'Preview',
      download: 'Download',
      retry: 'Retry',
      error: 'Failed to generate image. Please try again.',
      errors: {
        notConfigured: 'Live generation is not connected on the server yet (no provider key configured), so generation stays off.',
        rateLimited: 'The image provider is rate-limited or out of quota right now. Please wait a minute and try again.',
        auth: 'The image provider rejected the server credentials, so generation cannot run. This is a site configuration issue.',
        invalidRequest: 'The provider rejected this prompt. Try a shorter or simpler description.',
        modelUnavailable: 'The configured image model is unavailable right now. Please try again later.',
        upstreamUnavailable: 'The image provider is temporarily unavailable. Please try again in a moment.',
        noImageReturned: 'The provider returned no image for this prompt. Try rephrasing it.',
        network: 'Could not reach the image service. Check your connection and try again.',
      },
    },
    history: {
      title: 'Generation History',
      empty: 'No generations yet. Create your first image!',
      clear: 'Clear History',
    },
    status: {
      ready: 'Ready',
      generating: 'Generating...',
      completed: 'Completed',
      failed: 'Failed',
    },
    providerNotice: 'Image generation uses a server-side AI provider configured by the site owner. Generation stays off until a provider key is set on the server — nothing here is faked.',
    unavailableTitle: 'Live generation not connected',
    unavailableNote: 'No image provider is configured on the server yet, so generation stays off. The procedural artwork below is generated in code — nothing here is faked.',
    style: {
      label: 'Style',
      cosmic: 'Cosmic',
      circuit: 'Circuit',
      minimal: 'Minimal',
      vibrant: 'Vibrant',
    },
    copyPrompt: 'Copy prompt',
    promptCopied: 'Prompt copied!',
    downloadNote: 'The generated image is returned to your browser only and is not stored on the server.',
    generatingNote: 'Generating on the server — this can take a few seconds.',
    artwork: {
      orbit: 'Orbit Signal — procedural SVG, generated in code',
      dunes: 'Desert Circuit — procedural SVG, generated in code',
      garden: 'Data Garden — procedural SVG, generated in code',
    },
  },
  common: {
    loading: 'Loading...',
    error: 'An error occurred',
    retry: 'Retry',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
    readMore: 'Read more',
    viewDetails: 'View details',
    status: {
      concept: 'Concept',
      inProgress: 'In Progress',
      prototype: 'Prototype',
      completed: 'Completed',
    },
  },
  footer: {
    rights: 'All rights reserved.',
    builtWith: 'Built with React, TypeScript, and human curiosity.',
    privacy: 'Privacy',
    terms: 'Terms',
  },
  sections: {
    quickFacts: 'Quick Facts',
    basedIn: 'Based In',
    languages: 'Languages',
    skillsTracked: 'Skills Tracked',
    projects: 'Projects',
    certificates: 'Certificates',
    yearsExperience: 'Years Experience',
    completed: 'Completed',
    incomplete: 'Incomplete',
    present: 'Present',
    allSkills: 'All Skills',
    getInTouch: 'Get In Touch',
    getInTouchDesc: 'I\'m always open to discussing new projects, creative ideas, or opportunities to be part of your vision.',
    honestStatus: 'Honest Status',
    languageStats: {
      languages: 'Languages',
      rtlLanguages: 'RTL Languages',
      fluentPlus: 'Fluent+',
    },
    languageDescriptions: {
      ar: 'Native Arabic speaker with full literacy in Modern Standard Arabic.',
      arDZ: 'Native speaker of Algerian Darija, the Maghrebi Arabic dialect spoken in Algeria.',
      en: 'Upper-intermediate English (B2) — comfortable in professional and technical contexts.',
      fr: 'Intermediate French (B1) — functional for daily communication and reading.',
      de: 'Beginner German (A1) — basic phrases and vocabulary, currently learning.',
    },
  },
};

// French translations
export const fr: TranslationKeys = {
  nav: {
    signal: 'LE SIGNAL',
    mindset: 'L\'ÉTAT D\'ESPRIT',
    journey: 'LE PARCOURS',
    capabilities: 'LES CAPACITÉS',
    lab: 'LE LABO',
    knowledge: 'LE SAVOIR',
    connections: 'CONNEXIONS GLOBALES',
    nextSignal: 'LE PROCHAIN SIGNAL',
  },
  hero: {
    greeting: 'Bonjour, je suis Salim Samet.',
    role: 'SUPPORT IT · IA & AUTOMATISATION · SOLUTIONS NUMÉRIQUES',
    introduction: 'Je construis des solutions numériques pratiques grâce à la technologie, à l’IA et à l’automatisation — support IT, flux intelligents, concepts produits et technologie créative.',
    cta: 'Explorer l\'Univers',
    primaryWork: 'Découvrir mon travail',
    enterWorld: 'Entrer dans le monde numérique',
    contact: 'Me contacter',
    scrollHint: 'Faites défiler pour commencer',
    stats: {
      experience: 'Années d’expérience',
      projects: 'Projets majeurs',
      languages: 'Langues',
      certificates: 'Certificats',
    },
  },
  about: {
    title: 'L\'ÉTAT D\'ESPRIT',
    subtitle: 'Identité professionnelle et philosophie centrale',
    philosophy: 'La technologie doit amplifier le potentiel humain, pas le remplacer. Chaque solution commence par comprendre la personne derrière le problème.',
    approach: 'Je combine 7+ années de dépannage technique pratique avec le développement assisté par IA moderne. Cette perspective hybride — esprit de réparation pratique rencontre outils de pointe — me permet de créer des solutions à la fois techniquement solides et réellement utiles.',
    values: 'Valeurs Fondamentales',
    valueItems: {
      curiosity: {
        label: 'Curiosité Inlassable',
        desc: 'Toujours demander "et si ?" et "pourquoi pas ?" — le moteur derrière chaque projet ici.',
      },
      craftsmanship: {
        label: 'Artisanat Discret',
        desc: 'Code, design et systèmes construits avec soin. Les détails comptent, surtout les invisibles.',
      },
      empathy: {
        label: 'Empathie Humaine d\'Abord',
        desc: 'La technologie sert les gens. Chaque décision filtrée par : cela améliore-t-il la vie de quelqu\'un ?',
      },
      transparency: {
        label: 'Transparence Radicale',
        desc: 'Honnête sur ce qui marche, ce qui ne marche pas, et ce qui n\'est qu\'une idée. Pas de fausses métriques.',
      },
    },
  },
  journey: {
    title: 'LE PARCOURS',
    subtitle: 'Expérience, éducation et le chemin qui a mené ici',
    professional: 'Expérience Professionnelle',
    practical: 'Expérience Pratique',
    education: 'Éducation',
    timeline: 'Chronologie',
  },
  capabilities: {
    title: 'LES CAPACITÉS',
    subtitle: 'Compétences techniques, créatives et alimentées par l\'IA',
    categories: {
      technical: 'Technique',
      creative: 'Créatif',
      productivity: 'Productivité',
      ai: 'IA & Automatisation',
      os: 'Systèmes d\'Exploitation',
    },
    proficiency: 'Maîtrise',
    outcomeLabel: 'Résultat pratique',
    outcomes: {
      technical: 'Diagnostiquer, réparer et maintenir les ordinateurs — matériel, récupération de données, montages sur mesure.',
      creative: 'Identité, contenu social et vidéo produits avec des outils de design et des flux assistés par IA.',
      productivity: 'Suites bureautiques et outils collaboratifs qui organisent le travail quotidien.',
      ai: 'Développement assisté par IA et flux n8n qui éliminent les tâches répétitives.',
      os: 'Windows et GNU/Linux installés, configurés, sécurisés et supportés.',
    },
  },
  lab: {
    title: 'LE LABO',
    subtitle: 'Études de cas de projets — concepts, prototypes et vrai travail',
    projects: {
      goabroad: {
        title: 'GOABROAD AI',
        tagline: 'Concept de Plateforme d\'Opportunités Internationales',
        status: 'Concept',
        honestStatus: 'Phase de concept précoce. Aucun code écrit, aucun utilisateur, aucun financement. Flux utilisateurs et modèles de données conçus. Recherche de validation et collaborateurs potentiels.',
      },
      nutrivox: {
        title: 'NUTRIVOX',
        tagline: 'Concept d\'Intelligence Nutritionnelle & Alimentaire Algérienne',
        status: 'Concept',
        honestStatus: 'Phase de concept et recherche. Recherche sur la base de données alimentaire initiée. Aucune application mobile développée. Nécessite collaboration nutritionniste et révision réglementaire pour allégations santé.',
      },
      itSupport: {
        title: 'SUPPORT IT & SOLUTIONS NUMÉRIQUES',
        tagline: 'Services Techniques Complets',
        status: 'Actif',
        honestStatus: 'Service actif avec de vrais clients. 7+ années d\'expérience pratique. Expansion continue vers l\'automatisation et le cloud.',
      },
      creative: {
        title: 'CRÉATIVITÉ NUMÉRIQUE',
        tagline: 'Design Visuel & Création de Contenu',
        status: 'Actif',
        honestStatus: 'Pratique freelance active. Portfolio de vrais travaux clients. Intégration active d\'outils IA dans le pipeline créatif. Pas d\'agence ni d\'équipe — praticien solo.',
      },
    },
    viewCaseStudy: 'Voir l\'Étude de Cas',
    techStack: 'Stack Technique',
    features: 'Fonctionnalités Clés',
    purpose: 'Objectif',
    contribution: 'Ma contribution',
    categories: {
      aiPlatform: 'Plateforme IA',
      nutrition: 'Nutrition & Santé',
      itSupport: 'Services IT',
      creative: 'Créatif Numérique',
    },
  },
  knowledge: {
    title: 'LE SAVOIR',
    subtitle: 'Certificats, éducation et apprentissage continu',
    certificates: 'Certificats',
    education: 'Éducation',
    issuedBy: 'Délivré par',
    date: 'Date',
    credentialId: 'ID du Certificat',
    viewCertificate: 'Voir le Certificat',
  },
  connections: {
    title: 'CONNEXIONS GLOBALES',
    subtitle: 'Langues qui connectent les mondes',
    proficiency: {
      native: 'Langue Maternelle',
      fluent: 'Courant',
      b2: 'Intermédiaire Supérieur (B2)',
      b1: 'Intermédiaire (B1)',
      a1: 'Débutant (A1)',
    },
  },
  contact: {
    title: 'LE PROCHAIN SIGNAL',
    subtitle: 'Prêt à vous connecter ? Commençons une conversation.',
    form: {
      name: 'Nom',
      email: 'Email',
      subject: 'Sujet',
      message: 'Message',
      send: 'Envoyer le Signal',
      sending: 'Envoi en cours...',
      success: 'Votre message est prêt !',
      error: 'Échec de l\'envoi. Veuillez réessayer.',
      selectToSend: 'Sélectionnez un sujet pour envoyer',
      exportNote: 'Cet aperçu copie votre message sous forme de texte. L\'envoi direct par e-mail nécessite une connexion serveur.',
      subjects: {
        collaboration: 'Opportunité de collaboration',
        freelance: 'Projet freelance',
        employment: 'Demande d\'emploi',
        speaking: 'Intervention / conférence',
        other: 'Autre',
      },
      validation: {
        nameRequired: 'Veuillez saisir votre nom.',
        emailInvalid: 'Veuillez saisir une adresse e-mail valide.',
        messageRequired: 'Veuillez écrire un message.',
      },
    },
    info: {
      email: 'Salimsamet00@gmail.com',
      whatsapp: 'WhatsApp',
      location: 'Algérie',
      availability: 'Ouvert aux opportunités et collaborations',
    },
    social: 'Se Connecter Ailleurs',
  },
  intro: {
    bootLines: ['INITIALISATION DU SYSTÈME', 'LIAISON NEURALE EN COURS', 'ANALYSE DU RÉSEAU ORBITAL', 'CHARGEMENT DE L’ENVIRONNEMENT D’EXPLORATION', 'IDENTITÉ VÉRIFIÉE'],
    enter: 'ENTRER DANS LE MONDE',
    explore: 'EXPLORER SANS L’INTRODUCTION',
    note: 'Une ouverture courte et ignorable. Tout le portfolio reste à un clic.',
    replay: 'Rejouer l’introduction',
    welcome: 'BIENVENUE DANS LE MONDE NUMÉRIQUE DE SALIM SAMET',
    beginsHere: 'VOTRE EXPLORATION COMMENCE ICI',
    skip: 'PASSER L’INTRODUCTION',
    tagline: 'Un univers interactif de technologie, de créativité et d’exploration.',
    detected: 'EXPLORATEUR DÉTECTÉ.',
    powering: 'MISE SOUS TENSION...',
    signalLabel: 'SIGNAL MR ROBOT',
  },
  world: {
    title: 'CARTE DU MONDE NUMÉRIQUE',
    subtitle: 'Huit destinations. Un signal continu.',
    explore3d: 'EXPLORER LA STATION',
    explore3dNote: 'Parcourez la station orbitale avec le robot explorateur, ou continuez avec le portfolio accessible ci-dessous.',
    exit3d: 'Quitter la 3D',
    quality: 'Qualité 3D',
    qualityAuto: 'Auto',
    qualityHigh: 'Haute',
    qualityBalanced: 'Équilibrée',
    qualityBattery: 'Économie de batterie',
    hub: 'HUB CENTRAL',
    discovered: 'découvertes',
    controlsHint: 'Marchez dans la station et interagissez avec chaque terminal.',
    controlsMove: 'Se déplacer',
    controlsInteract: 'Interagir',
    controlsMap: 'Carte',
    controlsClose: 'Fermer',
    joystickLabel: 'Joystick de déplacement',
    interactPrompt: 'Appuyez sur E ou touchez Interagir',
    interactAction: 'INTERAGIR',
    webglUnavailable: 'La 3D est indisponible sur cet appareil/navigateur ; le portfolio accessible complet est donc affiché.',
    batterySaverNote: 'Économie de batterie activée : résolution et mouvement réduits.',
    distanceLabel: 'm',
    returnHub: 'Retour au hub',
    missionTitle: 'Mission',
    missionProgress: 'destinations découvertes',
    discoveryFound: 'Destination découverte',
    allDiscovered: 'Toutes les destinations découvertes. Bravo, explorateur.',
    exploreAction: 'EXPLORER',
    robotSignal: 'MR ROBOT',
    robotSignalHint: 'Parler à Mr Robot',
    destinations: {
      signalCore: 'SIGNAL CENTRAL',
      origin: 'ORIGINE',
      systems: 'SYSTÈMES',
      innovationLab: 'LABORATOIRE D’INNOVATION',
      creativeDimension: 'DIMENSION CRÉATIVE',
      memoryArchive: 'ARCHIVES MÉMOIRE',
      globalGateway: 'PORTE GLOBALE',
      transmission: 'TRANSMISSION',
    },
  },
  assistant: {
    title: 'MR ROBOT',
    subtitle: 'Guide du portfolio — aperçu hors ligne (IA en direct pas encore connectée)',
    modeLive: 'IA en direct connectée',
    modeOffline: 'Mode hors ligne — base de connaissances du portfolio',
    stop: 'Arrêter',
    retry: 'Réessayer',
    speak: 'Écouter',
    suggestions: ['Qui est Salim ?', 'Ses compétences', 'Ses projets', 'Le contacter'],
    placeholder: 'Demandez-moi n\'importe quoi sur le travail, les compétences ou les projets de Salim...',
    send: 'Envoyer',
    clear: 'Effacer la Conversation',
    copy: 'Copier',
    copied: 'Copié !',
    voice: {
      start: 'Démarrer la Voix',
      stop: 'Arrêter la Voix',
      listening: 'Écoute...',
      processing: 'Traitement...',
      speaking: 'Parle...',
      error: 'Erreur vocale',
      permissionDenied: 'Permission microphone refusée',
      notSupported: 'Voix non supportée dans ce navigateur',
      interrupt: 'Interrompre',
      mute: 'Couper le son des réponses',
      unmute: 'Réactiver le son des réponses',
      tapToSpeak: 'Appuyez pour parler',
      tapToStop: 'Appuyez pour arrêter',
    },
    transcribe: {
      title: 'Transcrire un audio',
      record: 'Enregistrer',
      stop: 'Arrêter',
      upload: 'Importer un audio',
      transcribing: 'Transcription...',
      hint: 'Enregistrez un court extrait ou importez un audio (webm, mp4, wav, mp3 — moins de ~2 Mo). L’audio n’est envoyé que pour la transcription et n’est pas conservé.',
      copy: 'Copier la transcription',
      copied: 'Transcription copiée !',
      error: 'Échec de la transcription. Réessayez.',
      unavailable: 'La transcription n’est pas encore connectée — utilisez plutôt le micro de la conversation pour la parole navigateur en direct.',
      dropAudio: 'Déposez un fichier audio à transcrire',
    },
    navigation: {
      title: 'Navigation Rapide',
      goTo: 'Aller à',
      sections: ['Signal', 'État d\'Esprit', 'Parcours', 'Capacités', 'Labo', 'Savoir', 'Connexions', 'Prochain Signal'],
    },
    thinking: 'Réflexion...',
    error: 'Quelque chose s\'est mal passé. Veuillez réessayer.',
    contextual: {
      hub: 'Bienvenue au hub central. Huit destinations vous entourent — demandez-moi par où commencer.',
      signal: 'Vous êtes au Signal Core. Voici Salim en un seul signal.',
      origin: 'Bienvenue à Origin — philosophie, parcours et chemin parcouru.',
      systems: 'Vous êtes dans le secteur Systems. Je peux expliquer l’expérience IT de Salim et ses compétences.',
      lab: 'Bienvenue au Innovation Lab. Souhaitez-vous découvrir ses projets ?',
      privacyNote: 'L\'historique est enregistré sur cet appareil uniquement si vous l\'activez. Vous pouvez l\'effacer à tout moment.',
      privacyOff: 'L\'enregistrement de l\'historique est désactivé. Rien de cette conversation n\'est stocké sur cet appareil.',
      creative: 'Bienvenue dans la Dimension Créative — design, visuels et le Creative Lab.',
      knowledge: 'Bienvenue aux Archives Mémoire. Parcours, formation et certificats y sont réunis.',
      connections: 'Bienvenue à la Porte Globale — cinq langues qui relient les mondes.',
      contact: 'Vous êtes à Transmission. Email, WhatsApp, GitHub et LinkedIn sont tous ici.',
    },
  },
  creativeLab: {
    title: 'LABO CRÉATIF',
    subtitle: 'Studio de Génération d\'Images par IA',
    prompt: {
      label: 'Prompt',
      placeholder: 'Décrivez l\'image que vous voulez créer...',
      examples: 'Exemples de Prompts',
      generate: 'Générer',
      generating: 'Génération...',
    },
    image: {
      preview: 'Aperçu',
      download: 'Télécharger',
      retry: 'Réessayer',
      error: 'Échec de la génération d\'image. Veuillez réessayer.',
      errors: {
        notConfigured: 'La génération en direct n\'est pas encore connectée sur le serveur (aucune clé de fournisseur configurée) : elle reste désactivée.',
        rateLimited: 'Le fournisseur d\'images est limité ou à court de quota. Patientez une minute puis réessayez.',
        auth: 'Le fournisseur d\'images a rejeté les identifiants du serveur : la génération est impossible. C\'est un problème de configuration du site.',
        invalidRequest: 'Le fournisseur a refusé ce prompt. Essayez une description plus courte ou plus simple.',
        modelUnavailable: 'Le modèle d\'images configuré est indisponible pour le moment. Veuillez réessayer plus tard.',
        upstreamUnavailable: 'Le fournisseur d\'images est temporairement indisponible. Réessayez dans un instant.',
        noImageReturned: 'Le fournisseur n\'a retourné aucune image pour ce prompt. Essayez de le reformuler.',
        network: 'Impossible de joindre le service d\'images. Vérifiez votre connexion et réessayez.',
      },
    },
    history: {
      title: 'Historique de Génération',
      empty: 'Aucune génération pour l\'instant. Créez votre première image !',
      clear: 'Effacer l\'Historique',
    },
    status: {
      ready: 'Prêt',
      generating: 'Génération...',
      completed: 'Terminé',
      failed: 'Échoué',
    },
    providerNotice: 'La génération d’images utilise un fournisseur IA côté serveur configuré par le propriétaire du site. Elle reste désactivée tant qu’aucune clé n’est définie sur le serveur — rien n’est simulé.',
    unavailableTitle: 'Génération en direct non connectée',
    unavailableNote: 'Aucun fournisseur d’images n’est encore configuré sur le serveur : la génération reste désactivée. Les visuels procéduraux ci-dessous sont générés en code — rien n’est simulé.',
    style: {
      label: 'Style',
      cosmic: 'Cosmique',
      circuit: 'Circuit',
      minimal: 'Minimal',
      vibrant: 'Vibrant',
    },
    copyPrompt: 'Copier le prompt',
    promptCopied: 'Prompt copié !',
    downloadNote: 'L’image générée est renvoyée uniquement à votre navigateur et n’est pas conservée sur le serveur.',
    generatingNote: 'Génération sur le serveur — cela peut prendre quelques secondes.',
    artwork: {
      orbit: 'Signal orbital — SVG procédural, généré en code',
      dunes: 'Circuit du désert — SVG procédural, généré en code',
      garden: 'Jardin de données — SVG procédural, généré en code',
    },
  },
  common: {
    loading: 'Chargement...',
    error: 'Une erreur s\'est produite',
    retry: 'Réessayer',
    close: 'Fermer',
    back: 'Retour',
    next: 'Suivant',
    previous: 'Précédent',
    readMore: 'Lire la suite',
    viewDetails: 'Voir les détails',
    status: {
      concept: 'Concept',
      inProgress: 'En Cours',
      prototype: 'Prototype',
      completed: 'Terminé',
    },
  },
  footer: {
    rights: 'Tous droits réservés.',
    builtWith: 'Construit avec React, TypeScript et curiosité humaine.',
    privacy: 'Confidentialité',
    terms: 'Conditions',
  },
  sections: {
    quickFacts: 'Faits Rapides',
    basedIn: 'Basé à',
    languages: 'Langues',
    skillsTracked: 'Compétences Suivies',
    projects: 'Projets',
    certificates: 'Certificats',
    yearsExperience: 'Années d’Expérience',
    completed: 'Terminé',
    incomplete: 'Non terminé',
    present: 'Présent',
    allSkills: 'Toutes les Compétences',
    getInTouch: 'Entrer en Contact',
    getInTouchDesc: 'Je suis toujours ouvert à discuter de nouveaux projets, d’idées créatives ou d’opportunités.',
    honestStatus: 'Statut Honnête',
    languageStats: {
      languages: 'Langues',
      rtlLanguages: 'Langues RTL',
      fluentPlus: 'Courant+',
    },
    languageDescriptions: {
      ar: ' locuteur natif d’arabe avec pleine maîtrise de l’arabe standard moderne.',
      arDZ: 'Locuteur natif du darija algérien, dialecte maghrébin parlé en Algérie.',
      en: 'Anglais intermédiaire supérieur (B2) — à l’aise en contextes professionnel et technique.',
      fr: 'Français intermédiaire (B1) — fonctionnel pour la communication quotidienne et la lecture.',
      de: 'Allemand débutant (A1) — phrases et vocabulaire de base, en cours d’apprentissage.',
    },
  },
};

// Arabic translations
export const ar: TranslationKeys = {
  nav: {
    signal: 'الإشارة',
    mindset: 'العقلية',
    journey: 'الرحلة',
    capabilities: 'القدرات',
    lab: 'المختبر',
    knowledge: 'المعرفة',
    connections: 'التواصل العالمي',
    nextSignal: 'الإشارة القادمة',
  },
  hero: {
    greeting: 'مرحباً، أنا سليم سامت.',
    role: 'الدعم التقني · الذكاء الاصطناعي وأتمتة سير العمل · الحلول الرقمية',
    introduction: 'أبني حلولاً رقمية عملية بالتكنولوجيا والذكاء الاصطناعي والأتمتة — دعم تقني، وسير عمل ذكي، ومفاهيم منتجات، وتكنولوجيا إبداعية.',
    cta: 'استكشف الكون',
    primaryWork: 'استكشف عملي',
    enterWorld: 'ادخل العالم الرقمي',
    contact: 'تواصل معي',
    scrollHint: 'مرر للبدء',
    stats: {
      experience: 'سنوات الخبرة',
      projects: 'مشاريع رئيسية',
      languages: 'لغات',
      certificates: 'شهادات',
    },
  },
  about: {
    title: 'العقلية',
    subtitle: 'الهوية المهنية والفلسفة الأساسية',
    philosophy: 'يجب أن تُعزز التكنولوجيا الإمكانات البشرية، لا أن تحل محلها. كل حل يبدأ بفهم الشخص وراء المشكلة.',
    approach: 'أجمع بين 7+ سنوات من استكشاف الأخطاء التقنية العملية والتطوير الحديث بمساعدة الذكاء الاصطناعي. هذه المنظور الهجين — عقلية الإصلاح العملي تلتقي بأحدث الأدوات — يتيح لي بناء حلول سليمة تقنياً وفعالة حقاً.',
    values: 'القيم الأساسية',
    valueItems: {
      curiosity: {
        label: 'فضول لا يكل',
        desc: 'دائماً أسأل "ماذا لو؟" و"لم لا؟" — المحرك وراء كل مشروع هنا.',
      },
      craftsmanship: {
        label: 'إتقان هادئ',
        desc: 'كود، تصميم، وأنظمة مبنية بعناية. التفاصيل مهمة، خاصة غير المرئية منها.',
      },
      empathy: {
        label: 'تعاطف يضع الإنسان أولاً',
        desc: 'التكنولوجيا تخدم البشر. كل قرار يُمرر عبر: هل هذا يحسن حياة شخص ما؟',
      },
      transparency: {
        label: 'شفافية جذرية',
        desc: 'صريح حول ما يعمل، وما لا يعمل، وما لا يزال مجرد فكرة. لا مقاييس مزيفة.',
      },
    },
  },
  journey: {
    title: 'الرحلة',
    subtitle: 'الخبرة، التعليم، والمسار الذي أدى إلى هنا',
    professional: 'الخبرة المهنية',
    practical: 'الخبرة العملية',
    education: 'التعليم',
    timeline: 'الجدول الزمني',
  },
  capabilities: {
    title: 'القدرات',
    subtitle: 'المهارات التقنية والإبداعية والمدعومة بالذكاء الاصطناعي',
    categories: {
      technical: 'تقني',
      creative: 'إبداعي',
      productivity: 'إنتاجية',
      ai: 'ذكاء اصطناعي وأتمتة',
      os: 'أنظمة التشغيل',
    },
    proficiency: 'الإتقان',
    outcomeLabel: 'النتيجة العملية',
    outcomes: {
      technical: 'تشخيص وإصلاح وصيانة الحواسيب — عتاد، استرجاع بيانات، وتجميع مخصص.',
      creative: 'هوية ومحتوى اجتماعي وفيديو تُنتج بأدوات تصميم وسير عمل مدعوم بالذكاء الاصطناعي.',
      productivity: 'حزم مكتبية وأدوات تعاون تُنظّم العمل اليومي.',
      ai: 'تطوير بمساعدة الذكاء الاصطناعي وسير عمل n8n يُزيل المهام اليدوية المتكررة.',
      os: 'تثبيت وإعداد وتأمين ودعم Windows وGNU/Linux.',
    },
  },
  lab: {
    title: 'المختبر',
    subtitle: 'دراسات حالة المشاريع — مفاهيم، نماذج أولية، وعمل حقيقي',
    projects: {
      goabroad: {
        title: 'GOABROAD AI',
        tagline: 'مفهوم منصة الفرص الدولية',
        status: 'مفهوم',
        honestStatus: 'مرحلة مفهوم مبكر. لا كود مكتوب، لا مستخدمين، لا تمويل. تدفقات المستخدم الأساسية ونماذج البيانات مصممة. البحث عن التحقق والتعاون المحتمل.',
      },
      nutrivox: {
        title: 'NUTRIVOX',
        tagline: 'مفهوم الذكاء الغذائي والغذاء الجزائري',
        status: 'مفهوم',
        honestStatus: 'مرحلة مفهوم وبحث. بحث قاعدة البيانات الغذائية مُبتدأ. لا تطبيق جوال مطوَّر. يتطلب تعاون أخصائي تغذية ومراجعة تنظيمية للمطالبات الصحية.',
      },
      itSupport: {
        title: 'دعم تقني وحلول رقمية',
        tagline: 'خدمات تقنية شاملة',
        status: 'نشط',
        honestStatus: 'عرض خدمة نشط مع عملاء حقيقيين. 7+ سنوات خبرة عملية. توسع مستمر في نطاق الخدمة ليشمل الأتمتة والحلول السحابية.',
      },
      creative: {
        title: 'الإبداع الرقمي',
        tagline: 'تصميم بصري وإنشاء محتوى',
        status: 'نشط',
        honestStatus: 'ممارسة حرة نشطة. محفظة أعمال حقيقية للعملاء. دمج نشط لأدوات الذكاء الاصطناعي في خط الإنتاج الإبداعي. لا وكالة ولا فريق — ممارس منفرد.',
      },
    },
    viewCaseStudy: 'عرض دراسة الحالة',
    techStack: 'مجموعة التقنيات',
    features: 'الميزات الرئيسية',
    purpose: 'الغرض',
    contribution: 'مساهمتي',
    categories: {
      aiPlatform: 'منصة ذكاء اصطناعي',
      nutrition: 'التغذية والصحة',
      itSupport: 'خدمات تقنية',
      creative: 'إبداع رقمي',
    },
  },
  knowledge: {
    title: 'المعرفة',
    subtitle: 'الشهادات، التعليم، والتعلم المستمر',
    certificates: 'الشهادات',
    education: 'التعليم',
    issuedBy: 'صادر عن',
    date: 'التاريخ',
    credentialId: 'معرف الشهادة',
    viewCertificate: 'عرض الشهادة',
  },
  connections: {
    title: 'التواصل العالمي',
    subtitle: 'لغات تربط العوالم',
    proficiency: {
      native: 'لغة أم',
      fluent: 'بطلاقة',
      b2: 'متوسط متقدم (B2)',
      b1: 'متوسط (B1)',
      a1: 'مبتدئ (A1)',
    },
  },
  contact: {
    title: 'الإشارة القادمة',
    subtitle: 'مستعد للتواصل؟ لِنبدأ محادثة.',
    form: {
      name: 'الاسم',
      email: 'البريد الإلكتروني',
      subject: 'الموضوع',
      message: 'الرسالة',
      send: 'إرسال الإشارة',
      sending: 'جاري الإرسال...',
      success: 'رسالتك جاهزة!',
      error: 'فشل الإرسال. يرجى المحاولة مرة أخرى.',
      selectToSend: 'اختر موضوعاً للإرسال',
      exportNote: 'تُنسخ رسالتك كنص في هذه المعاينة. يتطلب الإرسال المباشر بالبريد الإلكتروني اتصالاً بالخادم.',
      subjects: {
        collaboration: 'فرصة تعاون',
        freelance: 'مشروع حر',
        employment: 'استفسار توظيف',
        speaking: 'مناسبة / محاضرة',
        other: 'أخرى',
      },
      validation: {
        nameRequired: 'يرجى إدخال اسمك.',
        emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح.',
        messageRequired: 'يرجى كتابة رسالة.',
      },
    },
    info: {
      email: 'Salimsamet00@gmail.com',
      whatsapp: 'واتساب',
      location: 'الجزائر',
      availability: 'مفتوح للفرص والتعاون',
    },
    social: 'تواصل في مكان آخر',
  },
  intro: {
    bootLines: ['جاري تهيئة النظام', 'إنشاء الرابط العصبي', 'مسح الشبكة المدارية', 'تحميل بيئة الاستكشاف', 'تم التحقق من الهوية'],
    enter: 'ادخل العالم',
    explore: 'استكشف دون المقدمة',
    note: 'مدخل قصير يمكن تخطيه. يبقى الموقع الكامل على بعد نقرة واحدة.',
    replay: 'إعادة عرض المقدمة',
    welcome: 'مرحباً بك في العالم الرقمي لسليم سامت',
    beginsHere: 'يبدأ استكشافك من هنا',
    skip: 'تخطي المقدمة',
    tagline: 'كون تفاعلي من التقنية والإبداع والاستكشاف.',
    detected: 'تم رصد مستكشف.',
    powering: 'جارٍ التشغيل...',
    signalLabel: 'إشارة السيد روبوت',
  },
  world: {
    title: 'خريطة العالم الرقمي',
    subtitle: 'ثماني وجهات. إشارة واحدة مستمرة.',
    explore3d: 'استكشف المحطة',
    explore3dNote: 'تجول في المحطة المدارية مع الروبوت المستكشف، أو تابع عبر المحفظة الكاملة المتاحة أدناه.',
    exit3d: 'خروج من ثلاثي الأبعاد',
    quality: 'جودة ثلاثي الأبعاد',
    qualityAuto: 'تلقائي',
    qualityHigh: 'عالية',
    qualityBalanced: 'متوازنة',
    qualityBattery: 'توفير البطارية',
    hub: 'المركز الرئيسي',
    discovered: 'تم اكتشافها',
    controlsHint: 'تجول في المحطة وتفاعل مع كل محطة طرفية.',
    controlsMove: 'التحرك',
    controlsInteract: 'تفاعل',
    controlsMap: 'الخريطة',
    controlsClose: 'إغلاق',
    joystickLabel: 'عصا التحكم في الحركة',
    interactPrompt: 'اضغط E أو انقر تفاعل',
    interactAction: 'تفاعل',
    webglUnavailable: 'ثلاثي الأبعاد غير متاح على هذا الجهاز أو المتصفح، لذا يتم عرض المحفظة الكاملة بدلاً من ذلك.',
    batterySaverNote: 'توفير البطارية مفعّل: دقة وحركة أقل.',
    distanceLabel: 'م',
    returnHub: 'العودة إلى المركز',
    missionTitle: 'المهمة',
    missionProgress: 'وجهات تم اكتشافها',
    discoveryFound: 'تم اكتشاف وجهة',
    allDiscovered: 'تم اكتشاف كل الوجهات. أحسنت أيها المستكشف.',
    exploreAction: 'استكشف',
    robotSignal: 'السيد روبوت',
    robotSignalHint: 'تحدث إلى السيد روبوت',
    destinations: {
      signalCore: 'قلب الإشارة',
      origin: 'الأصل',
      systems: 'الأنظمة',
      innovationLab: 'مختبر الابتكار',
      creativeDimension: 'البعد الإبداعي',
      memoryArchive: 'أرشيف الذاكرة',
      globalGateway: 'البوابة العالمية',
      transmission: 'الإرسال',
    },
  },
  assistant: {
    title: 'السيد روبوت',
    subtitle: 'دليل البورتفوليو — معاينة دون اتصال (لا ذكاء اصطناعي مباشر بعد)',
    modeLive: 'الذكاء الاصطناعي المباشر متصل',
    modeOffline: 'وضع عدم الاتصال — قاعدة معرفة المحفظة',
    stop: 'إيقاف',
    retry: 'إعادة المحاولة',
    speak: 'استمع',
    suggestions: ['من هو سليم؟', 'مهاراته', 'مشاريعه', 'كيف أتواصل معه'],
    placeholder: 'اسألني أي شيء عن عمل سليم، مهاراته، أو مشاريعه...',
    send: 'إرسال',
    clear: 'مسح المحادثة',
    copy: 'نسخ',
    copied: 'تم النسخ!',
    voice: {
      start: 'بدء الصوت',
      stop: 'إيقاف الصوت',
      listening: 'جاري الاستماع...',
      processing: 'جاري المعالجة...',
      speaking: 'جاري التحدث...',
      error: 'خطأ في الصوت',
      permissionDenied: 'تم رفض إذن الميكروفون',
      notSupported: 'الصوت غير مدعوم في هذا المتصفح',
      interrupt: 'قاطع',
      mute: 'كتم الردود',
      unmute: 'إلغاء كتم الردود',
      tapToSpeak: 'اضغط للتحدث',
      tapToStop: 'اضغط للإيقاف',
    },
    transcribe: {
      title: 'تفريغ صوتي',
      record: 'سجّل',
      stop: 'أوقف',
      upload: 'ارفع ملفاً صوتياً',
      transcribing: 'جارٍ التفريغ...',
      hint: 'سجّل مقطعاً قصيراً أو ارفع ملفاً صوتياً (webm، mp4، wav، mp3 — أقل من نحو 2 ميغابايت). يُرسل الصوت للتفريغ فقط ولا يُخزَّن.',
      copy: 'انسخ التفريغ',
      copied: 'تم نسخ التفريغ!',
      error: 'فشل التفريغ. حاول مجدداً.',
      unavailable: 'التفريغ الصوتي غير متصل بعد — استخدم زر الميكروفون في المحادثة للكلام المباشر من المتصفح.',
      dropAudio: 'أسقط ملفاً صوتياً للتفريغ',
    },
    navigation: {
      title: 'تنقل سريع',
      goTo: 'انتقل إلى',
      sections: ['الإشارة', 'العقلية', 'الرحلة', 'القدرات', 'المختبر', 'المعرفة', 'التواصل', 'الإشارة القادمة'],
    },
    thinking: 'جاري التفكير...',
    error: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
    contextual: {
      hub: 'مرحباً بك في المركز الرئيسي. ثماني وجهات تحيط بك — اسألني من أين تبدأ.',
      signal: 'أنت في قلب الإشارة. هذا هو سليم في إشارة واحدة.',
      origin: 'مرحباً بك في الأصل — الفلسفة والخلفية والمسار حتى الآن.',
      systems: 'أنت في قطاع الأنظمة. يمكنني شرح خبرة سليم في الدعم التقني ومهاراته.',
      lab: 'مرحباً بك في مختبر الابتكار. هل تريد استكشاف مشاريعه؟',
      privacyNote: 'يُحفظ سجل المحادثة على هذا الجهاز فقط عند تفعيله. يمكنك مسحه في أي وقت.',
      privacyOff: 'حفظ السجل معطّل. لا يُخزَّن شيء من هذه المحادثة على هذا الجهاز.',
      creative: 'مرحباً بك في البعد الإبداعي — التصميم والأعمال والمختبر الإبداعي.',
      knowledge: 'مرحباً بك في أرشيف الذاكرة. هنا الخبرة والتعليم والشهادات.',
      connections: 'مرحباً بك في البوابة العالمية — خمس لغات تربط العوالم.',
      contact: 'أنت في الإرسال. البريد وواتساب وGitHub ولينكدإن كلها هنا.',
    },
  },
  creativeLab: {
    title: 'المختبر الإبداعي',
    subtitle: 'استوديو توليد الصور بالذكاء الاصطناعي',
    prompt: {
      label: 'النص التوجيهي',
      placeholder: 'صف الصورة التي تريد إنشاءها...',
      examples: 'نصوص توجيهية مقترحة',
      generate: 'توليد',
      generating: 'جاري التوليد...',
    },
    image: {
      preview: 'معاينة',
      download: 'تحميل',
      retry: 'إعادة المحاولة',
      error: 'فشل توليد الصورة. حاول مرة أخرى.',
      errors: {
        notConfigured: 'التوليد المباشر غير متصل على الخادم بعد (لا يوجد مفتاح موفر مهيأ)، لذا يبقى معطلاً.',
        rateLimited: 'موفر الصور محدود حالياً أو نفدت حصته. انتظر دقيقة ثم حاول مرة أخرى.',
        auth: 'رفض موفر الصور بيانات اعتماد الخادم، فلا يمكن التوليد. هذه مشكلة في إعداد الموقع.',
        invalidRequest: 'رفض الموفر هذا الوصف. جرّب وصفاً أقصر أو أبسط.',
        modelUnavailable: 'نموذج الصور المهيأ غير متاح حالياً. حاول مرة أخرى لاحقاً.',
        upstreamUnavailable: 'موفر الصور غير متاح مؤقتاً. حاول مرة أخرى بعد لحظة.',
        noImageReturned: 'لم يُعد الموفر أي صورة لهذا الوصف. جرّب صياغته بشكل آخر.',
        network: 'تعذر الوصول إلى خدمة الصور. تحقق من اتصالك وحاول مرة أخرى.',
      },
    },
    history: {
      title: 'سجل التوليد',
      empty: 'لا توجد توليدات بعد. أنشئ صورتك الأولى!',
      clear: 'مسح السجل',
    },
    status: {
      ready: 'جاهز',
      generating: 'جاري التوليد...',
      completed: 'مكتمل',
      failed: 'فشل',
    },
    providerNotice: 'يستخدم توليد الصور موفر ذكاء اصطناعي على الخادم يهيئه مالك الموقع. يبقى التوليد معطلاً حتى يُعيَّن مفتاح على الخادم — لا شيء هنا مزيف.',
    unavailableTitle: 'التوليد المباشر غير متصل',
    unavailableNote: 'لا يوجد موفر صور مهيأ على الخادم بعد، لذا يبقى التوليد معطلاً. الأعمال الإجرائية أدناه مولدة بالكود — لا شيء هنا مزيف.',
    style: {
      label: 'الأسلوب',
      cosmic: 'كوني',
      circuit: 'دارات',
      minimal: 'بسيط',
      vibrant: 'نابض',
    },
    copyPrompt: 'انسخ الموجه',
    promptCopied: 'تم نسخ الموجه!',
    downloadNote: 'تُعاد الصورة المولدة إلى متصفحك فقط ولا تُخزَّن على الخادم.',
    generatingNote: 'جارٍ التوليد على الخادم — قد يستغرق بضع ثوانٍ.',
    artwork: {
      orbit: 'إشارة مدارية — SVG إجرائي مولد بالرمز',
      dunes: 'دارة الصحراء — SVG إجرائي مولد بالرمز',
      garden: 'حديقة البيانات — SVG إجرائي مولد بالرمز',
    },
  },
  common: {
    loading: 'جاري التحميل...',
    error: 'حدث خطأ',
    retry: 'إعادة المحاولة',
    close: 'إغلاق',
    back: 'رجوع',
    next: 'التالي',
    previous: 'السابق',
    readMore: 'اقرأ المزيد',
    viewDetails: 'عرض التفاصيل',
    status: {
      concept: 'مفهوم',
      inProgress: 'قيد التقدم',
      prototype: 'نموذج أولي',
      completed: 'مكتمل',
    },
  },
  footer: {
    rights: 'جميع الحقوق محفوظة.',
    builtWith: 'مبني بـ React، TypeScript، وفضول بشري.',
    privacy: 'الخصوصية',
    terms: 'الشروط',
  },
  sections: {
    quickFacts: 'حقائق سريعة',
    basedIn: 'مقيم في',
    languages: 'اللغات',
    skillsTracked: 'مهارات متتبعة',
    projects: 'مشاريع',
    certificates: 'شهادات',
    yearsExperience: 'سنوات خبرة',
    completed: 'مكتمل',
    incomplete: 'غير مكتمل',
    present: 'حتى الآن',
    allSkills: 'كل المهارات',
    getInTouch: 'تواصل معنا',
    getInTouchDesc: 'أنا منفتح دائماً لمناقشة مشاريع جديدة أو أفكار إبداعية أو فرص تعاون.',
    honestStatus: 'الحالة بصدق',
    languageStats: {
      languages: 'لغات',
      rtlLanguages: 'لغات RTL',
      fluentPlus: 'بطلاقة+',
    },
    languageDescriptions: {
      ar: 'متحدث بالعربية كلغة أم مع إلمام كامل بالعربية الفصحى.',
      arDZ: 'متحدث بالدارجة الجزائرية كلغة أم، اللهجة المغاربية المنطوقة في الجزائر.',
      en: 'إنجليزية متوسطة متقدمة (B2) — مريحة في السياقات المهنية والتقنية.',
      fr: 'فرنسية متوسطة (B1) — وظيفية للتواصل اليومي والقراءة.',
      de: 'ألمانية مبتدئة (A1) — عبارات ومفردات أساسية، قيد التعلم.',
    },
  },
};

// Algerian Darija translations
export const arDZ: TranslationKeys = {
  nav: {
    signal: 'الإشارة',
    mindset: 'العقلية',
    journey: 'الرحلة',
    capabilities: 'القدرات',
    lab: 'المختبر',
    knowledge: 'المعرفة',
    connections: 'التواصل العالمي',
    nextSignal: 'الإشارة الجاية',
  },
  hero: {
    greeting: 'سلام، أنا سليم سامت.',
    role: 'الدعم التقني · الذكاء الاصطناعي والأتمتة · الحلول الرقمية',
    introduction: 'نبني حلول ديجيتال عملية بالتكنولوجيا والذكاء الاصطناعي والأتمتة — دعم تقني، خدمة ذكية، أفكار برودوي، وتكنولوجيا إبداعية.',
    cta: 'اكتشف الكون',
    primaryWork: 'اكتشف خدمتي',
    enterWorld: 'ادخل العالم الرقمي',
    contact: 'تواصل معايا',
    scrollHint: 'مرر للبداية',
    stats: {
      experience: 'سنين خبرة',
      projects: 'مشاريع كبار',
      languages: 'لغات',
      certificates: 'شهادات',
    },
  },
  about: {
    title: 'العقلية',
    subtitle: 'الهوية المهنية والفلسفة',
    philosophy: 'التكنولوجيا لازم تخدم الإنسان، ما تحلوش محله. كل حل يبدأ بفهم الشخص قدام المشكلة.',
    approach: 'عندِي 7+ سنوات خبرة عملية في تصليح وصيانة الكمبيوتر، مع تطوير حديث بالذكاء الاصطناعي. هاد المنظور المزدوج — عقلية تصليح عملية مع أدوات حديثة — يسمحلي نبني حلول تقنية وصحيحة ومفيدة حقاً.',
    values: 'القيم الأساسية',
    valueItems: {
      curiosity: {
        label: 'فضول ما يتوقفش',
        desc: 'دائماً نسأل "واش ممكن؟" و"علاش لا؟" — المحرك ديال كل المشاريع هنا.',
      },
      craftsmanship: {
        label: 'إتقان هادي',
        desc: 'كود، تصميم، وأنظمة مبنية بالقلب. التفاصيل مهمة، حتى اللي ما يتشافوش.',
      },
      empathy: {
        label: 'تعاطف مع البشر أولاً',
        desc: 'التكنولوجيا تخدم الناس. كل قرار: واش هاد الشي كيحسن حياة حد؟',
      },
      transparency: {
        label: 'شفافية مطلقة',
        desc: 'صريح على ما يمشي، ما يمشيش، وما هوش إلا فكرة. لا أرقام كاذبة.',
      },
    },
  },
  journey: {
    title: 'الرحلة',
    subtitle: 'الخبرة، التعليم، والمسار اللي وصلني لهنا',
    professional: 'الخبرة المهنية',
    practical: 'الخبرة العملية',
    education: 'التكوين',
    timeline: 'الخط الزمني',
  },
  capabilities: {
    title: 'القدرات',
    subtitle: 'المهارات التقنية، الإبداعية، والذكاء الاصطناعي',
    categories: {
      technical: 'تقني',
      creative: 'إبداعي',
      productivity: 'إنتاجية',
      ai: 'ذكاء اصطناعي وأتمتة',
      os: 'أنظمة التشغيل',
    },
    proficiency: 'المستوى',
    outcomeLabel: 'النتيجة العملية',
    outcomes: {
      technical: 'نشخص ونصلح ونصيّن الحواسيب — ماتريال، استرجاع بيانات، وتجميع على الطلب.',
      creative: 'هوية ومحتوى سوشيال وفيديو بأدوات ديزاين وخدمة بالذكاء الاصطناعي.',
      productivity: 'أوفيس وأدوات تعاون تنظم خدمة كل يوم.',
      ai: 'تطوير بالذكاء الاصطناعي وخدمة n8n تنحي المهام المتكررة.',
      os: 'ننصب Windows وGNU/Linux ونضبطو ونأمنو وندعمو.',
    },
  },
  lab: {
    title: 'المختبر',
    subtitle: 'دراسات ديال المشاريع — مفاهيم، نماذج، وعمل حقيقي',
    projects: {
      goabroad: {
        title: 'GOABROAD AI',
        tagline: 'مفهوم منصة الفرص الدولية',
        status: 'فكرة',
        honestStatus: 'مرحلة فكرة بدري. ما عندناش كود، ما عندناش مستخدمين، ما عندناش تمويل. التدفقات ونماذج البيانات مصممة. كنعاود نلقى ناس يتعاونو.',
      },
      nutrivox: {
        title: 'NUTRIVOX',
        tagline: 'مفهوم الذكاء الغذائي ديال الجزائر',
        status: 'فكرة',
        honestStatus: 'مرحلة فكرة وبحث. قاعدة البيانات الغذائية بدا فيها البحث. ما عندناش تطبيق موبايل. خاصنا تعاون مع أخصائي تغذية ومراجعة قانونية.',
      },
      itSupport: {
        title: 'دعم تقني وحلول رقمية',
        tagline: 'خدمات تقنية شاملة',
        status: 'نشط',
        honestStatus: 'خدمة نشطة مع زبائن حقيقيين. 7+ سنوات خبرة عملية. كنطورو نزيدو الخدمات للأتمتة والكلود.',
      },
      creative: {
        title: 'الإبداع الرقمي',
        tagline: 'تصميم بصري ومحتوى',
        status: 'نشط',
        honestStatus: 'خدم حر نشط. محفظة أعمال مع زبائن حقيقيين. كنستعمل أدوات الذكاء الاصطناعي في الإبداع. ما عندناش وكالة ولا فريق — وحدي.',
      },
    },
    viewCaseStudy: 'شوف التفاصيل',
    techStack: 'التقنيات المستعملة',
    features: 'المميزات الرئيسية',
    purpose: 'الهدف',
    contribution: 'مساهمتي',
    categories: {
      aiPlatform: 'منصة ذكاء اصطناعي',
      nutrition: 'التغذية والصحة',
      itSupport: 'خدمات تقنية',
      creative: 'إبداع ديجيتال',
    },
  },
  knowledge: {
    title: 'المعرفة',
    subtitle: 'الشهادات، التكوين، والتعلم المستمر',
    certificates: 'الشهادات',
    education: 'التكوين',
    issuedBy: 'ممنوحة من',
    date: 'التاريخ',
    credentialId: 'رقم الشهادة',
    viewCertificate: 'شوف الشهادة',
  },
  connections: {
    title: 'التواصل العالمي',
    subtitle: 'اللغات اللي تربط العوالم',
    proficiency: {
      native: 'اللغة ديال الأم',
      fluent: 'بطلاقة',
      b2: 'مستوى متقدم (B2)',
      b1: 'مستوى متوسط (B1)',
      a1: 'مبتدئ (A1)',
    },
  },
  contact: {
    title: 'الإشارة الجاية',
    subtitle: 'مستعد نتواصلو؟ يلا نبداو المحادثة.',
    form: {
      name: 'الاسم',
      email: 'الإيميل',
      subject: 'الموضوع',
      message: 'الرسالة',
      send: 'بعث الإشارة',
      sending: 'كاين تبعث...',
      success: 'الميساج ديالك واجد!',
      error: 'ماتبعتاش. عاود حاول.',
      selectToSend: 'خير موضوع باش تبعث',
      exportNote: 'هنا ننسخو الميساج ديالك كنص. باش يتبعث ديريكت بالإيميل لازم كونيكسيون بالسيرفر.',
      subjects: {
        collaboration: 'فرصة تعاون',
        freelance: 'مشروع حر',
        employment: 'سؤال على خدمة',
        speaking: 'محاضرة / لقاء',
        other: 'حاجة أخرى',
      },
      validation: {
        nameRequired: 'دخل الاسم ديالك.',
        emailInvalid: 'دخل إيميل صحيح.',
        messageRequired: 'اكتب الميساج ديالك.',
      },
    },
    info: {
      email: 'Salimsamet00@gmail.com',
      whatsapp: 'واتساب',
      location: 'الجزائر',
      availability: 'مفتاح للفرص والتعاون',
    },
    social: 'تواصل في بلاصة ثانية',
  },
  intro: {
    bootLines: ['السيستام كاين يتهيأ', 'كنربطو الرابط العصبي', 'نمسحو الشبكة المدارية', 'نحملو بيئة الاستكشاف', 'الهوية تثبتت'],
    enter: 'ادخل للعالم',
    explore: 'كمل بلا المقدمة',
    note: 'بداية قصيرة وتقدر تتخطاها. الموقع كامل يبقى على بعد كليك.',
    replay: 'عاود المقدمة',
    welcome: 'مرحبا بيك في العالم الرقمي تاع سليم سامت',
    beginsHere: 'الاكتشاف ديالك يبدأ من هنا',
    skip: 'تخطى المقدمة',
    tagline: 'عالم تفاعلي تاع التكنولوجيا والإبداع والاستكشاف.',
    detected: 'لقينا مستكشف.',
    powering: 'راني نخدم...',
    signalLabel: 'سيغنال Mr Robot',
  },
  world: {
    title: 'خريطة العالم الرقمي',
    subtitle: 'ثمانية بلايص. إشارة وحدة.',
    explore3d: 'دور في المحطة',
    explore3dNote: 'دور في المحطة المدارية مع الروبوت المستكشف، ولا كمل بالموقع الكامل اللي تحت.',
    exit3d: 'خرج من ثلاثي الأبعاد',
    quality: 'جودة ثلاثي الأبعاد',
    qualityAuto: 'أوتوماتيك',
    qualityHigh: 'عالية',
    qualityBalanced: 'متوازنة',
    qualityBattery: 'توفير الباتري',
    hub: 'الوسط',
    discovered: 'تكتشفو',
    controlsHint: 'دور في المحطة وتفاعل مع كل بلاصة.',
    controlsMove: 'تحرك',
    controlsInteract: 'تفاعل',
    controlsMap: 'الخريطة',
    controlsClose: 'غلق',
    joystickLabel: 'عصا التحرك',
    interactPrompt: 'اضغط E ولا التفاعل',
    interactAction: 'تفاعل',
    webglUnavailable: 'ثلاثي الأبعاد ما يخدمش في هاذ الجهاز ولا المتصفح، دونك يتبين الموقع كامل بدلاً منو.',
    batterySaverNote: 'توفير الباتري خدام: دقة وحركة أقل.',
    distanceLabel: 'م',
    returnHub: 'رجع للوسط',
    missionTitle: 'المهمة',
    missionProgress: 'بلايص تكتشفو',
    discoveryFound: 'تكتشفت بلاصة',
    allDiscovered: 'تكتشفو كل البلايص. صحيت يا المكتشف.',
    exploreAction: 'كمل',
    robotSignal: 'Mr Robot',
    robotSignalHint: 'هضر مع Mr Robot',
    destinations: {
      signalCore: 'قلب الإشارة',
      origin: 'الأصل',
      systems: 'السيستمات',
      innovationLab: 'مختبر الابتكار',
      creativeDimension: 'البعد الإبداعي',
      memoryArchive: 'أرشيف الذكريات',
      globalGateway: 'الباب العالمي',
      transmission: 'البعث',
    },
  },
  assistant: {
    title: 'السيد روبوت',
    subtitle: 'دليل البورتفوليو — وضع دون كونيكسيون (ماكاش ذكاء اصطناعي مباشر دروك)',
    modeLive: 'الذكاء الاصطناعي المباشر مربوط',
    modeOffline: 'وضع دون اتصال — قاعدة معرفة البورتفوليو',
    stop: 'وقف',
    retry: 'عاود',
    speak: 'اسمع',
    suggestions: ['شكون هو سليم؟', 'المهارات تاعو', 'المشاريع تاعو', 'كيفاش نتواصل معاه'],
    placeholder: 'سليني أي شي على شغل سليم، مهاراتو، أو مشاريعو...',
    send: 'بعث',
    clear: 'مسح المحادثة',
    copy: 'نسخ',
    copied: 'تنسخ!',
    voice: {
      start: 'بدا الصوت',
      stop: 'وقف الصوت',
      listening: 'كاين تسمع...',
      processing: 'كاين يعالج...',
      speaking: 'كاين يتكلم...',
      error: 'خطأ فالصوت',
      permissionDenied: 'الإذن ديال الميكروفون مرفوض',
      notSupported: 'الصوت مايدعمش في هاد المتصفح',
      interrupt: 'قاطع',
      mute: 'سكّت الأجوبة',
      unmute: 'رجّع الصوت للأجوبة',
      tapToSpeak: 'اضغط باش تهضر',
      tapToStop: 'اضغط باش توقف',
    },
    transcribe: {
      title: 'فرّغ الصوت',
      record: 'سجّل',
      stop: 'وقف',
      upload: 'طلّع ملف صوتي',
      transcribing: 'كاين يتفرّغ...',
      hint: 'سجّل مقطع قصير ولا طلّع ملف صوتي (webm، mp4، wav، mp3 — قل من حوالي 2 ميغا). الصوت يتبعث غير للتفريغ وما يتخزنش.',
      copy: 'انسخ التفريغ',
      copied: 'تنسخ التفريغ!',
      error: 'التفريغ فشل. عاود حاول.',
      unavailable: 'التفريغ ما زال ما توصلش — استعمل زر الميكرو في الشات للهضرة المباشرة من المتصفح.',
      dropAudio: 'لوّح ملف صوتي باش يتفرّغ',
    },
    navigation: {
      title: 'تنقل سريع',
      goTo: 'روح ل',
      sections: ['الإشارة', 'العقلية', 'الرحلة', 'القدرات', 'المختبر', 'المعرفة', 'التواصل', 'الإشارة الجاية'],
    },
    thinking: 'كاين يفكر...',
    error: 'وقع خطأ. عاود حاول.',
    contextual: {
      hub: 'مرحبا بيك في الوسط. كاين ثمانية بلايص دايرة بيك — سقسيني منين تبدأ.',
      signal: 'راك في قلب الإشارة. هذا هو سليم في إشارة وحدة.',
      origin: 'مرحبا بيك في الأصل — الفلسفة والخلفية والطريق حتى دروك.',
      systems: 'راك في قطاع السيستمات. نقدر نشرح خبرة سليم في الدعم التقني والمهارات تاعو.',
      lab: 'مرحبا بيك في مختبر الابتكار. تحب تكتشف المشاريع تاعو؟',
      privacyNote: 'المحادثة تتخزن في هذا الجهاز غير كي تفعّلها. تقدر تمسحها فوقاش حبيت.',
      privacyOff: 'تخزين المحادثة طافي. والو من هذه المحادثة ما يتخزن في هذا الجهاز.',
      creative: 'مرحبا بيك في البعد الإبداعي — التصميم والأعمال والمختبر الإبداعي.',
      knowledge: 'مرحبا بيك في أرشيف الذكريات. هنا الخبرة والقراية والشهادات.',
      connections: 'مرحبا بيك في الباب العالمي — خمس لغات تربط العوالم.',
      contact: 'راك في البعث. الإيميل وواتساب وGitHub ولينكدإن كامل هنا.',
    },
  },
  creativeLab: {
    title: 'المختبر الإبداعي',
    subtitle: 'استوديو توليد الصور بالذكاء الاصطناعي',
    prompt: {
      label: 'الوصف',
      placeholder: 'وصف الصورة اللي بغيت تخلقها...',
      examples: 'أمثلة ديال الوصف',
      generate: 'توليد',
      generating: 'كاين يولد...',
    },
    image: {
      preview: 'معاينة',
      download: 'تحميل',
      retry: 'عاد حاول',
      error: 'ماتوليداتش الصورة. عاد حاول.',
      errors: {
        notConfigured: 'التوليد المباشر ما توصلش في السيرفر بعد (ما كاش مفتاح مزوّد مربوط)، دونك يبقى مطفي.',
        rateLimited: 'المزوّد تاع التصاور محدود ولا خلصت الحصة تاعو درك. استنى دقيقة وعاد حاول.',
        auth: 'المزوّد تاع التصاور رفض معلومات السيرفر، دونك التوليد ما يقدرش يخدم. هادا مشكل في إعدادات الموقع.',
        invalidRequest: 'المزوّد رفض هاد الوصف. جرّب وصف أقصر ولا أبسط.',
        modelUnavailable: 'الموديل تاع التصاور المربوط ما راهوش متاح درك. عاد حاول من بعد.',
        upstreamUnavailable: 'المزوّد تاع التصاور ماهوش متاح مؤقتاً. عاد حاول بعد شوية.',
        noImageReturned: 'المزوّد ما رجّع حتى تصويرة لهاد الوصف. جرّب تعاود صياغتو.',
        network: 'ما قدرناش نوصلو لخدمة التصاور. شوف الاتصال تاعك وعاد حاول.',
      },
    },
    history: {
      title: 'تاريخ التوليد',
      empty: 'ما عندناش توليدات حتى الآن. خلق صورتك الأولى!',
      clear: 'مسح التاريخ',
    },
    status: {
      ready: 'جاهز',
      generating: 'كاين يولد...',
      completed: 'تكمّل',
      failed: 'فاشل',
    },
    providerNotice: 'التوليد تاع التصاور يستعمل مزوّد ذكاء اصطناعي في السيرفر يربطو صاحب الموقع. التوليد يبقى مطفي حتى يتحط مفتاح في السيرفر — ما كان والو مزوّر.',
    unavailableTitle: 'التوليد المباشر ما توصلش',
    unavailableNote: 'ما كان حتى مزوّد تصاور مربوط في السيرفر بعد، دونك التوليد يبقى مطفي. التصاور اللي لتحت متولدة بالكود — ما كان والو مزوّر.',
    style: {
      label: 'الستايل',
      cosmic: 'كوني',
      circuit: 'الكتروني',
      minimal: 'بسيط',
      vibrant: 'حيوي',
    },
    copyPrompt: 'انسخ البرومبت',
    promptCopied: 'تنسخ البرومبت!',
    downloadNote: 'التصويرة المتولدة ترجع غير للمتصفح تاعك وما تتخزنش في السيرفر.',
    generatingNote: 'كاين يتولد في السيرفر — يقدر ياخد شوية ثواني.',
    artwork: {
      orbit: 'إشارة مدارية — SVG مخدوم بالكود',
      dunes: 'دارة الصحراء — SVG مخدوم بالكود',
      garden: 'حديقة البيانات — SVG مخدوم بالكود',
    },
  },
  common: {
    loading: 'كاين يحمل...',
    error: 'وقع خطأ',
    retry: 'عاد حاول',
    close: 'سدر',
    back: 'راجع',
    next: 'الجاي',
    previous: 'اللي قبل',
    readMore: 'قرا المزيد',
    viewDetails: 'شوف التفاصيل',
    status: {
      concept: 'فكرة',
      inProgress: 'قيد الإنجاز',
      prototype: 'نموذج أولي',
      completed: 'مكتمل',
    },
  },
  footer: {
    rights: 'كل الحقوق محفوظة.',
    builtWith: 'مبني بـ React، TypeScript، وفضول بشري.',
    privacy: 'الخصوصية',
    terms: 'الشروط',
  },
  sections: {
    quickFacts: 'معلومات سريعة',
    basedIn: 'ساكن في',
    languages: 'اللغات',
    skillsTracked: 'مهارات متتبعة',
    projects: 'مشاريع',
    certificates: 'شهادات',
    yearsExperience: 'سنين خبرة',
    completed: 'تكمّل',
    incomplete: 'ما تكمّلتش',
    present: 'حتى دروك',
    allSkills: 'كل المهارات',
    getInTouch: 'تواصل معايا',
    getInTouchDesc: 'راني ديما مفتوح باش نهضرو على مشاريع جديدة ولا أفكار إبداعية ولا فرص.',
    honestStatus: 'الحالة بالصح',
    languageStats: {
      languages: 'لغات',
      rtlLanguages: 'لغات RTL',
      fluentPlus: 'بطلاقة+',
    },
    languageDescriptions: {
      ar: 'يتكلم العربية كلغة أم مع تحكم كامل في العربية الفصحى.',
      arDZ: 'يتكلم الدارجة الجزائرية كلغة أم، اللهجة المغاربية اللي تتكلم في الجزائر.',
      en: 'الانجليزية B2 — يتكلمها مليح في الخدمة والتقنية.',
      fr: 'الفرنسية B1 — يفهمها ويتكلم بيها في الحياة اليومية.',
      de: 'الألمانية A1 للمبتدئين — عبارات أساسية وراه يتعلم.',
    },
  },
};

// Translation map
export const translations: Record<SupportedLocale, TranslationKeys> = {
  en,
  fr,
  ar,
  'ar-DZ': arDZ,
};

export function getTranslations(locale: SupportedLocale): TranslationKeys {
  return translations[locale] ?? translations.en;
}

export function translate(locale: SupportedLocale, key: string): string {
  const keys = key.split('.');
  let result: unknown = translations[locale] ?? translations.en;

  for (const k of keys) {
    if (result && typeof result === 'object' && k in result) {
      result = (result as Record<string, unknown>)[k];
    } else {
      // Fallback to English
      result = translations.en;
      for (const fk of keys) {
        if (result && typeof result === 'object' && fk in result) {
          result = (result as Record<string, unknown>)[fk];
        } else {
          return key;
        }
      }
      break;
    }
  }

  return typeof result === 'string' ? result : key;
}