// Shared site-chrome constants (nav, external links) used by the Header and
// Footer. Kept separate so the chrome doesn't reach into feature folders.

export const APPLY_URL = "/cinderblock/apply";
export const LOGIN_URL = "/login";
export const SLACK_INVITE =
  "https://join.slack.com/t/kycombinator/shared_invite/zt-2viueybdu-QNv80gAKk~sJZ9paWebGVQ";

export const HEADER_NAV: { label: string; href: string }[] = [
  { label: "Vision", href: "/vision" },
  { label: "Cinderblock", href: "/cinderblock" },
  { label: "Velocity", href: "/velocity" },
  { label: "Events", href: "/events" },
  { label: "The Louies", href: "/events/louies" },
  { label: "Community", href: "/slack" },
  { label: "FAQs", href: "/faqs" },
];

export type FooterLink = { label: string; href: string; external?: boolean };

export const FOOTER_NAV: FooterLink[] = [
  { label: "Vision", href: "/vision" },
  { label: "Velocity", href: "/velocity" },
  { label: "Events", href: "/events" },
  { label: "Report", href: "/report" },
  { label: "Lougistics", href: "/lougistics" },
  { label: "HackKentucky", href: "https://www.hackkentucky.com", external: true },
  { label: "Blog", href: "https://kycombinator.beehiiv.com/", external: true },
  { label: "Startup tools", href: "/startuptools" },
  { label: "Assets", href: "/assets" },
];

export const FOOTER_LEGAL: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Waiver", href: "/waiver" },
];
