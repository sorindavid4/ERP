import { ArrowLeftOutlined } from "@ant-design/icons";
import {
  Button,
  Card,
  Form,
  Space,
  Typography,
  message,
} from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import { applyBackendValidationErrors } from "../../../utils/validationUtils";
import SupplierForm from "../components/SupplierForm";
import { useCreateSupplierMutation } from "../suppliersApi";
import type { CreateSupplierRequest } from "../types/supplier.types";

const { Title } = Typography;

function AddSupplierPage() {
  const { t } = useTranslation("suppliers");
  const navigate = useNavigate();

  const [form] =
    Form.useForm<CreateSupplierRequest>();

  const [createSupplier, { isLoading }] =
    useCreateSupplierMutation();

  const handleBack = () => {
    navigate(ROUTE_PATHS.suppliers);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      await createSupplier(values).unwrap();

      message.success(
        t("messages.created"),
      );

      navigate(ROUTE_PATHS.suppliers);
    } catch (error) {
      if (applyBackendValidationErrors(form, error)) {
        return;
      }

      message.error(t("messages.saveFailed"));
    }
  };

  return (
    <div>
      <Space style={{ marginBottom: 24 }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={handleBack}
        >
          {t("common:actions.back")}
        </Button>
      </Space>

      <Title level={2}>{t("page.addSupplier")}
      </Title>

      <Card>
        <SupplierForm form={form} />

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: 24,
          }}
        >
          <Space>
            <Button onClick={handleBack}>
              {t("common:actions.cancel")}
            </Button>

            <Button
              type="primary"
              loading={isLoading}
              onClick={handleSubmit}
            >
              {t("common:actions.create")}
            </Button>
          </Space>
        </div>
      </Card>
    </div>
  );
}

export default AddSupplierPage;
