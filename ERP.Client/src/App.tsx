import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { Spin } from "antd";
import { Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import Layout from "./components/layout/Layout";
import { AUTH_ROLES } from "./constants/auth";
import RequireAuth from "./features/auth/components/RequireAuth";
import { appRoutes } from "./routes/appRoutes";
import { ROUTE_PATHS } from "./routes/routePaths";

function App() {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    document.title = t("app.name");
    document.documentElement.lang = i18n.resolvedLanguage ?? i18n.language;
  }, [t, i18n.resolvedLanguage, i18n.language]);

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="page-loading"><Spin size="large" /></div>}>
        <Routes>
          {appRoutes.filter(route => route.isPublic).map(route => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}

          <Route
            element={
              <RequireAuth allowedRoles={[AUTH_ROLES.administrator]} />
            }
          >
            <Route element={<Layout />}>
              <Route
                path={ROUTE_PATHS.root}
                element={
                  <Navigate
                    to={ROUTE_PATHS.shipments}
                    replace
                  />
                }
              />

              {appRoutes
                .filter((route) => !route.isPublic)
                .map((route) => (
                  <Route
                    key={route.path}
                    path={route.path}
                    element={route.element}
                  />
                ))}
              <Route path="*" element={<Navigate to={ROUTE_PATHS.shipments} replace />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
