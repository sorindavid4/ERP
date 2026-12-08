import { Alert, Card, Col, Row, Space, Typography } from "antd";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageHeader from "../../../components/common/PageHeader";
import { sumBy } from "../../../utils/collectionUtils";
import { percentageOf } from "../../../utils/numberUtils";
import { EMPTY_FILTERS } from "../constants/reportFilters";

import SlaughterDetailsDrawer from "../components/SlaughterDetailsDrawer";
import SlaughterHistoryTable from "../components/SlaughterHistoryTable";
import SlaughterReportFilters from "../components/SlaughterReportFilters";
import SlaughterReportSummary from "../components/SlaughterReportSummary";

import { useGetSupplierDropdownQuery } from "../../suppliers/suppliersApi";
import {
  useGetSlaughterReportByIdQuery,
  useGetSlaughterReportsQuery,
} from "../slaughterReportsApi";
import type {
  SlaughterHistoryItem,
  SlaughterReportFilterValues,
} from "../types/slaughterReport.types";

export default function SlaughterReportsPage() {
  const { t } = useTranslation("reports");

  const [filters, setFilters] =
    useState<SlaughterReportFilterValues>(EMPTY_FILTERS);

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSlaughterId = searchParams.get("slaughterId");
  const setSelectedSlaughterId = (id: string | null) => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      if (id) next.set("slaughterId", id);
      else next.delete("slaughterId");
      return next;
    });
  };

  const {
    data: reports = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetSlaughterReportsQuery(filters);

  const { data: suppliers = [] } = useGetSupplierDropdownQuery();

  const {
    currentData: selectedReport,
    isLoading: isDetailsLoading,
    isFetching: isDetailsFetching,
  } = useGetSlaughterReportByIdQuery(
    selectedSlaughterId ?? "",
    {
      skip: !selectedSlaughterId,
    },
  );

  const summary = useMemo(() => {
    const liveWeight = sumBy(reports, item => item.liveWeight);

    const carcassWeight = sumBy(reports, item => item.carcassWeight);

    const acquisitionCost = sumBy(reports, item => item.acquisitionCost);

    const totalCost = sumBy(reports, item => item.totalCost);

    const animalsCount = sumBy(reports, item => item.animalsCount);

    return {
      slaughterCount: reports.length,
      animalsCount,
      liveWeight,
      carcassWeight,
      acquisitionCost,
      totalCost,
      carcassYieldPercentage: percentageOf(carcassWeight, liveWeight),
    };
  }, [reports]);

  const historyData: SlaughterHistoryItem[] = reports.map(
    (item) => ({
      slaughterId: item.slaughterId,
      carcassPrice: item.carcassPrice,
      slaughterDate: item.slaughterDate,
      animalsCount: item.animalsCount,
      liveWeight: item.liveWeight,
      carcassWeight: item.carcassWeight,
      totalRecoveredWeight: item.totalRecoveredWeight,
      carcassYieldPercentage: item.carcassYieldPercentage,
      totalRecoveryPercentage: item.totalRecoveryPercentage,
      acquisitionCost: item.acquisitionCost,
      totalCost: item.totalCost,
      carcassesCount: item.carcassesCount,
    }),
  );

  const handleApplyFilters = (
    nextFilters: SlaughterReportFilterValues,
  ) => {
    setFilters(nextFilters);
  };

  const handleResetFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
  };

  const handleCloseDetails = () => {
    setSelectedSlaughterId(null);
  };

  return (
    <Space
      direction="vertical"
      size="large"
      style={{ display: "flex" }}
    >
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <Card title={t("filters.title")}>
        <SlaughterReportFilters
          suppliers={suppliers}
          loading={isFetching}
          onApply={handleApplyFilters}
          onReset={handleResetFilters}
        />
      </Card>

      {isError && (
        <Alert
          type="error"
          showIcon
          message={t("errors.loadFailed")}
          description={t("errors.loadFailedDescription")}
          action={
            <Typography.Link onClick={() => void refetch()}>
              {t("errors.retry")}
            </Typography.Link>
          }
        />
      )}

      <SlaughterReportSummary
        data={summary}
        loading={isLoading}
      />

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title={t("history.title")}>
            <SlaughterHistoryTable
              data={historyData}
              loading={isLoading || isFetching}
              onViewDetails={setSelectedSlaughterId}
            />
          </Card>
        </Col>
      </Row>

      <SlaughterDetailsDrawer
        open={Boolean(selectedSlaughterId)}
        loading={isDetailsLoading || isDetailsFetching}
        data={selectedReport}
        onClose={handleCloseDetails}
      />
    </Space>
  );
}
