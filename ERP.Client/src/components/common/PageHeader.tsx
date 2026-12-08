import { Typography } from "antd";
import type { PageHeaderProps } from "./types/PageHeader.types";

export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div>
        <Typography.Title level={2}>{title}</Typography.Title>
        {subtitle && <Typography.Text type="secondary">{subtitle}</Typography.Text>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}
