import { lazy } from "react";
export const AdminsPage = lazy(() => import("../features/auth/pages/AdminsPage"));
export const AcceptInvitationPage = lazy(() => import("../features/auth/pages/AcceptInvitationPage"));
export const CarcassesPage = lazy(() => import("../features/carcasses/pages/CarcassesPage"));
export const CreateCuttingPage = lazy(() => import("../features/cuttings/pages/CreateCuttingPage"));

export const DashboardPage = lazy(() => import("../pages/DashboardPage"));
export const SlaughterReportsPage = lazy(() => import("../features/slaughter-reports/pages/SlaughterReportsPage"));
export const ShipmentsPage = lazy(() => import("../features/shipments/pages/ShipmentsPage"));
export const CreateSlaughterPage = lazy(() => import("../features/slaughters/pages/CreateSlaughterPage"));
export const AddSupplierPage = lazy(() => import("../features/suppliers/pages/AddSupplierPage"));
export const SupplierDetailsPage = lazy(() => import("../features/suppliers/pages/SupplierDetailsPage"));
export const SuppliersPage = lazy(() => import("../features/suppliers/pages/SuppliersPage"));
export const ProductsPage = lazy(() => import("../features/products/pages/ProductsPage"));
export const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
