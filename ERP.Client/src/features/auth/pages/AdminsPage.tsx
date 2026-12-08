import { useTranslation } from "react-i18next";
import { Alert, Button, Card, Form, Input, Result, Table, Tag, Typography } from "antd";
import { useState } from "react";
import { useGetCurrentUserQuery } from "../authApi";
import { useGetAdminsQuery, useInviteAdminMutation } from "../adminsApi";
import { getApiErrorMessage } from "../../../utils/errorUtils";

export default function AdminsPage() {
  const { t } = useTranslation("common");
  const { data: user } = useGetCurrentUserQuery();
  const isSuperAdmin = user?.roles.includes("SuperAdmin") ?? false;
  const { data: admins, isLoading, isError } = useGetAdminsQuery(undefined, { skip: !isSuperAdmin });
  const [invite, { isLoading: sending }] = useInviteAdminMutation();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string }>();
  const [form] = Form.useForm();
  if (!isSuperAdmin) return <Result status="403" title={t("adminInvitations.superAdminOnly")} />;

  return <div>
    <Typography.Title level={2}>{t("adminInvitations.title")}</Typography.Title>
    <Card title={t("adminInvitations.inviteTitle")} style={{ marginBottom: 24 }}>
      <Typography.Paragraph>{t("adminInvitations.inviteDescription")}</Typography.Paragraph>
      {feedback && <Alert type={feedback.type} title={feedback.message} showIcon style={{ marginBottom: 16 }} />}
      <Form form={form} layout="vertical" onFinish={async (values: { email: string }) => {
        setFeedback(undefined);
        try {
          const response = await invite(values).unwrap();
          setFeedback({ type: "success", message: response.message });
          form.resetFields();
        } catch (error) {
          setFeedback({ type: "error", message: getApiErrorMessage(error, t("adminInvitations.inviteError")) });
        }
      }}>
        <Form.Item name="email" label={t("adminInvitations.email")} rules={[{ required: true, type: "email", max: 256, message: t("adminInvitations.emailInvalid") }]}>
          <Input type="email" autoComplete="email" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={sending}>{t("adminInvitations.sendInvitation")}</Button>
      </Form>
    </Card>
    {isError && <Alert type="error" title={t("adminInvitations.listError")} />}
    <Table dataSource={admins} loading={isLoading} rowKey="email" columns={[
      { title: t("adminInvitations.email"), dataIndex: "email" },
      { title: t("adminInvitations.role"), dataIndex: "role", render: (role: string) => <Tag color={role === "SuperAdmin" ? "gold" : "blue"}>{role === "SuperAdmin" ? t("adminInvitations.superAdmin") : t("adminInvitations.admin")}</Tag> },
    ]} />
  </div>;
}
