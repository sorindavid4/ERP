import PageHeader from "../../../components/common/PageHeader";
import { getApiErrorMessage } from "../../../utils/errorUtils";
import { matchesSearch } from "../../../utils/searchUtils";
import ProductFilters from "../components/ProductFilters";
import type { ProductStatusFilter } from "../types/ProductFilters.types";

import { PlusOutlined } from "@ant-design/icons";
import { Button, Space, Typography, message } from "antd";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import ProductFormModal from "../components/ProductFormModal";
import ProductsTable from "../components/ProductsTable";
import { useActivateProductMutation, useCreateProductMutation, useDeleteProductMutation, useGetProductsQuery, useUpdateProductMutation } from "../productsApi";
import type { CreateProductRequest, Product } from "../types/products.types";

const { Text } = Typography;

export default function ProductsPage() {
  const { t } = useTranslation("products");

  const {
    data: products = [],
    isLoading,
    isError,
  } = useGetProductsQuery();

  const [createProduct, { isLoading: isCreating }] =
    useCreateProductMutation();

  const [updateProduct, { isLoading: isUpdating }] =
    useUpdateProductMutation();

  const [deleteProduct] = useDeleteProductMutation();
  const [activateProduct] = useActivateProductMutation();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ProductStatusFilter>("active");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesText = matchesSearch(searchText, [product.code, product.name, product.description]);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && product.isActive) ||
        (statusFilter === "inactive" && !product.isActive);

      return matchesText && matchesStatus;
    });
  }, [products, searchText, statusFilter]);

  const handleCreate = () => {
    setSelectedProduct(null);
    setModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedProduct(null);
  };

  const handleSubmit = async (values: CreateProductRequest) => {
    try {
      if (selectedProduct) {
        await updateProduct({
          id: selectedProduct.id,
          body: values,
        }).unwrap();

        message.success(t("messages.updated"));
      } else {
        await createProduct(values).unwrap();

        message.success(t("messages.created"));
      }

      handleCloseModal();
    } catch (error) {
      message.error(
        getApiErrorMessage(error, t("messages.genericError"))
      );
    }
  };

  const handleDeactivate = async (product: Product) => {
    try {
      await deleteProduct(product.id).unwrap();
      message.success(t("messages.deactivated"));
    } catch (error) {
      message.error(
        getApiErrorMessage(error, t("messages.genericError"))
      );
    }
  };
  const handleActivate = async (product: Product) => {
    try {
      await activateProduct(product.id).unwrap();
      message.success(t("messages.deactivated"));
    } catch (error) {
      message.error(
        getApiErrorMessage(error, t("messages.genericError"))
      );
    }
  };

  return (
    <Space
      direction="vertical"
      size="large"
      style={{ width: "100%" }}
    >
      <PageHeader
        title={t("page.title")}
        subtitle={t("page.subtitle")}
        actions={<Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
        >
          {t("page.addProduct")}
        </Button>}
      />

      <ProductFilters searchText={searchText} statusFilter={statusFilter} onSearchChange={setSearchText} onStatusChange={setStatusFilter} />

      {isError && (
        <Text type="danger">
          {t("page.loadError")}
        </Text>
      )}

      <ProductsTable
        products={filteredProducts}
        loading={isLoading}
        onEdit={handleEdit}
        onDeactivate={handleDeactivate}
        onActivate={handleActivate}
      />

      <ProductFormModal
        open={modalOpen}
        product={selectedProduct}
        confirmLoading={isCreating || isUpdating}
        onCancel={handleCloseModal}
        onSubmit={handleSubmit}
      />
    </Space>
  );
}
