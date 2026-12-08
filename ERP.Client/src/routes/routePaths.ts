export const ROUTE_PATHS = {
  root: "/",
  login: "/login",
  dashboard: "/dashboard",

  suppliers: "/suppliers",
  addSupplier: "/suppliers/new",
  supplierDetailsPattern: "/suppliers/:id",
  supplierDetails: (id: string) => `${ROUTE_PATHS.suppliers}/${encodeURIComponent(id)}`,

  shipments: "/shipments",
  shipment: (shipmentId: string) => `${ROUTE_PATHS.shipments}?${new URLSearchParams({ shipmentId })}`,
  addShipment: "/shipments/new",
  receiveSupplierShipment: (supplierId: string) =>
    `${ROUTE_PATHS.addShipment}?${new URLSearchParams({ supplierId })}`,

  createSlaughter: "/slaughters/new",
  slaughterShipment: (shipmentId: string) => `${ROUTE_PATHS.createSlaughter}?${new URLSearchParams({ shipmentId })}`,
  createCutting: "/cuttings/new",
  cutSlaughter: (slaughterId: string) => `${ROUTE_PATHS.createCutting}?${new URLSearchParams({ slaughterId })}`,
  cutCarcass: (carcassId: string) =>
    `${ROUTE_PATHS.createCutting}?${new URLSearchParams({ carcassId })}`,
  slaughterReports: "/slaughter-reports",
  slaughterReport: (slaughterId: string) =>
    `${ROUTE_PATHS.slaughterReports}?${new URLSearchParams({ slaughterId })}`,
  products: "/products",
  carcasses: "/carcasses",
} as const;
