import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getUnreadNotificationCount } from "@/lib/queries";
import { Navbar } from "./Navbar";

interface SiteHeaderProps {
  variant?: "site" | "auth";
  searchControls?: ReactNode;
}

export async function SiteHeader({ variant = "site", searchControls }: SiteHeaderProps) {
  if (variant === "auth") {
    return <Navbar user={null} unreadCount={0} variant="auth" />;
  }

  const user = await getCurrentUser();
  const unreadCount = user ? await getUnreadNotificationCount(user.id) : 0;

  return (
    <Navbar
      user={
        user
          ? {
              id: user.id,
              fullName: user.fullName,
              email: user.email,
              role: user.role,
            }
          : null
      }
      unreadCount={unreadCount}
      variant="site"
      searchControls={searchControls}
    />
  );
}
