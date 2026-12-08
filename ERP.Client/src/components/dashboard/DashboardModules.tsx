import { ArrowRightOutlined } from "@ant-design/icons";
import { Card, Col, Row, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { appRoutes } from "../../routes/appRoutes";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useGetCurrentUserQuery } from "../../features/auth/authApi";

export default function DashboardModules() {
  const { t } = useTranslation();
  const { data: user } = useGetCurrentUserQuery();
  const modules = appRoutes.filter(route =>
    route.showInSidebar &&
    route.path !== ROUTE_PATHS.dashboard &&
    (!route.superAdminOnly || user?.roles.includes("SuperAdmin")),
  );

  return (
    <Row gutter={[20, 20]}>
      {modules.map(route => (
        <Col xs={24} sm={12} xl={8} key={route.path}>
          <Link to={route.path} className="dashboard-module-link">
            <Card hoverable className="dashboard-module">
              <span className="dashboard-module-icon" aria-hidden="true">{route.icon}</span>
              <Typography.Title level={4}>{t(route.labelKey)}
              </Typography.Title>
              <div className="dashboard-module-action">
                <Typography.Text type="secondary">{t("dashboard.openModule")}
                </Typography.Text>
                <ArrowRightOutlined aria-hidden="true" />
              </div>
            </Card>
          </Link>
        </Col>
      ))}
    </Row>
  );
}
