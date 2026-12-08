import type { ReactNode } from "react";
import { Card, Typography } from "antd";
import "./operation.css";

export default function OperationSummary({ title, children }: { title: string; children: ReactNode }) {
  return <aside className="operation-summary"><Card title={title}>{children}</Card></aside>;
}

export function OperationMetric({ label, value, danger = false }: { label: string; value: ReactNode; danger?: boolean }) {
  return <div className="operation-metric"><Typography.Text type="secondary">{label}</Typography.Text><Typography.Title level={3} type={danger ? "danger" : undefined} style={{ margin: 0 }}>{value}</Typography.Title></div>;
}
