import { NavTab } from "@/types";

export type NavItem = {
  tab: NavTab;
  title: string;
  requiresAuth: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { tab: "home", title: "Home", requiresAuth: false },
  { tab: "sandbox", title: "Free Play", requiresAuth: false },
  { tab: "shallowpink", title: "Vs CPU", requiresAuth: false },
  { tab: "challenges", title: "Lobby", requiresAuth: true },
  { tab: "active", title: "My Games", requiresAuth: true },
  { tab: "completed", title: "History", requiresAuth: true },
  { tab: "invitations", title: "Invites", requiresAuth: true },
  { tab: "profile", title: "Profile", requiresAuth: true },
];

export function getNavTabTitle(tab: NavTab): string {
  return NAV_ITEMS.find((n) => n.tab === tab)?.title ?? "UNKNOWN";
}
