import { useTranslation } from "react-i18next";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useAcceptAdminInvitationMutation } from "../adminsApi";
import { getApiErrorMessage } from "../../../utils/errorUtils";

export default function AcceptInvitationPage() {
  const { t } = useTranslation("common");
  const [params] = useSearchParams();
  const email = params.get("email") ?? "";
  const token = params.get("token") ?? "";
  const [accept, { isLoading }] = useAcceptAdminInvitationMutation();
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  return <Card style={{ maxWidth: 480, margin: "64px auto" }}>
    <Typography.Title level={2}>{t("adminInvitations.activateTitle")}</Typography.Title>
    {success ? <><Alert type="success" title={success} /><Link to="/login">{t("adminInvitations.login")}</Link></> : !email || !token ?
      <Alert type="error" title={t("adminInvitations.incompleteLink")} /> : <>
        <Typography.Paragraph>{email}</Typography.Paragraph>
        <Typography.Paragraph>{t("adminInvitations.passwordRequirements")}</Typography.Paragraph>
        {error && <Alert type="error" title={error} showIcon />}
        <Form layout="vertical" onFinish={async (values: { password: string }) => {
          setError("");
          try { setSuccess((await accept({ email, token, password: values.password }).unwrap()).message); }
          catch (failure) { setError(getApiErrorMessage(failure, t("adminInvitations.activationError"))); }
        }}>
          <Form.Item name="password" label={t("adminInvitations.password")} rules={[{ required: true, min: 12, max: 128, message: t("adminInvitations.passwordLength") }]}>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="confirm" label={t("adminInvitations.confirmPassword")} dependencies={["password"]} rules={[
            { required: true, message: t("adminInvitations.confirmationRequired") },
            ({ getFieldValue }) => ({ validator(_, value) { return value === getFieldValue("password") ? Promise.resolve() : Promise.reject(new Error(t("adminInvitations.passwordMismatch"))); } }),
          ]}><Input.Password autoComplete="new-password" /></Form.Item>
          <Button type="primary" htmlType="submit" loading={isLoading}>{t("adminInvitations.activate")}</Button>
        </Form>
      </>}
  </Card>;
}
