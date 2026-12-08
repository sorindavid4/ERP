import type { ThemeConfig } from "antd";

export const appTheme: ThemeConfig = {
  token: {
    colorPrimary: "#245b82",
    colorInfo: "#245b82",
    colorSuccess: "#278365",
    colorBgLayout: "#f3f6fa",
    colorText: "#233247",
    colorTextSecondary: "#627187",
    colorBorderSecondary: "#e6ebf2",
    borderRadius: 8,
    fontSize: 16,
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    controlHeight: 38,
  },
  components: {
    Card: { headerFontSize: 18, headerHeight: 56 },
    Table: { headerBg: "#f5f8fc", headerColor: "#43556e", cellPaddingBlock: 14 },
    Menu: { itemHeight: 44, itemBorderRadius: 6 },
    Statistic: { contentFontSize: 28 },
  },
};
