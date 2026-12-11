/**
 * Mr Robot offline knowledge base.
 *
 * Built ONLY from src/data/profile.ts (single source of truth). Replies are
 * localized for en/fr/ar/ar-DZ and selected by keyword intent. This is a
 * deterministic FAQ — NOT a language model. When a live provider endpoint
 * exists, src/assistant/provider.ts streams from it instead and falls back
 * here on any failure.
 */
import { profileData } from '../data/profile';
import type { SupportedLocale } from '../locales';

type Lang = SupportedLocale;

const L = {
  en: {
    hello: `Hello! I'm Mr Robot, your guide to Salim Samet's digital world. Ask me about his skills, projects, experience, education, languages, or how to contact him.`,
    who: `Salim Samet is based in Algeria. He works in IT support & digital solutions, AI & workflow automation, and digital creativity — with 7+ years of hands-on computer troubleshooting and repair experience.`,
    skillsIntro: `Salim's skills, grouped:`,
    projectsIntro: `Salim's four main projects in THE LAB:`,
    experience: `**Professional experience**\n• Administrative Secretary Assistant — Military Hospital Project, Staoueli, Algiers (May 2023 – Jan 2024)\n• Computer Troubleshooting & Repair Specialist (self-employed, 2017–present): hardware diagnostics, Windows/Linux installation, data recovery, network configuration, custom PC builds.`,
    education: `**Education**\n• Baccalaureate in Foreign Languages (2019) — completed\n• First-year Law, Larbi Tebessi University (2019–2020) — not completed\n• Software Engineering studies, Yancheng Teachers University, China (2020–2022) — degree not completed`,
    certificates: `**Certificates**\n• OpenAI Academy — AI Foundations (22 July 2026)\n• Microsoft — Introduction to Prompt Engineering with GitHub Copilot (13 April 2026)`,
    languages: `**Languages Salim speaks**\n• Arabic — native\n• Algerian Darija — native\n• English — B2\n• French — B1\n• German — A1\n\nThis portfolio is available in English, French, Arabic, and Algerian Darija with full RTL layout for Arabic/Darija.`,
    contactHead: `You can reach Salim at:`,
    contactElsewhere: `Elsewhere:`,
    contactForm: `Or use the contact form in "THE NEXT SIGNAL" section.`,
    navigate: `The world has eight destinations:\n1. **SIGNAL CORE** — introduction\n2. **ORIGIN** — mindset & background\n3. **SYSTEMS** — capabilities & skills\n4. **INNOVATION LAB** — projects\n5. **CREATIVE DIMENSION** — creativity\n6. **MEMORY ARCHIVE** — knowledge & journey\n7. **GLOBAL GATEWAY** — languages\n8. **TRANSMISSION** — contact\n\nUse the header menu, the world map, or the 3D station to travel.`,
    defaultReply: `I'm Mr Robot in offline mode. I can tell you about Salim's background, skills, projects (GOABROAD AI, NUTRIVOX, IT Support, Digital Creativity), education, certificates, languages, or contact details. What would you like to explore?`,
    purpose: 'Purpose',
    features: 'Highlights',
    stack: 'Stack / tools',
    honestStatus: 'Honest status',
  },
  fr: {
    hello: `Bonjour ! Je suis Mr Robot, votre guide dans le monde numérique de Salim Samet. Posez-moi des questions sur ses compétences, ses projets, son expérience, sa formation, ses langues ou comment le contacter.`,
    who: `Salim Samet est basé en Algérie. Il travaille dans le support informatique et les solutions numériques, l'IA et l'automatisation des flux, et la créativité numérique — avec plus de 7 ans d'expérience pratique en dépannage et réparation informatique.`,
    skillsIntro: `Les compétences de Salim, par domaine :`,
    projectsIntro: `Les quatre projets principaux de Salim dans LE LABO :`,
    experience: `**Expérience professionnelle**\n• Assistant secrétaire administratif — Projet d'hôpital militaire, Staoueli, Alger (mai 2023 – janv. 2024)\n• Spécialiste dépannage et réparation informatique (indépendant, depuis 2017) : diagnostic matériel, installation Windows/Linux, récupération de données, configuration réseau, montages PC sur mesure.`,
    education: `**Formation**\n• Baccalauréat en langues étrangères (2019) — terminé\n• Première année de droit, Université Larbi Tebessi (2019–2020) — non terminée\n• Études d'ingénierie logicielle, Université Yancheng, Chine (2020–2022) — diplôme non terminé`,
    certificates: `**Certificats**\n• OpenAI Academy — AI Foundations (22 juillet 2026)\n• Microsoft — Introduction au Prompt Engineering avec GitHub Copilot (13 avril 2026)`,
    languages: `**Langues parlées par Salim**\n• Arabe — langue maternelle\n• Darija algérienne — langue maternelle\n• Anglais — B2\n• Français — B1\n• Allemand — A1\n\nCe portfolio est disponible en anglais, français, arabe et darija algérienne, avec mise en page RTL complète pour l'arabe/la darija.`,
    contactHead: `Vous pouvez joindre Salim à :`,
    contactElsewhere: `Ailleurs :`,
    contactForm: `Ou utilisez le formulaire dans la section « THE NEXT SIGNAL ».`,
    navigate: `Le monde compte huit destinations :\n1. **SIGNAL CORE** — présentation\n2. **ORIGIN** — état d'esprit et parcours\n3. **SYSTEMS** — compétences techniques\n4. **INNOVATION LAB** — projets\n5. **CREATIVE DIMENSION** — créativité\n6. **MEMORY ARCHIVE** — connaissances et parcours\n7. **GLOBAL GATEWAY** — langues\n8. **TRANSMISSION** — contact\n\nUtilisez le menu, la carte du monde ou la station 3D pour voyager.`,
    defaultReply: `Je suis Mr Robot en mode hors ligne. Je peux vous parler du parcours de Salim, de ses compétences, de ses projets (GOABROAD AI, NUTRIVOX, IT Support, Digital Creativity), de sa formation, de ses certificats, de ses langues ou de ses coordonnées. Que souhaitez-vous explorer ?`,
    purpose: 'Objectif',
    features: 'Points forts',
    stack: 'Stack / outils',
    honestStatus: 'Statut honnête',
  },
  ar: {
    hello: `مرحباً! أنا السيد روبوت، دليلك إلى العالم الرقمي لسليم سامت. اسألني عن مهاراته أو مشاريعه أو خبرته أو تعليمه أو لغاته أو كيفية التواصل معه.`,
    who: `سليم سامت مقيم في الجزائر. يعمل في الدعم التقني والحلول الرقمية والذكاء الاصطناعي وأتمتة سير العمل والإبداع الرقمي — بخبرة عملية تزيد عن 7 سنوات في صيانة وإصلاح الحواسيب.`,
    skillsIntro: `مهارات سليم مقسمة حسب المجال:`,
    projectsIntro: `مشاريع سليم الأربعة الرئيسية في المختبر:`,
    experience: `**الخبرة المهنية**\n• مساعد سكرتير إداري — مشروع المستشفى العسكري، سطاوالي، الجزائر العاصمة (مايو 2023 – يناير 2024)\n• متخصص صيانة وإصلاح حواسيب (عمل حر، منذ 2017): تشخيص العتاد، تثبيت Windows/Linux، استرجاع البيانات، ضبط الشبكات، تجميع حواسيب مخصصة.`,
    education: `**التعليم**\n• بكالوريا لغات أجنبية (2019) — مكتملة\n• السنة الأولى حقوق، جامعة العربي التبسي (2019–2020) — غير مكتملة\n• دراسات هندسة البرمجيات، جامعة يانتشنغ، الصين (2020–2022) — الشهادة غير مكتملة`,
    certificates: `**الشهادات**\n• أكاديمية OpenAI — أساسيات الذكاء الاصطناعي (22 جويلية 2026)\n• مايكروسوفت — مقدمة في هندسة الموجهات مع GitHub Copilot (13 أفريل 2026)`,
    languages: `**اللغات التي يتكلمها سليم**\n• العربية — اللغة الأم\n• الدارجة الجزائرية — اللغة الأم\n• الإنجليزية — B2\n• الفرنسية — B1\n• الألمانية — A1\n\nهذا الموقع متوفر بالإنجليزية والفرنسية والعربية والدارجة الجزائرية مع تخطيط RTL كامل للعربية والدارجة.`,
    contactHead: `يمكنك التواصل مع سليم عبر:`,
    contactElsewhere: `وفي أماكن أخرى:`,
    contactForm: `أو استخدم نموذج الاتصال في قسم «THE NEXT SIGNAL».`,
    navigate: `يضم العالم ثماني وجهات:\n1. **SIGNAL CORE** — مقدمة\n2. **ORIGIN** — العقلية والخلفية\n3. **SYSTEMS** — القدرات والمهارات\n4. **INNOVATION LAB** — المشاريع\n5. **CREATIVE DIMENSION** — الإبداع\n6. **MEMORY ARCHIVE** — المعرفة والمسار\n7. **GLOBAL GATEWAY** — اللغات\n8. **TRANSMISSION** — الاتصال\n\nاستخدم قائمة الرأس أو خريطة العالم أو المحطة ثلاثية الأبعاد للتنقل.`,
    defaultReply: `أنا السيد روبوت في الوضع دون اتصال. يمكنني إخبارك عن خلفية سليم ومهاراته ومشاريعه (GOABROAD AI وNUTRIVOX والدعم التقني والإبداع الرقمي) وتعليمه وشهاداته ولغاته ووسائل التواصل معه. ماذا تريد أن تستكشف؟`,
    purpose: 'الهدف',
    features: 'أبرز النقاط',
    stack: 'الأدوات والتقنيات',
    honestStatus: 'الحالة بصدق',
  },
  'ar-DZ': {
    hello: `أهلا! أنا Mr Robot، الدليل ديالك في العالم الرقمي تاع سليم سامت. سقسي على المهارات ولا المشاريع ولا الخبرة ولا القراية ولا اللغات ولا كيفاش تواصل معاه.`,
    who: `سليم سامت ساكن في الجزائر. يخدم في الدعم التقني والحلول الرقمية والذكاء الاصطناعي وأتمتة الخدمة والإبداع الرقمي — عندو أكثر من 7 سنين خبرة عملية في صيانة وتصليح الحواسيب.`,
    skillsIntro: `مهارات سليم مقسمة:`,
    projectsIntro: `المشاريع الأربعة تاع سليم في اللابو:`,
    experience: `**الخبرة المهنية**\n• مساعد سكرتير إداري — مشروع السبيطار العسكري، سطاوالي، العاصمة (ماي 2023 – جانفي 2024)\n• متخصص تصليح وصيانة حواسيب (خدمة حرة، من 2017): تشخيص الماتريال، تنصيب Windows/Linux، استرجاع المعطيات، ضبط الريزو، تجميع بي سي على الطلب.`,
    education: `**القراية**\n• الباك لغات أجنبية (2019) — كملها\n• السنة الأولى حقوق، جامعة العربي التبسي (2019–2020) — ما كملتهاش\n• قراية هندسة البرمجيات، جامعة يانتشنغ، الصين (2020–2022) — الديبلوم ما كملش`,
    certificates: `**الشهادات**\n• OpenAI Academy — AI Foundations (22 جويلية 2026)\n• Microsoft — Introduction to Prompt Engineering مع GitHub Copilot (13 أفريل 2026)`,
    languages: `**اللغات اللي يتكلمهم سليم**\n• العربية — اللغة الأم\n• الدارجة الجزايرية — اللغة الأم\n• الإنجليزية — B2\n• الفرنسية — B1\n• الألمانية — A1\n\nالموقع هذا كاين بالإنجليزية والفرنسية والعربية والدارجة، مع RTL كامل للعربية والدارجة.`,
    contactHead: `تقدر تواصل مع سليم في:`,
    contactElsewhere: `وفي بلايص وحدوخرين:`,
    contactForm: `ولا استعمل الفورم في قسم «THE NEXT SIGNAL».`,
    navigate: `العالم فيه ثمانية بلايص:\n1. **SIGNAL CORE** — مقدمة\n2. **ORIGIN** — العقلية والخلفية\n3. **SYSTEMS** — المهارات\n4. **INNOVATION LAB** — المشاريع\n5. **CREATIVE DIMENSION** — الإبداع\n6. **MEMORY ARCHIVE** — المعرفة والمسار\n7. **GLOBAL GATEWAY** — اللغات\n8. **TRANSMISSION** — الاتصال\n\nاستعمل المينو ولا خريطة العالم ولا المحطة ثلاثية الأبعاد باش تتنقل.`,
    defaultReply: `أنا Mr Robot في وضع دون اتصال. نقدر نقولك على خلفية سليم ومهاراتو ومشاريعو (GOABROAD AI وNUTRIVOX والدعم التقني والإبداع الرقمي) وقرايتو وشهاداتو ولغاتو وكيفاش تواصل معاه. واش تحب تكتشف؟`,
    purpose: 'الهدف',
    features: 'أبرز الحوايج',
    stack: 'الأدوات',
    honestStatus: 'الحالة بالصح',
  },
} as const;

function skillsText(t: (typeof L)[Lang]): string {
  const groups = new Map<string, string[]>();
  for (const skill of profileData.skills) {
    const list = groups.get(skill.category) ?? [];
    list.push(skill.name);
    groups.set(skill.category, list);
  }
  const lines = [t.skillsIntro, ''];
  for (const [category, names] of groups) {
    lines.push(`**${category}:** ${names.join(', ')}`);
  }
  return lines.join('\n');
}

function projectDetail(t: (typeof L)[Lang], id: string): string | null {
  const p = profileData.projects.find((proj) => proj.id === id);
  if (!p) return null;
  return `**${p.title}** — ${p.tagline}\n\n**${t.purpose}:** ${p.purpose}\n\n**${t.features}:** ${p.features.join(', ')}\n\n**${t.stack}:** ${p.technologies.join(', ')}\n\n**${t.honestStatus}:** ${p.honestStatus}`;
}

function projectsText(t: (typeof L)[Lang]): string {
  const lines = [t.projectsIntro, ''];
  profileData.projects.forEach((p, i) => {
    lines.push(`${i + 1}. **${p.title}** — ${p.tagline}`);
  });
  return lines.join('\n');
}

function contactText(t: (typeof L)[Lang]): string {
  const lines = [
    t.contactHead,
    `📧 ${profileData.email}`,
    profileData.whatsapp ? `💬 WhatsApp: ${profileData.whatsapp}` : null,
    `📍 ${profileData.location}`,
    '',
    t.contactElsewhere,
    profileData.github ? `• GitHub: ${profileData.github}` : null,
    profileData.linkedin ? `• LinkedIn: ${profileData.linkedin}` : null,
    profileData.twitter ? `• X/Twitter: ${profileData.twitter}` : null,
    '',
    t.contactForm,
  ].filter(Boolean);
  return lines.join('\n');
}

/**
 * Localized offline reply. Intent keywords are checked across all four
 * UI languages so free-text questions in any supported language resolve.
 */
export function offlineReply(userMessage: string, locale: Lang): string {
  const t = L[locale] ?? L.en;
  const m = userMessage.toLowerCase();

  const has = (...words: string[]) => words.some((w) => m.includes(w));

  if (
    has(
      'goabroad',
    )
  ) {
    return projectDetail(t, 'proj-1') ?? t.defaultReply;
  }
  if (has('nutrivox', 'nutri')) return projectDetail(t, 'proj-2') ?? t.defaultReply;
  if (has('it support', 'digital solution', 'الدعم التقني', 'الدعم الرقمي', 'support informatique', 'solutions numériques', 'دعم تقني')) {
    return projectDetail(t, 'proj-3') ?? t.defaultReply;
  }
  if (has('creative', 'creativity', 'design', 'digital creativity', 'إبداع', 'تصميم', 'créativ', 'designer')) {
    return projectDetail(t, 'proj-4') ?? t.defaultReply;
  }
  if (
    has(
      'hello', 'hi', 'hey', 'bonjour', 'salut', 'مرحب', 'سلام', 'أهلا', 'اهلا', 'أهلاً', 'صباح',
    )
  ) {
    return t.hello;
  }
  if (
    has(
      'who is', 'who\'s salim', 'من هو', 'شكون', 'c\'est qui', 'qui est salim', 'about salim', 'عن سليم', 'sobre',
    )
  ) {
    return t.who;
  }
  if (
    has(
      'skill', 'tech stack', 'technology', 'technologies', 'مهار', 'قدرات', 'compétence', 'technologie', 'مهارة',
    )
  ) {
    return skillsText(t);
  }
  if (
    has(
      'experience', 'career', 'job', 'خبرة', 'مسار مهني', 'expérience', 'parcours',
    )
  ) {
    return t.experience;
  }
  if (
    has(
      'education', 'study', 'studies', 'degree', 'university', 'تعليم', 'دراسة', 'جامعة', 'formation', 'études', 'université', 'قراية',
    )
  ) {
    return t.education;
  }
  if (
    has(
      'certificate', 'certification', 'credential', 'شهاد', 'certificat', 'ديبلوم',
    )
  ) {
    return t.certificates;
  }
  if (
    has(
      'language', 'speak', 'لغات', 'لغة', 'langue', 'langues', 'parle', 'يتكلم',
    )
  ) {
    return t.languages;
  }
  if (
    has(
      'contact', 'email', 'hire', 'whatsapp', 'تواصل', 'اتصال', 'واتساب', 'contacter', 'e-mail', 'بريد',
    )
  ) {
    return contactText(t);
  }
  if (
    has(
      'project', 'portfolio', 'lab', 'مشروع', 'مشاريع', 'projet', 'projets', 'laboratoire',
    )
  ) {
    return projectsText(t);
  }
  if (
    has(
      'navigate', 'go to', 'section', 'where is', 'map', 'خريطة', 'تنقل', 'اين', 'أين', 'aller', 'où',
    )
  ) {
    return t.navigate;
  }
  return t.defaultReply;
}

/** Compact knowledge snapshot sent to a live provider (server-side prompt). */
export function buildKnowledgeContext(): string {
  const p = profileData;
  const skills = p.skills.map((s) => `${s.name} (${s.category})`).join(', ');
  const projects = p.projects
    .map((proj) => `- ${proj.title}: ${proj.tagline} — ${proj.purpose} [Status: ${proj.honestStatus}]`)
    .join('\n');
  const certs = p.certificates.map((c) => `- ${c.name} (${c.issuer}, ${c.date})`).join('\n');
  const langs = p.languages.map((l) => `${l.name} (${l.proficiency})`).join(', ');
  return [
    `Name: ${p.name}; Title: ${p.title}; Location: ${p.location}`,
    `Email: ${p.email}${p.whatsapp ? `; WhatsApp: ${p.whatsapp}` : ''}`,
    `GitHub: ${p.github ?? 'not provided'}; LinkedIn: ${p.linkedin ?? 'not provided'}`,
    `Skills: ${skills}`,
    `Projects:\n${projects}`,
    `Certificates:\n${certs}`,
    `Languages: ${langs}`,
    `Rule: answer only from these verified facts. Never invent experience, clients, metrics, or credentials. If unknown, say so.`,
  ].join('\n');
}
