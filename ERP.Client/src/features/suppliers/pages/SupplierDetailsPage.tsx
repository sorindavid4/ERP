import { ArrowLeftOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Form,
  Space,
  Spin,
  Typography,
  message,
} from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import SupplierForm from "../components/SupplierForm";
import { useGetSupplierQuery, useUpdateSupplierMutation } from "../suppliersApi";
import type { CreateSupplierRequest } from "../types/supplier.types";

const { Title } = Typography;

function SupplierDetailsPage() {
  const { t } = useTranslation("suppliers");
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [form] =
    Form.useForm<CreateSupplierRequest>();

  const {
    data: supplier,
    isLoading,
    isError,
  } = useGetSupplierQuery(id!, {
    skip: !id,
  });

  const [updateSupplier, { isLoading: isUpdating }] =
    useUpdateSupplierMutation();

  useEffect(() => {
    if (!supplier) {
      return;
    }

    form.setFieldsValue({
      name: supplier.name,
      taxIdentificationNumber:
        supplier.taxIdentificationNumber,
      registrationNumber:
        supplier.registrationNumber,
      address: supplier.address,
      phoneNumber: supplier.phoneNumber,
    });
  }, [supplier, form]);

  const handleBack = () => {
    navigate(ROUTE_PATHS.suppliers);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      if (!id) {
        return;
      }

      await updateSupplier({
        id,
        supplier: values,
      }).unwrap();

      message.success(
        t("messages.updated"),
      );

      navigate(ROUTE_PATHS.suppliers);
    } catch (error) {
      console.error(error);
    }
  };

  if (isLoading) {
    return <Spin size="large" />;
  }

  if (isError || !supplier) {
    return (
      <Alert
        message={t("common:errors.title")}
        description={t("messages.loadFailed")}
        type="error"
        showIcon
      />
    );
  }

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

      <Title level={2}>{t("page.detailsTitle")}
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
              loading={isUpdating}
              onClick={handleSubmit}
            >
              {t("common:actions.save")}
            </Button>
          </Space>
        </div>
      </Card>
    </div>
  );
}

export default SupplierDetailsPage;
