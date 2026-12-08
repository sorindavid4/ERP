import {
  PlusOutlined
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Spin,
  message
} from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import SuppliersTable from "../components/SuppliersTable";
import { useDeleteSupplierMutation, useGetSuppliersQuery } from "../suppliersApi";

function SuppliersPage() {
  const { t } = useTranslation("suppliers");
  const navigate = useNavigate();

  const {
    data: suppliers = [],
    isLoading,
    isError,
  } = useGetSuppliersQuery();

  const [deleteSupplier, { isLoading: isDeleting }] =
    useDeleteSupplierMutation();

  const handleDelete = async (id: string) => {
    try {
      await deleteSupplier(id).unwrap();

      message.success(t("messages.deleted"));
    } catch (error) {
      console.error(error);
      message.error(t("messages.deleteFailed"));
    }
  };

  if (isLoading) {
    return <Spin size="large" />;
  }

  if (isError) {
    return (
      <Alert
        message={t("common:errors.title")}
        description={t("messages.loadListFailed")}
        type="error"
        showIcon
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={t("page.title")}
        subtitle={t("page.subtitle")}
        actions={<Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate(ROUTE_PATHS.addSupplier)}
        >
          {t("page.addSupplier")}
        </Button>}
      />

      <SuppliersTable suppliers={suppliers} isDeleting={isDeleting} onDelete={handleDelete} />
    </div>
  );
}

export default SuppliersPage;
