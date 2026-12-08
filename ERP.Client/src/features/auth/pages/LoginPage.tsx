import { ROUTE_PATHS } from "../../../routes/routePaths";
import type { LoginFormValues } from "../types/LoginPage.types";

import { Alert, Button, Card, Form, Input } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useLoginMutation } from "../authApi";

export default function LoginPage() {
  const { t } = useTranslation("auth");
  const [login, { isLoading }] = useLoginMutation();

  const navigate = useNavigate();
  const location = useLocation();

  const [hasError, setHasError] = useState(false);

  const handleSubmit = async (values: LoginFormValues) => {
    setHasError(false);

    try {
      await login(values).unwrap();

      const from = location.state?.from;
      const redirectPath =
        typeof from?.pathname === "string" &&
          from.pathname.startsWith("/") &&
          !from.pathname.startsWith("//")
          ? from.pathname + (from.search ?? "") + (from.hash ?? "")
          : ROUTE_PATHS.shipments;

      navigate(redirectPath, { replace: true });
    } catch {
      setHasError(true);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <Card
        title={t("loginTitle")}
        style={{ width: "100%", maxWidth: 400 }}
      >
        <Form<LoginFormValues>
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="email"
            label={t("email")}
            rules={[
              { required: true, message: t("emailRequired") },
              { type: "email", message: t("emailInvalid") },
            ]}
          >
            <Input autoComplete="username" />
          </Form.Item>

          <Form.Item
            name="password"
            label={t("password")}
            rules={[
              {
                required: true,
                message: t("passwordRequired"),
              },
            ]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>

          {hasError && (
            <Alert
              type="error"
              message={t("loginError")}
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Button
            type="primary"
            htmlType="submit"
            loading={isLoading}
            block
          >
            {t("loginButton")}
          </Button>
        </Form>
      </Card>
    </div>
  );
}
