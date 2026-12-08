import {
  Form,
  message
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";

import { applyBackendValidationErrors } from "../../../utils/validationUtils";
import {
  useDeleteShipmentMutation,
  useGetShipmentsQuery,
  useReceiveShipmentMutation,
  useUpdateShipmentMutation,
} from "../shipmentsApi";
import type {
  EditShipmentFormValues,
  ReceiveShipmentFormValues,
  ReceiveShipmentRequest,
  Shipment,
} from "../types/shipment.types";

export function useShipments() {
  const { t } = useTranslation("shipments");

  const [form] = Form.useForm<ReceiveShipmentFormValues>();
  const [editForm] = Form.useForm<EditShipmentFormValues>();

  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isReceiveRoute = location.pathname === ROUTE_PATHS.addShipment;
  const supplierId = searchParams.get("supplierId");

  const selectedShipmentId = searchParams.get("shipmentId");
  const setSelectedShipmentId = (id: string | null) => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      if (id) next.set("shipmentId", id);
      else next.delete("shipmentId");
      return next;
    });
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editingShipment, setEditingShipment] =
    useState<Shipment | null>(null);

  const [updateShipment, { isLoading: isUpdating }] =
    useUpdateShipmentMutation();

  const {
    data: shipments = [],
    isLoading,
    isError,
  } = useGetShipmentsQuery();

  const [receiveShipment, { isLoading: isReceiving }] =
    useReceiveShipmentMutation();

  const [deleteShipment, { isLoading: isDeleting }] =
    useDeleteShipmentMutation();

  const selectedShipment = useMemo(
    () =>
      shipments.find(
        (shipment) => shipment.id === selectedShipmentId,
      ) ?? null,
    [shipments, selectedShipmentId],
  );

  useEffect(() => {
    if (!supplierId) {
      return;
    }

    form.resetFields();

    form.setFieldsValue({
      supplierId,
      arrivalDate: dayjs(),
    });

  }, [supplierId, form]);

  const handleSelectShipment = (shipment: Shipment) => {
    setSelectedShipmentId(shipment.id);
  };

  const handleReceiveShipment = () => {
    form.resetFields();

    if (supplierId) {
      form.setFieldsValue({
        supplierId,
        arrivalDate: dayjs(),
      });
    }

    setModalOpen(true);
  };

  const closeReceive = () => {
    setModalOpen(false);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("supplierId");
    if (isReceiveRoute) {
      navigate({ pathname: ROUTE_PATHS.shipments, search: nextParams.toString() }, { replace: true });
    } else if (supplierId) {
      setSearchParams(nextParams, { replace: true });
    }
    form.resetFields();
  };

  const handleCancelReceive = closeReceive;

  const handleSubmitReceive = async () => {
    try {
      const values = await form.validateFields();

      const request: ReceiveShipmentRequest = {
        supplierId: values.supplierId,
        arrivalDate: values.arrivalDate.toISOString(),
        driverName: values.driverName,
        vehicleRegistrationNumber:
          values.vehicleRegistrationNumber,
        documentNumber: values.documentNumber,
        animalsCount: values.animalsCount,
        animalsLiveWeight: values.animalsLiveWeight,
        buyingPrice: values.buyingPrice,
        cost: values.cost,
        otherCosts: values.otherCosts,
      };

      const createdShipment =
        await receiveShipment(request).unwrap();

      message.success(t("messages.receiveSuccess"));

      closeReceive();

      navigate(ROUTE_PATHS.shipment(createdShipment.id), { replace: true });
    } catch (error) {
      if (applyBackendValidationErrors(form, error)) {
        return;
      }

      message.error(t("messages.receiveFailed"));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteShipment(id).unwrap();

      if (selectedShipmentId === id) {
        setSelectedShipmentId(null);
      }

      message.success(t("messages.deleteSuccess"));
    } catch (error) {
      console.error(error);
      message.error(t("messages.deleteFailed"));
    }
  };

  const handleEdit = (shipment: Shipment) => {
    setEditingShipment(shipment);

    editForm.setFieldsValue({
      supplierId: shipment.supplierId,
      arrivalDate: dayjs(shipment.arrivalDate),
      departureDate: shipment.departureDate
        ? dayjs(shipment.departureDate)
        : undefined,
      driverName: shipment.driverName,
      vehicleRegistrationNumber:
        shipment.vehicleRegistrationNumber,
      documentNumber: shipment.documentNumber,
      animalsLiveWeight: shipment.animalsLiveWeight,
      buyingPrice: shipment.buyingPrice,
      cost: shipment.cost,
      otherCosts: shipment.otherCosts,
    });
  };

  const handleCancelEdit = () => {
    setEditingShipment(null);
    editForm.resetFields();
  };

  const handleSubmitEdit = async () => {
    if (!editingShipment) {
      return;
    }

    try {
      const values = await editForm.validateFields();

      await updateShipment({
        id: editingShipment.id,
        shipment: {
          ...values,
          arrivalDate: values.arrivalDate.toISOString(),
          departureDate:
            values.departureDate?.toISOString(),
        },
      }).unwrap();

      message.success(t("messages.updateSuccess"));

      setEditingShipment(null);
      editForm.resetFields();
    } catch (error) {
      if (applyBackendValidationErrors(editForm, error)) {
        return;
      }

      message.error(t("messages.updateFailed"));
    }
  };

  return {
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
    modalOpen: modalOpen || Boolean(supplierId) || isReceiveRoute
  };
}
