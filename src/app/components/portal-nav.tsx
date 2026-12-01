import type { ReactNode } from "react";

export type PortalNavItem = {
  name: string;
  shortName: string;
  href: string;
  description: string;
  icon: (className?: string) => ReactNode;
};

export const portalNavItems: PortalNavItem[] = [
  {
    name: "Family",
    shortName: "Home",
    href: "/dashboard",
    description: "Dashboard, memories & quick overview",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <path d="M3 9.2 10 3.5l7 5.7v6.8a1.5 1.5 0 0 1-1.5 1.5h-3.25v-4.75a1.25 1.25 0 0 0-1.25-1.25h-2a1.25 1.25 0 0 0-1.25 1.25v4.75H4.5A1.5 1.5 0 0 1 3 16V9.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: "House Tracker",
    shortName: "Tracker",
    href: "/money",
    description: "House rent, Bazar & Backup Fund",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <rect x="2.75" y="4.5" width="14.5" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.75 8.25h14.5M12.75 12h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Rent Calendar",
    shortName: "Calendar",
    href: "/rent-calendar",
    description: "Monthly landlord payment status",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <rect x="3" y="4" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6.5 2.5v3M13.5 2.5v3M3 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Notice Board",
    shortName: "Notices",
    href: "/chat",
    description: "Shared family notice board",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <rect x="4" y="3.5" width="12" height="13.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7.5 2.5h5M7 8h6M7 11.25h6M7 14.5h3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Members",
    shortName: "Members",
    href: "/members",
    description: "Profiles & custom avatars",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <circle cx="7.5" cy="7" r="2.75" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.75 16a4.75 4.75 0 0 1 9.5 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="14" cy="7.5" r="2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M13.8 11.7A3.8 3.8 0 0 1 17.25 15.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Request",
    shortName: "Request",
    href: "/request",
    description: "Submit & view feature requests",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <path d="M10 3v2M10 15v2M3 10h2M15 10h2M5.05 5.05l1.4 1.4M13.55 13.55l1.4 1.4M14.95 5.05l-1.4 1.4M6.45 13.55l-1.4 1.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="10" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    name: "Info",
    shortName: "Info",
    href: "/info",
    description: "All-in-one FamilyPort summary",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 9v4.5M10 6.5h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "Developer",
    shortName: "Dev",
    href: "/developer",
    description: "Built by Hasibul Haque Niloy",
    icon: (className = "h-4 w-4") => (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={className}>
        <path d="M7 6.5 3.25 10 7 13.5M13 6.5l3.75 3.5L13 13.5M11 4.5l-2 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export const sectionRoutes = portalNavItems.map((item) => item.href);

export function isNavActive(itemHref: string, pathname: string) {
  if (itemHref === "/dashboard") {
    return pathname === "/welcome" || pathname === "/dashboard";
  }
  return pathname === itemHref;
}
