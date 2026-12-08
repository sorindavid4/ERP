import {
  DeleteOutlined,
  EditOutlined,
  TruckOutlined
} from "@ant-design/icons";
import {
  Button,
  Popconfirm,
  Space
} from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import AppTable from "../../../components/common/AppTable";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import type { Supplier } from "../types/supplier.types";

import type { SuppliersTableProps } from "../types/SuppliersTable.types";

export default function SuppliersTable({ suppliers, isDeleting, onDelete: handleDelete }: SuppliersTableProps) {
  const { t } = useTranslation("suppliers");
  const navigate = useNavigate();
  return (<AppTable<Supplier>
    rowKey="id"
    dataSource={suppliers}
    columns={[
      {
        title: t("fields.name"),
        dataIndex: "name",
        key: "name",
      },
      {
        title: t("fields.taxIdentificationNumber"),
        dataIndex: "taxIdentificationNumber",
        key: "taxIdentificationNumber",
        render: (value: string | undefined) => value || "-",
      },
      {
        title: t("fields.registrationNumber"),
        dataIndex: "registrationNumber",
        key: "registrationNumber",
        render: (value: string | undefined) => value || "-",
      },
      {
        title: t("fields.phoneNumber"),
        dataIndex: "phoneNumber",
        key: "phoneNumber",
        render: (value: string | undefined) => value || "-",
      },
      {
        title: t("fields.address"),
        dataIndex: "address",
        key: "address",
        render: (value: string | undefined) => value || "-",
      },
      {
        title: t("table.actions"),
        key: "actions",
        render: (_: unknown, supplier: Supplier) => (
          <Space>
            <Button
              type="link"
              icon={<TruckOutlined />}
              onClick={() =>
                navigate(
                  ROUTE_PATHS.receiveSupplierShipment(supplier.id),
                )
              }
            >
              {t("table.receiveShipment")}
            </Button>

            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() =>
                navigate(ROUTE_PATHS.supplierDetails(supplier.id))
              }
            >
              {t("common:actions.edit")}
            </Button>

            <Popconfirm
              title={t("deletion.title")}
              description={t("deletion.confirmation")}
              okText={t("common:actions.delete")}
              cancelText={t("common:actions.cancel")}
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(supplier.id)}
            >
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                loading={isDeleting}
              >
                {t("common:actions.delete")}
              </Button>
            </Popconfirm>
          </Space>
        ),
      },
    ]}
  />
  );
}
