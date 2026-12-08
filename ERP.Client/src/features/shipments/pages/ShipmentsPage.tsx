import { PlusOutlined } from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Modal,
  Spin
} from "antd";
import { useTranslation } from "react-i18next";
import PageHeader from "../../../components/common/PageHeader";
import { useShipments } from "../hooks/useShipments";

import EditShipmentForm from "../components/EditShipmentForm";
import ReceiveShipmentForm from "../components/ReceiveShipmentForm";
import ShipmentDetails from "../components/ShipmentDetails";
import ShipmentList from "../components/ShipmentList";

function ShipmentsPage() {
  const { t } = useTranslation("shipments");
  const {
    form,
    editForm,
    shipments,
    selectedShipmentId,
    selectedShipment,
    editingShipment,
    isLoading,
    isError,
    isDeleting,
    isReceiving,
    isUpdating,
    handleSelectShipment,
    handleReceiveShipment,
    handleCancelReceive,
    handleSubmitReceive,
    handleDelete,
    handleEdit,
    handleCancelEdit,
    handleSubmitEdit,
    modalOpen
  } = useShipments();

  if (isLoading) {
    return <Spin size="large" />;
  }

  if (isError) {
    return (
      <Alert
        message={t("page.errorTitle")}
        description={t("page.loadFailed")}
        type="error"
        showIcon
      />
    );
  }

  return (
    <div>
      <PageHeader
        title={t("page.title")}
        subtitle={t("page.subtitle")}
        actions={<Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleReceiveShipment}
        >
          {t("page.receiveShipment")}
        </Button>}
      />

      <div className="shipments-grid">
        <Card>
          <ShipmentList
            shipments={shipments}
            selectedShipmentId={selectedShipmentId}
            onSelect={handleSelectShipment}
          />
        </Card>

        <Card>
          <ShipmentDetails
            shipment={selectedShipment}
            onDelete={handleDelete}
            onEdit={handleEdit}
            deleting={isDeleting}
          />
        </Card>
      </div>

      <Modal
        title={t("page.receiveModalTitle")}
        open={modalOpen}
        onCancel={handleCancelReceive}
        onOk={handleSubmitReceive}
        okText={t("page.receive")}
        cancelText={t("details.cancel")}
        confirmLoading={isReceiving}
        destroyOnHidden
      >
        <ReceiveShipmentForm form={form} />
      </Modal>

      <Modal
        title={t("page.editModalTitle")}
        open={editingShipment !== null}
        onCancel={handleCancelEdit}
        onOk={handleSubmitEdit}
        okText={t("page.save")}
        cancelText={t("details.cancel")}
        confirmLoading={isUpdating}
        destroyOnHidden
      >
        {editingShipment && (
          <EditShipmentForm
            form={editForm}
            shipment={editingShipment}
          />
        )}
      </Modal>
    </div>
  );
}

export default ShipmentsPage;
