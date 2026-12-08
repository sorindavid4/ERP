import { Drawer, Menu } from "antd";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import type { SidebarProps } from "./types/Sidebar.types";

import { appRoutes } from "../../routes/appRoutes";
import LogoutButton from "./LogoutButton";
import { useGetCurrentUserQuery } from "../../features/auth/authApi";

function Sidebar({ open, onClose }: SidebarProps) {
  const { t } = useTranslation("common");
  const location = useLocation();
  const navigate = useNavigate();
  const { data: user } = useGetCurrentUserQuery();

  const menuItems = appRoutes
    .filter((route) => route.showInSidebar && (!route.superAdminOnly || user?.roles.includes("SuperAdmin")))
    .map((route) => ({
      key: route.path,
      icon: route.icon,
      label: t(route.labelKey),
    }));

  const selectedKey =
    [...menuItems]
      .map((item) => item.key)
      .filter(
        (path) =>
          location.pathname === path ||
          (path !== "/" && location.pathname.startsWith(`${path}/`)),
      )
      .sort((a, b) => b.length - a.length)[0];

  return (
    <Drawer
      title={t("app.name")}
      placement="left"
      open={open}
      onClose={onClose}
      width={260}
      footer={<LogoutButton />}
      styles={{
        body: { padding: 0 },
        footer: { padding: 16 },
      }}
    >
      <Menu
        mode="inline"
        selectedKeys={selectedKey ? [selectedKey] : []}
        items={menuItems}
        onClick={({ key }) => {
          navigate(key);
          onClose();
        }}
        style={{ borderInlineEnd: 0 }}
      />

    </Drawer>
  );
}

export default Sidebar;
