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
    introduction: string;
    cta: string;
    scrollHint: string;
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
    };
    navigation: {
      title: string;
      goTo: string;
      sections: string[];
    };
    thinking: string;
    error: string;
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
    introduction: 'Welcome to my digital world — where IT expertise meets AI innovation and creative exploration.',
    cta: 'Explore the Universe',
    scrollHint: 'Scroll to begin',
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
    bootLines: ['MR ROBOT INITIALIZING...', 'SYSTEM ONLINE...', 'SALIM SAMET — THE DIGITAL WORLD'],
    enter: 'ENTER THE WORLD',
    explore: 'EXPLORE WITHOUT INTRO',
    note: 'A short, skippable entrance. The full portfolio remains one click away.',
    replay: 'Replay intro',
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
    },
    navigation: {
      title: 'Quick Navigation',
      goTo: 'Go to',
      sections: ['Signal', 'Mindset', 'Journey', 'Capabilities', 'Lab', 'Knowledge', 'Connections', 'Next Signal'],
    },
    thinking: 'Thinking...',
    error: 'Something went wrong. Please try again.',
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
      error: 'Failed to generate image',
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
    providerNotice: 'Image generation requires a configured AI provider (OpenAI DALL-E, Stability AI, Replicate, etc.). Add API credentials to .env to enable.',
    unavailableTitle: 'Live generation not connected',
    unavailableNote: 'No image provider is configured for this preview, so generation stays off. The procedural artwork in this portfolio is generated in code — nothing here is faked.',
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
    introduction: 'Bienvenue dans mon univers numérique — où l\'expertise IT rencontre l\'innovation IA et l\'exploration créative.',
    cta: 'Explorer l\'Univers',
    scrollHint: 'Faites défiler pour commencer',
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
    bootLines: ['INITIALISATION DE MR ROBOT...', 'SYSTÈME EN LIGNE...', 'SALIM SAMET — LE MONDE NUMÉRIQUE'],
    enter: 'ENTRER DANS LE MONDE',
    explore: 'EXPLORER SANS L’INTRODUCTION',
    note: 'Une ouverture courte et ignorable. Tout le portfolio reste à un clic.',
    replay: 'Rejouer l’introduction',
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
    },
    navigation: {
      title: 'Navigation Rapide',
      goTo: 'Aller à',
      sections: ['Signal', 'État d\'Esprit', 'Parcours', 'Capacités', 'Labo', 'Savoir', 'Connexions', 'Prochain Signal'],
    },
    thinking: 'Réflexion...',
    error: 'Quelque chose s\'est mal passé. Veuillez réessayer.',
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
      error: 'Échec de la génération d\'image',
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
    providerNotice: 'La génération d\'images nécessite un fournisseur IA configuré (OpenAI DALL-E, Stability AI, Replicate, etc.). Ajoutez les identifiants API dans .env pour activer.',
    unavailableTitle: 'Génération en direct non connectée',
    unavailableNote: 'Aucun fournisseur d’images n’est configuré pour cet aperçu : la génération reste désactivée. Les visuels procéduraux de ce portfolio sont générés en code — rien n’est simulé.',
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
    introduction: 'أهلاً بكم في كونِي الرقمي — حيث تلتقي خبرة تكنولوجيا المعلومات بابتكار الذكاء الاصطناعي والاستكشاف الإبداعي.',
    cta: 'استكشف الكون',
    scrollHint: 'مرر للبدء',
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
    bootLines: ['MR ROBOT قيد التهيئة...', 'النظام متصل...', 'سليم سامت — العالم الرقمي'],
    enter: 'ادخل العالم',
    explore: 'استكشف دون المقدمة',
    note: 'مدخل قصير يمكن تخطيه. يبقى الموقع الكامل على بعد نقرة واحدة.',
    replay: 'إعادة عرض المقدمة',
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
    },
    navigation: {
      title: 'تنقل سريع',
      goTo: 'انتقل إلى',
      sections: ['الإشارة', 'العقلية', 'الرحلة', 'القدرات', 'المختبر', 'المعرفة', 'التواصل', 'الإشارة القادمة'],
    },
    thinking: 'جاري التفكير...',
    error: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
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
      error: 'فشل توليد الصورة',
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
    providerNotice: 'توليد الصور يتطلب مزود ذكاء اصطناعي مُكوَّن (OpenAI DALL-E، Stability AI، Replicate، إلخ). أضف بيانات اعتماد API في .env للتفعيل.',
    unavailableTitle: 'التوليد المباشر غير متصل',
    unavailableNote: 'لا يوجد مزود صور مُكوَّن في هذه المعاينة، لذا يبقى التوليد متوقفاً. الرسومات الإجرائية في هذه المحفظة مولدة بالرمز — لا شيء هنا مُزيّف.',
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
    introduction: 'مرحباً بكم في كونِي الرقمي — حيث تلتقي الخبرة التقنية بالذكاء الاصطناعي والإبداع.',
    cta: 'اكتشف الكون',
    scrollHint: 'مرر للبداية',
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
    bootLines: ['MR ROBOT كاين يتهيأ...', 'السيستام خدام...', 'سليم سامت — العالم الرقمي'],
    enter: 'ادخل للعالم',
    explore: 'كمل بلا المقدمة',
    note: 'بداية قصيرة وتقدر تتخطاها. الموقع كامل يبقى على بعد كليك.',
    replay: 'عاود المقدمة',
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
    },
    navigation: {
      title: 'تنقل سريع',
      goTo: 'روح ل',
      sections: ['الإشارة', 'العقلية', 'الرحلة', 'القدرات', 'المختبر', 'المعرفة', 'التواصل', 'الإشارة الجاية'],
    },
    thinking: 'كاين يفكر...',
    error: 'وقع خطأ. عاود حاول.',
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
      error: 'ماتوليداتش الصورة',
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
    providerNotice: 'توليد الصور خاصو مزود ذكاء اصطناعي مركب (OpenAI DALL-E، Stability AI، Replicate، الخ). ضيف مفاتيح API في .env باش تشتغل.',
    unavailableTitle: 'التوليد المباشر ما هوش مربوط',
    unavailableNote: 'حتى مزود صور ما هوش مركب في هاذ المعاينة، دونك التوليد يبقى مطفي. الرسومات تاع الموقع مخدومة بالكود — حتى شي ما هو مزيف هنا.',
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