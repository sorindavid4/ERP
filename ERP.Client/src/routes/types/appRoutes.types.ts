import type { ReactNode } from "react";

export interface AppRoute {
  path: string;
  labelKey: string;
  element: ReactNode;
  icon?: ReactNode;
  showInSidebar: boolean;
  isPublic?: boolean;
  superAdminOnly?: boolean;
}
