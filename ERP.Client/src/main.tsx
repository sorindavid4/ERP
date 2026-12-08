import { ConfigProvider } from "antd";
import roRO from "antd/locale/ro_RO";
import dayjs from "dayjs";
import "dayjs/locale/ro";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App";
import { store } from "./app/store";
import { appTheme } from "./app/theme";
import "./i18n";
import "./index.css";

dayjs.locale("ro");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ConfigProvider theme={appTheme} locale={roRO}>
        <App />
      </ConfigProvider>
    </Provider>
  </StrictMode>,
);
