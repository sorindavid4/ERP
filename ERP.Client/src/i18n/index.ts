import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import roAuth from "./locales/ro/auth.json";
import roCarcasses from "./locales/ro/carcasses.json";
import roCuttings from "./locales/ro/cuttings.json";
import roCommon from "./locales/ro/common.json";
import roProducts from "./locales/ro/products.json";
import roReports from "./locales/ro/reports.json";
import roShipments from "./locales/ro/shipments.json";
import roSlaughter from "./locales/ro/slaughter.json";
import roSuppliers from "./locales/ro/suppliers.json";

i18n
  .use(initReactI18next)
  .init({
    resources: {
      ro: {
        carcasses: roCarcasses,
        cuttings: roCuttings,
        common: roCommon,
        suppliers: roSuppliers,
        shipments: roShipments,
        slaughter: roSlaughter,
        reports: roReports,
        products: roProducts,
        auth: roAuth
      },
    },

    lng: "ro",
    fallbackLng: "ro",

    defaultNS: "common",
    ns: [
      "carcasses",
      "cuttings",
      "common",
      "suppliers",
      "shipments",
      "slaughter",
      "reports",
      "products",
      "auth"
    ],

    interpolation: {
      escapeValue: false,
    },

    returnNull: false,
  });

export default i18n;
