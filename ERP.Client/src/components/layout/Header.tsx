import { MenuOutlined } from "@ant-design/icons";
import { Button, Layout, Tag } from "antd";
import { useGetCurrentUserQuery } from "../../features/auth/authApi";
import { useTranslation } from "react-i18next";
import type { HeaderProps } from "./types/Header.types";

const { Header: AntHeader } = Layout;

function Header({ onMenuClick }: HeaderProps) {
  const { t } = useTranslation("common");
  const { data: user } = useGetCurrentUserQuery();
  return (
    <AntHeader
      className="app-header"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 24px",
        background: "#ffffff",
        borderBottom: "1px solid #f0f0f0",
      }}
    >
      <Button
        type="text"
        icon={<MenuOutlined />}
        onClick={onMenuClick}
        aria-label={t("navigation.openMenu")}
      />

      <h2 style={{ margin: 0 }}>{t("app.name")}
      </h2>
      {user && <Tag color={user.roles.includes("SuperAdmin") ? "gold" : "blue"}>{user.roles.includes("SuperAdmin") ? t("adminInvitations.superAdmin") : t("adminInvitations.admin")}</Tag>}
    </AntHeader>
  );
}

export default Header;
