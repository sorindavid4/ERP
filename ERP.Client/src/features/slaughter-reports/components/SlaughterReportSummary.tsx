import { formatCurrency, formatNumber } from "../../../utils/numberUtils";
import type { SlaughterReportSummaryProps } from "../types/SlaughterReportSummary.types";

import { Card, Col, Row, Statistic } from "antd";
import { useTranslation } from "react-i18next";

export default function SlaughterReportSummary({
  data,
  loading = false,
}: SlaughterReportSummaryProps) {
  const { t } = useTranslation("reports");

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card loading={loading}>
          <Statistic
            title={t("summary.slaughters")}
            value={data.slaughterCount}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card loading={loading}>
          <Statistic
            title={t("summary.animals")}
            value={data.animalsCount}
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card loading={loading}>
          <Statistic
            title={t("summary.liveWeight")}
            value={data.liveWeight}
            suffix={t("units.kg")}
            formatter={(value) =>
              formatNumber(Number(value))
            }
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card loading={loading}>
          <Statistic
            title={t("summary.carcassWeight")}
            value={data.carcassWeight}
            suffix={t("units.kg")}
            formatter={(value) =>
              formatNumber(Number(value))
            }
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card loading={loading}>
          <Statistic
            title={t("summary.totalCost")}
            value={data.totalCost}
            formatter={(value) =>
              formatCurrency(Number(value))
            }
          />
        </Card>
      </Col>

      <Col xs={24} sm={12} lg={8} xl={4}>
        <Card loading={loading}>
          <Statistic
            title={t("summary.carcassYield")}
            value={data.carcassYieldPercentage}
            suffix="%"
            formatter={value => formatNumber(Number(value))}
          />
        </Card>
      </Col>
    </Row>
  );
}
