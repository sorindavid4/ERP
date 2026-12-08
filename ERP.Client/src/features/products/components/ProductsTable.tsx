import AppTable from "../../../components/common/AppTable";
import type { ProductsTableProps } from "../types/ProductsTable.types";

import {
  CheckCircleOutlined,
  EditOutlined,
  StopOutlined,
} from "@ant-design/icons";
import type { TableColumnsType } from "antd";
import { Button, Popconfirm, Space, Tag, Tooltip } from "antd";
import { useTranslation } from "react-i18next";
import { UnitOfMeasure } from "../../../constants/unitOfMeasure";
import { formatCurrency } from "../../../utils/numberUtils";
import type { Product } from "../types/products.types";

export default function ProductsTable({
  products,
  loading,
  onEdit,
  onDeactivate,
  onActivate
}: ProductsTableProps) {
  const { t } = useTranslation("products");

  const unitLabels: Record<UnitOfMeasure, string> = {
    [UnitOfMeasure.Piece]: t("units.piece"),
    [UnitOfMeasure.Kilogram]: t("units.kilogram"),
  };

  const columns: TableColumnsType<Product> = [
    {
      title: t("table.code"),
      dataIndex: "code",
      key: "code",
      width: 160,
      sorter: (a, b) => a.code.localeCompare(b.code),
    },
    {
      title: t("table.name"),
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: t("table.price"),
      dataIndex: "price",
      key: "price",
      width: 140,
      align: "right",
      sorter: (a, b) => a.price - b.price,
      render: (price: number) => formatCurrency(price),
    },
    {
      title: t("table.description"),
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      render: (description: string | null | undefined) =>
        description || "—",
    },
    {
      title: t("table.unitOfMeasure"),
      dataIndex: "unitOfMeasure",
      key: "unitOfMeasure",
      width: 180,
      render: (unit: UnitOfMeasure) =>
        unitLabels[unit] ?? t("table.unknownUnit"),
      filters: Object.entries(unitLabels).map(([value, label]) => ({
        text: label,
        value: Number(value),
      })),
      onFilter: (value, record) =>
        record.unitOfMeasure === Number(value),
    },
    {
      title: t("table.status"),
      dataIndex: "isActive",
      key: "isActive",
      width: 110,
      render: (isActive: boolean) =>
        isActive ? (
          <Tag color="success">{t("table.active")}
          </Tag>
        ) : (
          <Tag>{t("table.inactive")}
          </Tag>
        ),
      filters: [
        { text: t("table.active"), value: true },
        { text: t("table.inactive"), value: false },
      ],
      onFilter: (value, record) => record.isActive === value,
    },
    {
      title: t("table.actions"),
      key: "actions",
      width: 120,
      align: "center",
      render: (_, product) => (
        <Space>
          <Tooltip title={t("table.edit")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => onEdit(product)}
              aria-label={t("table.editLabel", { name: product.name })}
            />
          </Tooltip>

          {product.isActive ? (
            <Popconfirm
              title={t("deactivation.title")}
              description={t("deactivation.description", {
                name: product.name,
              })}
              okText={t("deactivation.confirm")}
              cancelText={t("deactivation.cancel")}
              okButtonProps={{ danger: true }}
              onConfirm={() => onDeactivate(product)}
            >
              <Tooltip title={t("table.deactivate")}>
                <Button
                  type="text"
                  danger
                  icon={<StopOutlined />}
                  aria-label={t("table.deactivateLabel", { name: product.name })}
                />
              </Tooltip>
            </Popconfirm>
          ) :
            (
              <Popconfirm
                title={t("activation.title")}
                description={t("activation.description", {
                  name: product.name,
                })}
                okText={t("activation.confirm")}
                cancelText={t("activation.cancel")}
                okButtonProps={{ danger: true }}
                onConfirm={() => onActivate(product)}
              >
                <Tooltip title={t("table.activate")}>
                  <Button
                    type="text"
                    icon={<CheckCircleOutlined />}
                    aria-label={t("table.activateLabel", { name: product.name })}
                  />
                </Tooltip>
              </Popconfirm>
            )}
        </Space>
      ),
    },
  ];

  return (
    <AppTable<Product>
      rowKey="id"
      columns={columns}
      dataSource={products}
      loading={loading}
      scroll={{ x: 990 }}
      pagination={{
        showTotal: (total) => t("table.total", { total }),
      }}
      locale={{
        emptyText: t("table.empty"),
      }}
    />
  );
}
