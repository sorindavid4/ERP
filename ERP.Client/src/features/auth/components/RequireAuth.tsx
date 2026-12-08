import { ROUTE_PATHS } from "../../../routes/routePaths";
import type { RequireAuthProps } from "../types/RequireAuth.types";

import { Result, Spin } from "antd";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useGetCurrentUserQuery } from "../authApi";

export default function RequireAuth({
  allowedRoles,
}: RequireAuthProps) {
  const location = useLocation();

  const { data: user, isLoading, isFetching, isError } =
    useGetCurrentUserQuery();

  if (isLoading || (isFetching && !user)) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <Navigate
        to={ROUTE_PATHS.login}
        state={{ from: location }}
        replace
      />
    );
  }

  if (
    allowedRoles &&
    !allowedRoles.some((role) => user.roles.includes(role))
  ) {
    return <Result status="403" title="403" />;
  }

  return <Outlet />;
}
