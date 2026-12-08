import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Alert, Button, Card, Col, DatePicker, Empty, Form, Input, InputNumber, Modal, Row, Select, Space, Typography, message } from "antd";
import { DeleteOutlined, PlusOutlined, SaveOutlined } from "@ant-design/icons";
import OperationSummary, { OperationMetric } from "../../../components/common/OperationSummary";
import PageHeader from "../../../components/common/PageHeader";
import { DATE_FORMATS } from "../../../constants/formatting";
import { UnitOfMeasure } from "../../../constants/unitOfMeasure";
import { formatDate } from "../../../utils/dateUtils";
import { formatNumber } from "../../../utils/numberUtils";
import { getApiErrorMessage } from "../../../utils/errorUtils";
import { applyBackendValidationErrors } from "../../../utils/validationUtils";
import { useGetProductsQuery } from "../../products/productsApi";
import { useCreateCuttingMutation, useGetAvailableCuttingCarcassesQuery } from "../cuttingsApi";
import type { CuttingFormValues } from "../types/cutting.types";
import { createCuttingFormValues, getCuttingTotals, hasCuttingOutput, synchronizeCuttingOutputs, toCreateCuttingRequest } from "../utils/cuttingFormUtils";

export default function CreateCuttingPage() {
  const { t } = useTranslation("cuttings");
  const [form] = Form.useForm<CuttingFormValues>();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedCarcassId = searchParams.get("carcassId");
  const requestedSlaughterId = searchParams.get("slaughterId");
  const prefilledCarcassId = useRef<string | null>(null);
  const prefillKey = requestedSlaughterId ? `slaughter:${requestedSlaughterId}` : requestedCarcassId;
  // Product IDs are populated before their row fields mount.
  const values = Form.useWatch([], { form, preserve: true }) as CuttingFormValues | undefined;
  const carcassQuery = useGetAvailableCuttingCarcassesQuery(undefined, { refetchOnMountOrArgChange: true });
  const productQuery = useGetProductsQuery();
  const [createCutting, { isLoading: isSaving }] = useCreateCuttingMutation();
  const [review, setReview] = useState<CuttingFormValues | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const saving = useRef(false);
  const carcasses = carcassQuery.data ?? [];
  const products = productQuery.data ?? [];
  const activeProducts = products.filter(product => product.isActive && [UnitOfMeasure.Kilogram, UnitOfMeasure.Piece].includes(product.unitOfMeasure));
  const totals = getCuttingTotals(values ?? { carcasses: [], outputs: [] }, products);
  const reviewTotals = review ? getCuttingTotals(review, products) : totals;
  const loading = carcassQuery.isFetching || productQuery.isFetching;
  const loadError = carcassQuery.isError || productQuery.isError;
  const blocked = loading || loadError || isSaving;
  const required = { required: true, message: t("validation.required") };
  const positive = {
    validator: (_rule: unknown, value: number | null | undefined) =>
      value == null || (Number.isFinite(value) && value > 0 && Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-7)
        ? Promise.resolve() : Promise.reject(new Error(t("validation.positive"))),
  };

  useEffect(() => {
    if (productQuery.data) {
      form.setFieldsValue({ outputs: synchronizeCuttingOutputs(productQuery.data, form.getFieldValue("outputs")) });
    }
  }, [productQuery.data, form]);

  useEffect(() => {
    if (!prefillKey || carcassQuery.isFetching || !carcassQuery.isSuccess || prefilledCarcassId.current === prefillKey) return;
    const selected = carcassQuery.data.filter(item => item.availableWeight > 0 && (requestedSlaughterId ? item.slaughterId === requestedSlaughterId : item.carcassId === requestedCarcassId));
    prefilledCarcassId.current = prefillKey;
    form.setFieldsValue({ carcasses: selected.map(item => ({ carcassId: item.carcassId, weight: item.availableWeight })) });
  }, [prefillKey, requestedSlaughterId, requestedCarcassId, carcassQuery.data, carcassQuery.isFetching, carcassQuery.isSuccess, form]);

  const save = async () => {
    if (!review || saving.current) return;
    saving.current = true;
    setSaveError(null);
    try {
      const result = await createCutting(toCreateCuttingRequest(review, products)).unwrap();
      message.success(t("messages.created", { id: result.id }));
      setReview(null);
      form.resetFields();
      form.setFieldsValue({ ...createCuttingFormValues(), outputs: synchronizeCuttingOutputs(products) });
      setSearchParams(previous => {
        const next = new URLSearchParams(previous);
        next.delete("carcassId");
        next.delete("slaughterId");
        return next;
      }, { replace: true });
    } catch (error) {
      setReview(null);
      const validationForm = {
        setFields: (fields: Parameters<typeof form.setFields>[0]) => {
          const submittedRows = review.outputs.map((item, index) => hasCuttingOutput(item) ? index : -1).filter(index => index >= 0);
          form.setFields(fields.map(field => {
            const name = field.name;
            if (Array.isArray(name) && name[0] === "outputs" && typeof name[1] === "number") {
              const mappedName = [...name] as typeof name;
              mappedName[1] = submittedRows[name[1]];
              return { ...field, name: mappedName };
            }
            return field;
          }));
        },
      };
      applyBackendValidationErrors({ ...form, ...validationForm }, error);
      setSaveError(getApiErrorMessage(error, t("messages.failed")));
      // A different cutting may have consumed stock while this form was open.
      void carcassQuery.refetch();
      void productQuery.refetch();
    } finally {
      saving.current = false;
    }
  };

  return (
    <div>
      <PageHeader title={t("page.title")} subtitle={t("page.subtitle")} />
      <Space orientation="vertical" size="large" style={{ width: "100%" }}>
        {loadError && <Alert type="error" showIcon title={t("messages.loadFailed")} action={<Button onClick={() => { void carcassQuery.refetch(); void productQuery.refetch(); }}>{t("actions.retry")}</Button>} />}
        {saveError && <Alert type="error" showIcon title={saveError} />}
        {requestedSlaughterId && carcassQuery.isSuccess && !carcassQuery.isFetching && !carcasses.some(item => item.slaughterId === requestedSlaughterId && item.availableWeight > 0) && <Alert type="warning" showIcon title={t("validation.slaughterUnavailable")} />}
        {requestedCarcassId && !requestedSlaughterId && carcassQuery.isSuccess && !carcassQuery.isFetching && !carcasses.some(item => item.carcassId === requestedCarcassId && item.availableWeight > 0) && <Alert type="warning" showIcon title={t("validation.unavailable")} />}
        <Form<CuttingFormValues> form={form} layout="vertical" initialValues={createCuttingFormValues()} disabled={isSaving || review !== null} onFinish={submitted => { setSaveError(null); setReview(submitted); }} scrollToFirstError className="operation-layout">
          <div className="operation-main">
          <Card style={{ marginBottom: 24 }}>
            <Form.Item name="cuttingDate" label={t("fields.date")} rules={[required]}><DatePicker format={DATE_FORMATS.date} /></Form.Item>
            <Form.Item name="notes" label={t("fields.notes")} rules={[{ max: 2000, message: t("validation.notes") }]}><Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }} maxLength={2000} showCount /></Form.Item>
          </Card>
          <Card title={t("carcasses.title")} loading={carcassQuery.isLoading} style={{ marginBottom: 24 }}>
            {!loading && !loadError && carcasses.length === 0 && <Empty description={t("carcasses.empty")} />}
            <Form.List name="carcasses" rules={[{ validator: (_, list) => list?.length ? Promise.resolve() : Promise.reject(new Error(t("validation.carcasses"))) }]}>
              {(fields, { add, remove }, { errors }) => <>
                {fields.map(field => {
                  const selected = carcasses.find(item => item.carcassId === values?.carcasses?.[field.name]?.carcassId);
                  return <Card key={field.key} size="small" style={{ marginBottom: 12 }} extra={<Button aria-label={t("actions.remove")} icon={<DeleteOutlined />} onClick={() => remove(field.name)} />}>
                    <Form.Item name={[field.name, "carcassId"]} label={t("fields.carcass")} rules={[required, {
                      validator: (_, id) => {
                        if (!id) return Promise.resolve();
                        if (!carcasses.some(item => item.carcassId === id)) return Promise.reject(new Error(t("validation.unavailable")));
                        return (form.getFieldValue("carcasses") as CuttingFormValues["carcasses"]).filter(item => item.carcassId === id).length > 1 ? Promise.reject(new Error(t("validation.duplicate"))) : Promise.resolve();
                      },
                    }]}>
                      <Select showSearch optionFilterProp="label" disabled={blocked} onChange={() => form.setFieldValue(["carcasses", field.name, "weight"], null)} options={carcasses.map(item => ({
                        value: item.carcassId,
                        label: t("carcasses.option", { lot: item.slaughterLotNumber, date: formatDate(item.slaughterDate), id: item.carcassId }),
                        disabled: values?.carcasses?.some((row, index) => index !== field.name && row.carcassId === item.carcassId),
                      }))} />
                    </Form.Item>
                    {selected && <div className="operation-context">
                      <span>{t("fields.carcass")}</span><strong>{selected.carcassId}</strong>
                      <div>{selected.slaughterLotNumber} · {formatDate(selected.slaughterDate)}</div>
                      <OperationMetric label={t("carcasses.available")} value={formatNumber(selected.availableWeight) + " " + t("outputs.kg")} />
                      <Typography.Text type="secondary">{t("carcasses.weights", { initial: formatNumber(selected.initialWeight), available: formatNumber(selected.availableWeight) })}</Typography.Text>
                    </div>}
                    <Form.Item name={[field.name, "weight"]} label={t("fields.consumed")} dependencies={[["carcasses", field.name, "carcassId"]]} rules={[required, positive, {
                      validator: (_, weight) => {
                        const carcass = carcasses.find(item => item.carcassId === form.getFieldValue(["carcasses", field.name, "carcassId"]));
                        return weight != null && carcass && weight > carcass.availableWeight ? Promise.reject(new Error(t("validation.available", { weight: formatNumber(carcass.availableWeight) }))) : Promise.resolve();
                      },
                    }]}><InputNumber min={0.001} max={selected?.availableWeight} step={0.001} decimalSeparator="," style={{ width: "100%" }} /></Form.Item>
                  </Card>;
                })}
                <Form.ErrorList errors={errors} />
                <Button icon={<PlusOutlined />} disabled={blocked || fields.length >= carcasses.length} onClick={() => add({})}>{t("carcasses.add")}</Button>
              </>}
            </Form.List>
          </Card>
          <Card title={t("outputs.title")} loading={productQuery.isLoading} style={{ marginBottom: 24 }}>
            {!loading && !loadError && activeProducts.length === 0 && <Empty description={t("outputs.empty")} />}
            <Typography.Paragraph type="secondary">{t("outputs.hint")}</Typography.Paragraph>
            <Form.List name="outputs" rules={[{ validator: (_, list) => list?.some(hasCuttingOutput) ? Promise.resolve() : Promise.reject(new Error(t("validation.outputs"))) }]}>
              {(fields, _operations, { errors }) => <>
                <Row gutter={[16, 16]}>
                {fields.map(field => {
                  const product = activeProducts.find(item => item.id === values?.outputs?.[field.name]?.productId);
                  if (!product) return null;
                  const piece = product.unitOfMeasure === UnitOfMeasure.Piece;
                  const rowRequired = {
                    validator: (_: unknown, value: number | null | undefined) => {
                      const row = form.getFieldValue(["outputs", field.name]);
                      return row && hasCuttingOutput(row) && (value == null || value <= 0)
                        ? Promise.reject(new Error(t("validation.required"))) : Promise.resolve();
                    },
                  };
                  const optionalPositive = {
                    validator: (_: unknown, value: number | null | undefined) => value === 0 ? Promise.resolve() : positive.validator(_, value),
                  };
                  return <Col key={field.key} xs={24} md={12} lg={8}>
                    <Card className={hasCuttingOutput(values?.outputs?.[field.name] ?? {}) ? "operation-selected" : undefined} size="small" title={<div className="operation-item-title"><span>{product.name}</span><Typography.Text type="secondary">{product.code}</Typography.Text>{hasCuttingOutput(values?.outputs?.[field.name] ?? {}) && <Typography.Text strong>{formatNumber(values?.outputs?.[field.name]?.quantity ?? 0)} {piece ? t("outputs.piece") : t("outputs.kg")}</Typography.Text>}</div>} style={{ height: "100%" }}>
                    <Form.Item name={[field.name, "productId"]} hidden><Input /></Form.Item>
                      <Form.Item name={[field.name, "quantity"]} label={piece ? t("fields.pieces") : t("fields.quantityKg")} dependencies={[["outputs", field.name, "weight"]]} rules={[rowRequired, optionalPositive, {
                        validator: (_, quantity) => !piece || quantity == null || Number.isSafeInteger(quantity) ? Promise.resolve() : Promise.reject(new Error(t("validation.integer"))),
                      }]}><InputNumber min={0} step={piece ? 1 : 0.001} decimalSeparator="," style={{ width: "100%" }} /></Form.Item>
                      {piece && <Form.Item name={[field.name, "weight"]} label={t("fields.weight")} dependencies={[["outputs", field.name, "quantity"]]} rules={[rowRequired, optionalPositive]}><InputNumber min={0} step={0.001} decimalSeparator="," style={{ width: "100%" }} /></Form.Item>}
                    </Card>
                  </Col>;
                })}
                </Row>
                <Form.ErrorList errors={errors} />
              </>}
            </Form.List>
          </Card>
            <Form.Item name="balance" dependencies={["carcasses", "outputs"]} rules={[{ validator: () => getCuttingTotals(form.getFieldsValue(true), products).difference < 0 ? Promise.reject(new Error(t("validation.balance"))) : Promise.resolve() }]}><Input hidden /></Form.Item>
            {totals.difference < 0 && <Alert type="error" title={t("validation.balance")} />}
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={isSaving} disabled={blocked || totals.difference < 0}>{t("actions.save")}</Button>
          </div>
          <OperationSummary title={t("summary.title")}>
            {(values?.carcasses ?? []).filter(row => row.carcassId).map((row, index) => {
              const carcass = carcasses.find(item => item.carcassId === row.carcassId);
              return <div className="operation-context" key={index}><span>{t("fields.carcass")}</span><strong>{row.carcassId}</strong><div>{carcass?.slaughterLotNumber} · {formatDate(carcass?.slaughterDate)}</div><strong>{formatNumber(row.weight ?? 0)} {t("outputs.kg")}</strong></div>;
            })}
            <OperationMetric label={t("summary.consumed")} value={formatNumber(totals.consumed) + " " + t("outputs.kg")} />
            <OperationMetric label={t("summary.obtained")} value={formatNumber(totals.obtained) + " " + t("outputs.kg")} />
            <OperationMetric label={t("summary.difference")} value={formatNumber(totals.difference) + " " + t("outputs.kg")} danger={totals.difference < 0} />
            <Typography.Title level={5}>{t("outputs.title")}</Typography.Title>
            {!(values?.outputs ?? []).some(hasCuttingOutput) && <Typography.Text type="secondary">{t("summary.noOutputs")}</Typography.Text>}
            {(values?.outputs ?? []).filter(hasCuttingOutput).map((row, index) => {
              const product = products.find(item => item.id === row.productId);
              return <div key={index}><strong>{product?.name}</strong> · {formatNumber(row.quantity ?? 0)} {product?.unitOfMeasure === UnitOfMeasure.Piece ? t("outputs.piece") + " · " + formatNumber(row.weight ?? 0) + " " + t("outputs.kg") : t("outputs.kg")}</div>;
            })}
          </OperationSummary>
        </Form>
      </Space>
      <Modal open={review !== null} title={t("confirm.title")} okText={t("confirm.save")} cancelText={t("common:actions.cancel")} confirmLoading={isSaving} cancelButtonProps={{ disabled: isSaving }} closable={!isSaving} maskClosable={!isSaving} onCancel={() => { if (!isSaving) setReview(null); }} onOk={save}>
        <Typography.Title level={5}>{t("carcasses.title")}</Typography.Title>
        {review?.carcasses.map((row, index) => {
          const carcass = carcasses.find(item => item.carcassId === row.carcassId);
          return <div className="operation-context" key={index}><strong>{row.carcassId}</strong><div>{carcass?.slaughterLotNumber}</div>{formatNumber(row.weight ?? 0)} {t("outputs.kg")}</div>;
        })}
        <Typography.Title level={5}>{t("outputs.title")}</Typography.Title>
        {review?.outputs.filter(hasCuttingOutput).map((row, index) => {
          const product = products.find(item => item.id === row.productId);
          return <Typography.Paragraph key={index}><strong>{product?.name}</strong> · {formatNumber(row.quantity ?? 0)} {product?.unitOfMeasure === UnitOfMeasure.Piece ? t("outputs.piece") + " · " + formatNumber(row.weight ?? 0) + " " + t("outputs.kg") : t("outputs.kg")}</Typography.Paragraph>;
        })}
        <Typography.Paragraph>{t("confirm.description", { consumed: formatNumber(reviewTotals.consumed), obtained: formatNumber(reviewTotals.obtained), difference: formatNumber(reviewTotals.difference) })}</Typography.Paragraph>
      </Modal>
    </div>
  );
}
