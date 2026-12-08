import { useState } from "react";
import { DeleteOutlined, EditOutlined, EyeOutlined, ScissorOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import { Alert, Button, Card, Col, Descriptions, Drawer, Empty, Form, Input, InputNumber, Modal, Popconfirm, Row, Select, Space, Spin, Table, Tag, Typography, message } from "antd";
import type { TableColumnsType } from "antd";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import AppTable from "../../../components/common/AppTable";
import { formatDate, formatDateTime } from "../../../utils/dateUtils";
import { formatCurrency, formatNumber } from "../../../utils/numberUtils";
import { getApiErrorMessage } from "../../../utils/errorUtils";
import { applyBackendValidationErrors } from "../../../utils/validationUtils";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import { useDeleteCarcassMutation, useGetCarcassesQuery, useGetCarcassByIdQuery, useUpdateCarcassMutation } from "../carcassesApi";
import type { Carcass, CarcassFilters, UpdateCarcassRequest } from "../types/carcass.types";

const editableFields = ["price", "weight", "headWeight", "legsWeight", "jowlWeight", "organsWeight"] as const;

export default function CarcassesPage() {
  const { t } = useTranslation("carcasses");
  const navigate = useNavigate();
  const [filters, setFilters] = useState<CarcassFilters>({ page: 1, pageSize: 10, carcassStatus: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Carcass | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [form] = Form.useForm<UpdateCarcassRequest>();
  const list = useGetCarcassesQuery(filters, { refetchOnMountOrArgChange: true });
  const details = useGetCarcassByIdQuery(selectedId ?? "", { skip: !selectedId, refetchOnMountOrArgChange: true });
  const [updateCarcass, { isLoading: isSaving }] = useUpdateCarcassMutation();
  const [deleteCarcass] = useDeleteCarcassMutation();
  const statusOptions = [1, 2, 3, 4, 5].map(value => ({ value, label: t(`status.${value}`) }));
  const canChange = (item: Carcass) => item.status === 1 && item.consumedWeight === 0;
  const showEdit = (item: Carcass) => {
    setSaveError(null);
    setEditing(item);
    form.resetFields();
    form.setFieldsValue(Object.fromEntries(editableFields.map(key => [key, item[key]])));
  };
  const save = async (body: UpdateCarcassRequest) => {
    if (!editing || isSaving) return;
    setSaveError(null);
    try {
      await updateCarcass({ id: editing.id, body }).unwrap();
      message.success(t("messages.updated"));
      setEditing(null);
    } catch (error) {
      applyBackendValidationErrors(form, error);
      setSaveError(getApiErrorMessage(error, t("messages.failed")));
    }
  };
  const remove = async (item: Carcass) => {
    if (deletingId) return;
    setDeletingId(item.id);
    try {
      await deleteCarcass(item.id).unwrap();
      message.success(t("messages.deleted"));
      if (selectedId === item.id) setSelectedId(null);
      if (list.data?.items.length === 1 && filters.page > 1) setFilters(previous => ({ ...previous, page: previous.page - 1 }));
    } catch (error) {
      message.error(getApiErrorMessage(error, t("messages.failed")));
    } finally {
      setDeletingId(null);
    }
  };
  const actions = (item: Carcass, iconsOnly = false) => <Space size="small" wrap={!iconsOnly}>
    {iconsOnly && <Button type="text" icon={<EyeOutlined />} title={t("actions.details")} aria-label={t("actions.details")} onClick={() => setSelectedId(item.id)} />}
    <Button type={iconsOnly ? "text" : "default"} icon={<ScissorOutlined />} title={t("actions.cut")} aria-label={t("actions.cut")} disabled={![1, 2].includes(item.status) || item.availableWeight <= 0 || deletingId !== null} onClick={() => navigate(ROUTE_PATHS.cutCarcass(item.id))}>{iconsOnly ? null : t("actions.cut")}</Button>
    <Button type={iconsOnly ? "text" : "default"} icon={iconsOnly ? <EditOutlined /> : undefined} title={t("common:actions.edit")} aria-label={t("common:actions.edit")} disabled={!canChange(item) || deletingId !== null} onClick={() => showEdit(item)}>{iconsOnly ? null : t("common:actions.edit")}</Button>
    <Popconfirm title={t("delete.title")} description={t("delete.description", { lot: item.lotNumber })} okText={t("common:actions.delete")} cancelText={t("common:actions.cancel")} okButtonProps={{ danger: true }} onConfirm={() => remove(item)} disabled={!canChange(item) || deletingId !== null}>
      <Button type={iconsOnly ? "text" : "default"} icon={iconsOnly ? <DeleteOutlined /> : undefined} title={t("common:actions.delete")} aria-label={t("common:actions.delete")} danger loading={deletingId === item.id} disabled={!canChange(item) || deletingId !== null}>{iconsOnly ? null : t("common:actions.delete")}</Button>
    </Popconfirm>
  </Space>;
  const columns: TableColumnsType<Carcass> = [
    { title: t("fields.lotNumber"), dataIndex: "lotNumber" },
    { title: t("fields.slaughterLotNumber"), dataIndex: "slaughterLotNumber", render: (value: string, item) => <Link to={ROUTE_PATHS.slaughterReport(item.slaughterId)}>{value}</Link> },
    { title: t("fields.slaughterDate"), dataIndex: "slaughterDate", render: (value: string) => formatDate(value) },
    { title: t("fields.status"), dataIndex: "status", render: (value: number) => <Tag color={value === 1 ? "green" : value === 2 ? "orange" : undefined}>{t(`status.${value}`)}</Tag> },
    { title: t("fields.weight"), dataIndex: "weight", align: "right", render: (value: number) => formatNumber(value) },
    { title: t("fields.consumedWeight"), dataIndex: "consumedWeight", align: "right", render: (value: number) => formatNumber(value) },
    { title: t("fields.availableWeight"), dataIndex: "availableWeight", align: "right", render: (value: number) => formatNumber(value) },
    { title: t("fields.price"), dataIndex: "price", align: "right", render: (value: number) => formatCurrency(value) },
    { title: t("actions.title"), key: "actions", width: 180, align: "center", render: (_, item) => actions(item, true) },
  ];
  const item = details.currentData;
  return <Space orientation="vertical" size="large" style={{ width: "100%" }}>
    <PageHeader title={t("page.title")} subtitle={t("page.subtitle")} />
    <Card>
      <Form layout="inline" onFinish={(values: { lot?: string }) => setFilters(previous => ({ ...previous, page: 1, slaughterLotNumber: values.lot?.trim() || undefined }))}>
        <Form.Item label={t("fields.status")}>
          <Select style={{ width: 200 }} value={filters.carcassStatus ?? "all"} options={[{ value: "all", label: t("filters.all") }, ...statusOptions]} onChange={value => setFilters(previous => ({ ...previous, page: 1, carcassStatus: value === "all" ? undefined : Number(value) }))} />
        </Form.Item>
        <Form.Item label={t("fields.slaughterLotNumber")} name="lot"><Input allowClear /></Form.Item>
        <Form.Item><Button htmlType="submit">{t("actions.search")}</Button></Form.Item>
      </Form>
    </Card>
    {list.isError && <Alert type="error" showIcon title={getApiErrorMessage(list.error, t("messages.loadFailed"))} action={<Button onClick={() => void list.refetch()}>{t("actions.retry")}</Button>} />}
    <Typography.Text type="secondary">{t("page.editHint")}</Typography.Text>
    <AppTable<Carcass> rowKey="id" columns={columns} dataSource={list.currentData?.items ?? []} loading={list.isFetching} scroll={{ x: 1400 }} locale={{ emptyText: t("page.empty") }} pagination={{ current: filters.page, pageSize: filters.pageSize, total: list.currentData?.totalCount ?? 0, onChange: (page, pageSize) => setFilters(previous => ({ ...previous, page: pageSize !== previous.pageSize ? 1 : page, pageSize })) }} />
    <Drawer title={t("details.title")} open={selectedId !== null} onClose={() => setSelectedId(null)} width={850} destroyOnHidden>
      {details.isFetching ? <Spin /> : details.isError ? <Alert type="error" showIcon title={getApiErrorMessage(details.error, t("messages.loadFailed"))} action={<Button onClick={() => void details.refetch()}>{t("actions.retry")}</Button>} /> : !item ? <Empty description={t("page.empty")} /> : <Space orientation="vertical" size="large" style={{ width: "100%" }}>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label={t("fields.lotNumber")}>{item.lotNumber}</Descriptions.Item>
          <Descriptions.Item label={t("fields.slaughterLotNumber")}><Link to={ROUTE_PATHS.slaughterReport(item.slaughterId)}>{item.slaughterLotNumber}</Link></Descriptions.Item>
          <Descriptions.Item label={t("fields.slaughterDate")}>{formatDate(item.slaughterDate)}</Descriptions.Item>
          <Descriptions.Item label={t("fields.createdAt")}>{formatDateTime(item.createdAt)}</Descriptions.Item>
          <Descriptions.Item label={t("fields.status")}>{t(`status.${item.status}`)}</Descriptions.Item>
          {editableFields.map(key => <Descriptions.Item key={key} label={t(`fields.${key}`)}>{key === "price" ? formatCurrency(item[key]) : formatNumber(item[key])}</Descriptions.Item>)}
          <Descriptions.Item label={t("fields.consumedWeight")}>{formatNumber(item.consumedWeight)}</Descriptions.Item>
          <Descriptions.Item label={t("fields.availableWeight")}>{formatNumber(item.availableWeight)}</Descriptions.Item>
        </Descriptions>
        {actions(item)}
        <Link to={ROUTE_PATHS.slaughterReport(item.slaughterId)}>{t("actions.slaughterReport")}</Link>
        <Card title={t("details.origins")}>
          <Typography.Paragraph type="secondary">{t("details.originsHint")}</Typography.Paragraph>
          {item.slaughterOrigins.length ? item.slaughterOrigins.map(origin => <Typography.Paragraph key={origin.shipmentId}>{origin.shipmentLotNumber}{" · "}<Link to={ROUTE_PATHS.supplierDetails(origin.supplierId)}>{t("actions.supplier")}</Link></Typography.Paragraph>) : <Empty description={t("details.noOrigins")} />}
        </Card>
        <Card title={t("details.consumptions")}>
          <Table rowKey="cuttingId" dataSource={item.consumptions} pagination={false} scroll={{ x: 400 }} locale={{ emptyText: t("details.noConsumptions") }} columns={[
            { title: t("fields.cuttingLotNumber"), dataIndex: "cuttingLotNumber" },
            { title: t("fields.cuttingDate"), dataIndex: "cuttingDate", render: (value: string) => formatDate(value) },
            { title: t("fields.consumedWeight"), dataIndex: "weight", render: (value: number) => formatNumber(value) },
          ]} />
        </Card>
      </Space>}
    </Drawer>
    <Modal title={t("edit.title")} open={editing !== null} onCancel={() => { if (!isSaving) setEditing(null); }} onOk={() => form.submit()} confirmLoading={isSaving} okText={t("common:actions.save")} cancelText={t("common:actions.cancel")} cancelButtonProps={{ disabled: isSaving }} closable={!isSaving} maskClosable={!isSaving}>
      {saveError && <Alert type="error" showIcon title={saveError} style={{ marginBottom: 16 }} />}
      <Form form={form} layout="vertical" onFinish={save} disabled={isSaving}>
        <Row gutter={16}>
          {editableFields.map(key => <Col key={key} xs={24} sm={12}>
            <Form.Item name={key} label={t(`fields.${key}`)} rules={[
              { required: true, message: t("validation.required") },
              { validator: (_, value: number | null | undefined) => value == null || (Number.isFinite(value) && (key === "weight" ? value > 0 : value >= 0) && Math.abs(value * 100 - Math.round(value * 100)) < 1e-7) ? Promise.resolve() : Promise.reject(new Error(t(key === "weight" ? "validation.weight" : "validation.nonnegative"))) },
            ]}>
              <InputNumber min={key === "weight" ? 0.01 : 0} step={0.01} decimalSeparator="," style={{ width: "100%" }} />
            </Form.Item>
          </Col>)}
        </Row>
      </Form>
    </Modal>
  </Space>;
}
