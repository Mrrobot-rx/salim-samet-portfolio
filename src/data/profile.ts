/**
 * Profile Data Module
 * Centralized, verified profile information for the portfolio and AI assistant
 * Single source of truth for all personal and professional data
 */

import type {
  ProfileData,
  Experience,
  Skill,
  Project,
} from '../types/profile';

export const profileData: ProfileData = {
  name: 'Salim Samet',
  title: 'IT Support & Digital Solutions | AI & Workflow Automation | Digital Creativity',
  tagline: 'THE DIGITAL WORLD',
  location: 'Algeria',
  // Owner-supplied contact details (confirmed 2026-12-11). Do not replace
  // with placeholders; X/Twitter is intentionally absent until provided.
  email: 'Salimsamet00@gmail.com',
  phone: '+213669989786',
  whatsapp: '+213669989786',
  github: 'https://github.com/Mrrobot-rx',
  linkedin: 'https://www.linkedin.com/in/salim-samet-ai',
  bio: 'A technology enthusiast with 7+ years of hands-on computer troubleshooting and repair experience, combined with formal administrative experience. Passionate about AI-assisted development, workflow automation with n8n, and creating digital solutions that bridge technical complexity with human needs. Currently exploring the intersection of AI, creativity, and practical problem-solving.',

  experience: [
    {
      id: 'exp-1',
      role: 'Administrative Secretary Assistant',
      organization: 'Military Hospital Project',
      location: 'Staoueli, Algiers, Algeria',
      startDate: '2023-05-26',
      endDate: '2024-01-18',
      description: 'Provided comprehensive administrative support for a military hospital project, handling document management, correspondence, and archival systems.',
      responsibilities: [
        'Document handling, classification, and archival management',
        'Correspondence processing and official communication',
        'Administrative support for project coordination',
        'Records management and information organization',
        'Office operations and procedural compliance',
      ],
      type: 'professional',
    },
    {
      id: 'exp-2',
      role: 'Computer Troubleshooting & Repair Specialist (Self-employed)',
      organization: 'Independent Practice',
      location: 'Algeria',
      startDate: '2017-01-01',
      endDate: 'present',
      description: '7+ years of practical experience diagnosing, repairing, and maintaining computer systems across Windows and GNU/Linux platforms.',
      responsibilities: [
        'Hardware diagnostics, repair, and component replacement',
        'Windows installation, configuration, and troubleshooting',
        'GNU/Linux installation, system administration, and support',
        'Data recovery and backup solutions',
        'Network configuration and connectivity troubleshooting',
        'Software installation, optimization, and conflict resolution',
        'Custom PC builds and hardware consulting',
      ],
      type: 'practical',
    },
  ],

  education: [
    {
      id: 'edu-1',
      degree: 'Baccalaureate in Foreign Languages',
      institution: 'Secondary Education',
      location: 'Algeria',
      startYear: 2016,
      endYear: 2019,
      completed: true,
      description: 'Focus on language studies including Arabic, French, and English.',
    },
    {
      id: 'edu-2',
      degree: 'First-Year Law Studies',
      institution: 'Larbi Tebessi University',
      location: 'Algeria',
      startYear: 2019,
      endYear: 2020,
      completed: false,
      description: 'Completed first year of law program before pivoting to technology.',
    },
    {
      id: 'edu-3',
      degree: 'Software Engineering Studies',
      institution: 'Yancheng Teachers University',
      location: 'Yancheng, Jiangsu, China',
      startYear: 2020,
      endYear: 2022,
      completed: false,
      description: 'Pursued software engineering studies abroad. This is not a completed degree.',
    },
  ],

  certificates: [
    {
      id: 'cert-1',
      name: 'AI Foundations',
      issuer: 'OpenAI Academy',
      date: '2026-07-22',
      credentialId: 'OPENAI-ACADEMY-AI-FOUNDATIONS-2026',
    },
    {
      id: 'cert-2',
      name: 'Introduction to Prompt Engineering with GitHub Copilot',
      issuer: 'Microsoft',
      date: '2026-04-13',
      credentialId: 'MS-PROMPT-ENG-GITHUB-COPILOT-2026',
    },
  ],

  languages: [
    {
      id: 'lang-1',
      name: 'Arabic',
      nativeName: 'العربية',
      code: 'ar',
      proficiency: 'native',
      rtl: true,
      flag: '🇸🇦',
    },
    {
      id: 'lang-2',
      name: 'English',
      nativeName: 'English',
      code: 'en',
      proficiency: 'b2',
      flag: '🇺🇸',
    },
    {
      id: 'lang-3',
      name: 'French',
      nativeName: 'Français',
      code: 'fr',
      proficiency: 'b1',
      flag: '🇫🇷',
    },
    {
      id: 'lang-4',
      name: 'German',
      nativeName: 'Deutsch',
      code: 'de',
      proficiency: 'a1',
      flag: '🇩🇪',
    },
    {
      id: 'lang-5',
      name: 'Algerian Darija',
      nativeName: 'الدارجة الجزائرية',
      code: 'ar-DZ',
      proficiency: 'native',
      rtl: true,
      flag: '🇩🇿',
    },
  ],

  skills: [
    // Operating Systems
    { id: 'skill-1', name: 'Windows', category: 'os', proficiency: 90 },
    { id: 'skill-2', name: 'GNU/Linux', category: 'os', proficiency: 85 },

    // Productivity
    { id: 'skill-3', name: 'Microsoft Office', category: 'productivity', proficiency: 88 },
    { id: 'skill-4', name: 'Google Workspace', category: 'productivity', proficiency: 85 },

    // Creative
    { id: 'skill-5', name: 'Canva', category: 'creative', proficiency: 80 },
    { id: 'skill-6', name: 'Photoshop', category: 'creative', proficiency: 70 },
    { id: 'skill-7', name: 'Sketchbook', category: 'creative', proficiency: 75 },
    { id: 'skill-8', name: 'CapCut', category: 'creative', proficiency: 75 },

    // AI & Development
    { id: 'skill-9', name: 'ChatGPT', category: 'ai', proficiency: 85 },
    { id: 'skill-10', name: 'Prompt Engineering', category: 'ai', proficiency: 80 },
    { id: 'skill-11', name: 'AI-Assisted Development', category: 'ai', proficiency: 75 },
    { id: 'skill-12', name: 'n8n Workflow Automation', category: 'ai', proficiency: 70 },

    // Technical
    { id: 'skill-13', name: 'Hardware Diagnostics & Repair', category: 'technical', proficiency: 90 },
    { id: 'skill-14', name: 'Data Recovery', category: 'technical', proficiency: 80 },
    { id: 'skill-15', name: 'Network Configuration', category: 'technical', proficiency: 75 },
    { id: 'skill-16', name: 'System Administration (Linux)', category: 'technical', proficiency: 80 },
  ],

  projects: [
    {
      id: 'proj-1',
      title: 'GOABROAD AI',
      tagline: 'International Opportunities Platform Concept',
      description: 'An AI-powered platform concept designed to help users discover, evaluate, and apply for international opportunities including education, work, and migration pathways.',
      longDescription: 'GOABROAD AI envisions a comprehensive platform that leverages AI to match user profiles with global opportunities. The concept addresses the complexity of navigating international programs, visa requirements, and application processes by providing personalized recommendations, document guidance, and timeline management.',
      purpose: 'To democratize access to global opportunities by removing information asymmetry and reducing the complexity of international applications.',
      features: [
        'AI-powered profile-opportunity matching',
        'Visa and requirement guidance per country',
        'Application timeline and document checklist',
        'Scholarship and funding discovery',
        'Community insights and success stories',
        'Multi-language support (EN, FR, AR)',
      ],
      technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'OpenAI API', 'n8n', 'Tailwind CSS'],
      status: 'concept',
      startDate: '2025-01-01',
      category: 'ai-platform',
      images: [],
      links: {
        caseStudy: '/projects/goabroad-ai',
      },
      honestStatus: 'Early concept phase. No code written, no users, no funding. Core user flows and data models designed. Seeking validation and potential collaborators.',
    },
    {
      id: 'proj-2',
      title: 'NUTRIVOX',
      tagline: 'Algerian Nutrition & Food Intelligence Concept',
      description: 'A localized nutrition intelligence platform concept tailored for the Algerian market, combining food database, dietary analysis, and culturally relevant recommendations.',
      longDescription: 'NUTRIVOX addresses the gap in nutrition tracking tools for the Algerian context. Most existing apps lack local food databases, cultural dietary patterns, and Arabic/Darija interfaces. This concept combines a verified Algerian food composition database with AI-powered meal analysis and personalized nutrition guidance.',
      purpose: 'To provide Algerians with culturally relevant, scientifically grounded nutrition tools in their native languages.',
      features: [
        'Algerian food composition database (1000+ items)',
        'Darija/Arabic/French multi-language interface',
        'AI meal photo analysis for local dishes',
        'Ramadan-specific nutrition planning',
        'Traditional recipe nutritional breakdown',
        'Health condition dietary adaptations (diabetes, hypertension)',
      ],
      technologies: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'TensorFlow Lite', 'OpenFoodFacts API'],
      status: 'concept',
      startDate: '2025-03-01',
      category: 'nutrition',
      images: [],
      links: {
        caseStudy: '/projects/nutrivox',
      },
      honestStatus: 'Concept and research phase. Food database research initiated. No mobile app developed. Requires nutritionist collaboration and regulatory review for health claims.',
    },
    {
      id: 'proj-3',
      title: 'IT SUPPORT & DIGITAL SOLUTIONS',
      tagline: 'Comprehensive Technical Services',
      description: 'Professional IT support services covering hardware repair, system administration, network configuration, and digital transformation consulting for individuals and small businesses.',
      longDescription: 'Built on 7+ years of hands-on experience, this service offering provides end-to-end technical support: from hardware diagnostics and repair to cloud migration and workflow automation. Specializes in bridging the gap between technical complexity and practical user needs.',
      purpose: 'To deliver reliable, accessible technical expertise that empowers users and organizations to focus on their core work.',
      features: [
        'Hardware repair & custom PC builds',
        'Windows/Linux installation & administration',
        'Data recovery & backup strategies',
        'Network setup & troubleshooting',
        'Cloud migration (Google Workspace, Microsoft 365)',
        'Workflow automation with n8n',
        'Security hardening & best practices',
        'Remote & on-site support',
      ],
      technologies: ['Windows Server', 'Ubuntu/Debian', 'Proxmox', 'Docker', 'n8n', 'Ansible', 'Veeam', 'RMM Tools'],
      status: 'in-progress',
      startDate: '2017-01-01',
      category: 'it-support',
      images: [],
      links: {},
      honestStatus: 'Active service offering with real clients. 7+ years practical experience. Continuously expanding service scope to include automation and cloud solutions.',
    },
    {
      id: 'proj-4',
      title: 'DIGITAL CREATIVITY',
      tagline: 'Visual Design & Content Creation',
      description: 'Creative services spanning graphic design, video editing, digital illustration, and AI-assisted content creation for brands and personal projects.',
      longDescription: 'Combining traditional creative tools with modern AI workflows to produce visual content efficiently. Services include brand identity, social media content, video production, and experimental AI art generation. Focus on practical creativity that serves communication goals.',
      purpose: 'To make professional-quality visual content accessible through hybrid human-AI creative workflows.',
      features: [
        'Brand identity & logo design',
        'Social media content creation',
        'Video editing & motion graphics (CapCut, Premiere)',
        'Digital illustration (Sketchbook, Photoshop)',
        'AI-assisted design (Midjourney, DALL-E, Stable Diffusion)',
        'Prompt engineering for consistent visual styles',
        'Template systems for scalable content',
      ],
      technologies: ['Photoshop', 'Illustrator', 'Canva', 'CapCut', 'Premiere Pro', 'Sketchbook', 'Midjourney', 'Stable Diffusion', 'ComfyUI'],
      status: 'in-progress',
      startDate: '2020-01-01',
      category: 'creative',
      images: [],
      links: {},
      honestStatus: 'Active freelance practice. Portfolio of real client work. Actively integrating AI tools into creative pipeline. No agency or team — solo practitioner.',
    },
  ],
};

/**
 * Helper functions for accessing profile data
 */
export const getExperienceByType = (type: Experience['type']) =>
  profileData.experience.filter((exp) => exp.type === type);

export const getProjectsByCategory = (category: Project['category']) =>
  profileData.projects.filter((proj) => proj.category === category);

export const getSkillsByCategory = (category: Skill['category']) =>
  profileData.skills.filter((skill) => skill.category === category);

export const getLanguageByCode = (code: string) =>
  profileData.languages.find((lang) => lang.code === code);

export const getProjectById = (id: string) =>
  profileData.projects.find((proj) => proj.id === id);

export default profileData;