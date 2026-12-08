import { AddSupplierPage, CreateCuttingPage, CreateSlaughterPage, DashboardPage, LoginPage, ProductsPage, ShipmentsPage, SlaughterReportsPage, SupplierDetailsPage, SuppliersPage } from "./routePages";
import type { AppRoute } from "./types/appRoutes.types";
import { CarcassesPage } from "./routePages";

import {
  AppstoreOutlined,
  BarChartOutlined,
  ScissorOutlined,
  TeamOutlined,
  TruckOutlined,
} from "@ant-design/icons";

import { ROUTE_PATHS } from "./routePaths";
import { AdminsPage, AcceptInvitationPage } from "./routePages";

export const appRoutes: AppRoute[] = [
  { path: "/admins", labelKey: "navigation.admins", element: <AdminsPage />, showInSidebar: true, superAdminOnly: true, icon: <TeamOutlined /> },
  { path: "/accept-invitation", labelKey: "navigation.login", element: <AcceptInvitationPage />, showInSidebar: false, isPublic: true },
  {
    path: ROUTE_PATHS.dashboard,
    labelKey: "navigation.dashboard",
    icon: <AppstoreOutlined />,
    element: <DashboardPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.login,
    labelKey: "navigation.login",
    element: <LoginPage />,
    isPublic: true,
    showInSidebar: false,
  },
  {
    path: ROUTE_PATHS.addSupplier,
    labelKey: "navigation.addSupplier",
    element: <AddSupplierPage />,
    showInSidebar: false,
  },
  {
    path: ROUTE_PATHS.supplierDetailsPattern,
    labelKey: "navigation.supplierDetails",
    element: <SupplierDetailsPage />,
    showInSidebar: false,
  },
  {
    path: ROUTE_PATHS.shipments,
    labelKey: "navigation.shipments",
    icon: <TruckOutlined />,
    element: <ShipmentsPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.addShipment,
    labelKey: "navigation.addShipment",
    element: <ShipmentsPage />,
    showInSidebar: false,
  },
  {
    path: ROUTE_PATHS.createSlaughter,
    labelKey: "navigation.createSlaughter",
    icon: <ScissorOutlined />,
    element: <CreateSlaughterPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.slaughterReports,
    labelKey: "navigation.slaughterReports",
    icon: <BarChartOutlined />,
    element: <SlaughterReportsPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.carcasses,
    labelKey: "navigation.carcasses",
    icon: <AppstoreOutlined />,
    element: <CarcassesPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.createCutting,
    labelKey: "navigation.createCutting",
    icon: <ScissorOutlined />,
    element: <CreateCuttingPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.suppliers,
    labelKey: "navigation.suppliers",
    icon: <TeamOutlined />,
    element: <SuppliersPage />,
    showInSidebar: true,
  },
  {
    path: ROUTE_PATHS.products,
    labelKey: "navigation.products",
    icon: <BarChartOutlined />,
    element: <ProductsPage />,
    showInSidebar: true,
  },
];
