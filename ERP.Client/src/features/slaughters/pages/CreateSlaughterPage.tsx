import { useTranslation } from "react-i18next";
import OperationSummary, { OperationMetric } from "../../../components/common/OperationSummary";
import { formatNumber } from "../../../utils/numberUtils";
import { sumBy } from "../../../utils/collectionUtils";
import PageHeader from "../../../components/common/PageHeader";
import { getApiErrorMessage } from "../../../utils/errorUtils";
import SlaughterCarcassesStep from "../components/SlaughterCarcassesStep";
import SlaughterReviewStep from "../components/SlaughterReviewStep";
import SlaughterShipmentsStep from "../components/SlaughterShipmentsStep";
import { SLAUGHTER_STEPS } from "../constants/slaughter";
import type { SlaughterFormValues } from "../types/CreateSlaughterPage.types";
import { createSlaughterFormValues } from "../utils/slaughterFormUtils";

import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  SaveOutlined
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Form,
  Steps,
  message
} from "antd";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";

import { useGetShipmentsQuery } from "../../../features/shipments/shipmentsApi";
import { useCreateSlaughterMutation } from "../slaughtersApi";
import type { CreateSlaughterRequest } from "../types/slaughtersApi.types";

function CreateSlaughterPage() {
  const { t } = useTranslation("slaughter");
  const [form] = Form.useForm<SlaughterFormValues>();
  const [currentStep, setCurrentStep] = useState(0);
  const watched = Form.useWatch([], { form, preserve: true }) as SlaughterFormValues | undefined;
  const selectedShipments = watched?.shipments ?? [];
  const enteredCarcasses = watched?.carcasses ?? [];
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const shipmentId = searchParams.get("shipmentId");
  const prefilledShipmentId = useRef<string | null>(null);
  const [reviewValues, setReviewValues] =
    useState<SlaughterFormValues | null>(null);

  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentsError,
  } = useGetShipmentsQuery();

  const [createSlaughter, { isLoading: isCreating }] =
    useCreateSlaughterMutation();

  useEffect(() => {
    if (!shipmentId || prefilledShipmentId.current === shipmentId) return;
    const shipment = shipments.find(item => item.id === shipmentId);
    if (!shipment || shipment.liveAnimalsCount <= 0) return;
    form.setFieldsValue({ shipments: [{ shipmentId }] });
    prefilledShipmentId.current = shipmentId;
  }, [shipmentId, shipments, form]);

  const validateCurrentStep = async () => {
    try {
      if (currentStep === 0) {
        await form.validateFields(["slaughterDate", "dsvCost", "salariesCost", "shipments"], { recursive: true });
      } else if (currentStep === 1) {
        await form.validateFields(["carcasses"], { recursive: true });
      }

      if (currentStep === 1) {
        const values = form.getFieldsValue(true) as SlaughterFormValues;
        setReviewValues(values);
      }

      setCurrentStep((step) => step + 1);
    } catch {
      // Ant Design afișează erorile în formular.
    }
  };

  const handleSubmit = async () => {
    try {
      const values = form.getFieldsValue(true) as SlaughterFormValues;

      const request: CreateSlaughterRequest = {
        slaughterDate: values.slaughterDate.toISOString(),
        dsvCost: values.dsvCost ?? 0,
        salariesCost: values.salariesCost ?? 0,
        shipments: values.shipments.map((item) => ({
          shipmentId: item.shipmentId!,
          animalsCount: item.animalsCount!,
          liveWeight: item.liveWeight!,
        })),
        carcasses: values.carcasses.map((item) => ({
          price: item.price!,
          weight: item.weight!,
          headWeight: item.headWeight!,
          legsWeight: item.legsWeight!,
          jowlWeight: item.jowlWeight!,
          organsWeight: item.organsWeight!,
        })),
      };

      const createdSlaughter = await createSlaughter(request).unwrap();

      message.success(t("messages.created"));

      form.resetFields();
      form.setFieldsValue(createSlaughterFormValues());

      setReviewValues(null);
      setCurrentStep(0);
      navigate(ROUTE_PATHS.slaughterReport(createdSlaughter.id));
    } catch (error) {
      message.error(getApiErrorMessage(error, t("messages.createFailed")));
    }
  };

  return (
    <div>
      <PageHeader
        title={t("page.title")}
        subtitle={t("page.subtitle")}
      />

      <Card style={{ marginBottom: 24 }}>
        <Steps
          current={currentStep}
          items={SLAUGHTER_STEPS.map(step => ({ title: t(step.titleKey) }))}
        />
      </Card>

      {isShipmentsError && (
        <Alert
          type="error"
          showIcon
          message={t("messages.shipmentsLoadFailed")}
          description={t("messages.retry")}
          style={{ marginBottom: 24 }}
        />
      )}

      <div className="operation-layout">
      <div className="operation-main">
      <Form<SlaughterFormValues>
        form={form}
        layout="vertical"
        preserve
        initialValues={createSlaughterFormValues()}
        requiredMark="optional"
      >
        {currentStep === 0 && <SlaughterShipmentsStep form={form} shipments={shipments} isLoadingShipments={isLoadingShipments} />}

        {currentStep === 1 && <SlaughterCarcassesStep form={form} />}

        {currentStep === 2 && <SlaughterReviewStep reviewValues={reviewValues} shipments={shipments} />}
      </Form>
      </div>
      <OperationSummary title={t("review.title")}>
        {selectedShipments.filter(item => item.shipmentId).map((item, index) => {
          const shipment = shipments.find(row => row.id === item.shipmentId);
          return <div className="operation-context" key={index}>
            <span>{t("shipments.selectLabel")}</span>
            <strong>{shipment?.lotNumber ?? "—"}</strong>
            <div>{shipment?.supplierName ?? "—"}</div>
            <div>{t("fields.animals")}: {item.animalsCount ?? 0} · {formatNumber(item.liveWeight ?? 0)} {t("units.kg")}</div>
          </div>;
        })}
        {!selectedShipments.some(item => item.shipmentId) && <div>{t("shipments.placeholder")}</div>}
        <OperationMetric label={t("fields.animalsCount")} value={sumBy(selectedShipments, item => item?.animalsCount)} />
        <OperationMetric label={t("fields.totalLiveWeight")} value={formatNumber(sumBy(selectedShipments, item => item?.liveWeight)) + " " + t("units.kg")} />
        <OperationMetric label={t("summary.enteredCarcasses")} value={enteredCarcasses.filter(item => (item?.weight ?? 0) > 0).length} />
        <OperationMetric label={t("fields.totalCarcassWeight")} value={formatNumber(sumBy(enteredCarcasses, item => item?.weight)) + " " + t("units.kg")} />
        {enteredCarcasses.map((item, index) => (item?.weight ?? 0) > 0 && <div key={index}>{t("carcasses.cardTitle", { number: index + 1 })} · <strong>{formatNumber(item.weight ?? 0)} {t("units.kg")}</strong></div>)}
      </OperationSummary>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 24,
          gap: 12,
        }}
      >
        <Button
          icon={<ArrowLeftOutlined />}
          disabled={currentStep === 0 || isCreating}
          onClick={() => setCurrentStep((step) => step - 1)}
        >
          {t("common:actions.back")}
        </Button>

        {currentStep < 2 ? (
          <Button
            type="primary"
            icon={<ArrowRightOutlined />}
            onClick={validateCurrentStep}
          >
            {t("actions.next")}
          </Button>
        ) : (
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isCreating}
            onClick={handleSubmit}
          >
            {t("actions.confirm")}
          </Button>
        )}
      </div>
    </div>
  );
}

export default CreateSlaughterPage;
