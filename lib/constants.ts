// ============================================
// Credora - Application Constants
// ============================================

export const APP_NAME = "Credora";
export const APP_TAGLINE = "Emite y verifica certificados con wallet y Solana.";
export const APP_DESCRIPTION =
  "Plataforma para emitir, verificar y mostrar certificados verificables vinculados a una wallet en Solana.";

/**
 * Design system color tokens (matching Tailwind config)
 */
export const COLORS = {
  background: "#080A12",
  card: "#111827",
  cardHover: "#1F2937",
  primary: "#7C3AED",
  primaryHover: "#6D28D9",
  secondary: "#06B6D4",
  secondaryHover: "#0891B2",
  accent: "#FACC15",
  accentHover: "#EAB308",
  text: "#F8FAFC",
  textMuted: "#94A3B8",
  border: "#1E293B",
  success: "#22C55E",
  error: "#EF4444",
  warning: "#F59E0B",
} as const;

/**
 * Navigation links
 */
export const NAV_LINKS = [
  { label: "Emitir", href: "/issue" },
  { label: "Verificar", href: "/verify" },
  { label: "Passport", href: "/passport" },
  { label: "Emisor", href: "/issuer" },
] as const;

/**
 * Credential type options for forms
 */
export const CREDENTIAL_TYPES = [
  { value: "course", label: "Curso" },
  { value: "hackathon", label: "Hackathon" },
  { value: "certification", label: "Certificacion" },
  { value: "internship", label: "Pasantia" },
  { value: "project", label: "Proyecto" },
  { value: "workshop", label: "Taller" },
  { value: "award", label: "Reconocimiento" },
  { value: "other", label: "Otro" },
] as const;

/**
 * Issuer type options for forms
 */
export const ISSUER_TYPES = [
  { value: "university", label: "Universidad" },
  { value: "bootcamp", label: "Academia o bootcamp" },
  { value: "hackathon", label: "Organizador de hackathon" },
  { value: "company", label: "Empresa" },
  { value: "community", label: "Comunidad" },
  { value: "online_course", label: "Academia online" },
  { value: "other", label: "Institucion u otro" },
] as const;

/**
 * Credential type display labels with emoji
 */
export const CREDENTIAL_TYPE_LABELS: Record<string, string> = {
  course: "Curso",
  hackathon: "Hackathon",
  certification: "Certificacion",
  internship: "Pasantia",
  project: "Proyecto",
  workshop: "Taller",
  award: "Reconocimiento",
  other: "Otro",
};

/**
 * Issuer type display labels
 */
export const ISSUER_TYPE_LABELS: Record<string, string> = {
  university: "Universidad",
  bootcamp: "Academia o bootcamp",
  hackathon: "Organizador de hackathon",
  company: "Empresa",
  community: "Comunidad",
  online_course: "Academia online",
  other: "Institucion u otro",
};

/**
 * Social/Share links
 */
export const SOCIAL_LINKS = {
  github: "https://github.com/your-org/credora",
  twitter: "https://twitter.com/credora",
} as const;
