import {
  Bot,
  Sparkles,
  Brain,
  ClipboardList,
  Layers,
  BarChart3,
  Map,
  Store,
  Users,
  Building2,
  type LucideIcon,
} from "lucide-react";

export type FeatureItem = {
  id: string;
  icon: LucideIcon;
  titleKey: string;
  descKey: string;
};

export type CertificationItem = {
  id: string;
  name: string;
  abbr: string;
  gradient: string;
  topics: string;
};

export type PricingPlan = {
  id: string;
  nameKey: string;
  priceMonthly: number;
  priceAnnual: number;
  descKey: string;
  featuresKey: string;
  highlighted?: boolean;
  ctaKey: string;
};

export const LANDING_FEATURES: FeatureItem[] = [
  { id: "ai-tutor", icon: Bot, titleKey: "aiTutor", descKey: "aiTutorDesc" },
  { id: "ai-mentor", icon: Sparkles, titleKey: "aiMentor", descKey: "aiMentorDesc" },
  { id: "ai-coach", icon: Brain, titleKey: "aiCoach", descKey: "aiCoachDesc" },
  { id: "mock-exams", icon: ClipboardList, titleKey: "mockExams", descKey: "mockExamsDesc" },
  { id: "flashcards", icon: Layers, titleKey: "flashcards", descKey: "flashcardsDesc" },
  { id: "analytics", icon: BarChart3, titleKey: "analytics", descKey: "analyticsDesc" },
  { id: "knowledge-map", icon: Map, titleKey: "knowledgeMap", descKey: "knowledgeMapDesc" },
  { id: "marketplace", icon: Store, titleKey: "marketplace", descKey: "marketplaceDesc" },
  { id: "community", icon: Users, titleKey: "community", descKey: "communityDesc" },
  { id: "enterprise", icon: Building2, titleKey: "enterprise", descKey: "enterpriseDesc" },
];

export const CERTIFICATIONS: CertificationItem[] = [
  { id: "cfm", name: "Certified Financial Manager", abbr: "CFM", gradient: "from-indigo-500 to-violet-600", topics: "12 domains" },
  { id: "pmp", name: "Project Management Professional", abbr: "PMP", gradient: "from-blue-500 to-cyan-500", topics: "3 domains" },
  { id: "capm", name: "Certified Associate in PM", abbr: "CAPM", gradient: "from-sky-500 to-blue-600", topics: "4 domains" },
  { id: "rmp", name: "Risk Management Professional", abbr: "RMP", gradient: "from-amber-500 to-orange-600", topics: "7 domains" },
  { id: "psm", name: "Professional Scrum Master", abbr: "PSM", gradient: "from-emerald-500 to-teal-600", topics: "Scrum framework" },
  { id: "aws", name: "AWS Solutions Architect", abbr: "AWS", gradient: "from-orange-500 to-amber-600", topics: "Cloud architecture" },
  { id: "azure", name: "Microsoft Azure Administrator", abbr: "Azure", gradient: "from-blue-600 to-indigo-700", topics: "Cloud services" },
  { id: "cisco", name: "Cisco CCNA", abbr: "Cisco", gradient: "from-cyan-600 to-blue-700", topics: "Networking" },
  { id: "comptia", name: "CompTIA Security+", abbr: "CompTIA", gradient: "from-red-500 to-rose-600", topics: "Cybersecurity" },
];

export const MARKETPLACE_TABS = [
  { id: "trending", labelKey: "trending" },
  { id: "popular", labelKey: "popular" },
  { id: "bestSellers", labelKey: "bestSellers" },
  { id: "aiGenerated", labelKey: "aiGenerated" },
  { id: "official", labelKey: "official" },
] as const;

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    nameKey: "free",
    priceMonthly: 0,
    priceAnnual: 0,
    descKey: "freeDesc",
    featuresKey: "freeFeatures",
    ctaKey: "startFree",
  },
  {
    id: "pro",
    nameKey: "pro",
    priceMonthly: 29,
    priceAnnual: 24,
    descKey: "proDesc",
    featuresKey: "proFeatures",
    highlighted: true,
    ctaKey: "startPro",
  },
  {
    id: "enterprise",
    nameKey: "enterprise",
    priceMonthly: -1,
    priceAnnual: -1,
    descKey: "enterpriseDesc",
    featuresKey: "enterpriseFeatures",
    ctaKey: "contactSales",
  },
];

export const ENTERPRISE_SEGMENTS = [
  { id: "organizations", titleKey: "organizations", descKey: "organizationsDesc", icon: Building2 },
  { id: "universities", titleKey: "universities", descKey: "universitiesDesc", icon: Users },
  { id: "training", titleKey: "trainingCenters", descKey: "trainingCentersDesc", icon: ClipboardList },
  { id: "government", titleKey: "government", descKey: "governmentDesc", icon: Map },
] as const;

export const TRUSTED_ORGS = [
  "Global Finance Institute",
  "TechForward Academy",
  "Northbridge University",
  "Meridian Consulting",
  "Pacific Training Group",
  "Summit Professional Services",
];

export const STATS = [
  { value: "50K+", labelKey: "learners" },
  { value: "94%", labelKey: "passRate" },
  { value: "120+", labelKey: "certifications" },
  { value: "4.9/5", labelKey: "rating" },
] as const;

export const TESTIMONIALS = [
  {
    id: "1",
    quoteKey: "testimonial1Quote",
    authorKey: "testimonial1Author",
    roleKey: "testimonial1Role",
    rating: 5,
  },
  {
    id: "2",
    quoteKey: "testimonial2Quote",
    authorKey: "testimonial2Author",
    roleKey: "testimonial2Role",
    rating: 5,
  },
  {
    id: "3",
    quoteKey: "testimonial3Quote",
    authorKey: "testimonial3Author",
    roleKey: "testimonial3Role",
    rating: 5,
  },
] as const;

export const DEMO_MESSAGES = [
  { role: "user" as const, textKey: "demoUser1" },
  { role: "assistant" as const, textKey: "demoAssistant1" },
  { role: "user" as const, textKey: "demoUser2" },
  { role: "assistant" as const, textKey: "demoAssistant2" },
];

export const MARKETPLACE_ITEMS = [
  { id: "1", titleKey: "item1Title", authorKey: "item1Author", price: 19, rating: 4.9, sales: 1240, category: "trending" },
  { id: "2", titleKey: "item2Title", authorKey: "item2Author", price: 29, rating: 4.8, sales: 890, category: "popular" },
  { id: "3", titleKey: "item3Title", authorKey: "item3Author", price: 0, rating: 4.7, sales: 2100, category: "bestSellers" },
  { id: "4", titleKey: "item4Title", authorKey: "item4Author", price: 15, rating: 4.9, sales: 560, category: "aiGenerated" },
  { id: "5", titleKey: "item5Title", authorKey: "item5Author", price: 49, rating: 5.0, sales: 320, category: "official" },
  { id: "6", titleKey: "item6Title", authorKey: "item6Author", price: 24, rating: 4.8, sales: 780, category: "trending" },
];
