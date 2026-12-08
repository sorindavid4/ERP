import { useTranslation } from "react-i18next";
import PageHeader from "../components/common/PageHeader";
import DashboardModules from "../components/dashboard/DashboardModules";

function DashboardPage() {
  const { t } = useTranslation();
  return (
    <div>
      <PageHeader title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} />
      <DashboardModules />
    </div>
  );
}

export default DashboardPage;
