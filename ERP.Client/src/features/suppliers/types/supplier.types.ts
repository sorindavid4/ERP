export interface SupplierOption {
  id: string;
  name: string;
}

export interface Supplier {
  id: string;
  name: string;
  taxIdentificationNumber?: string;
  registrationNumber?: string;
  address?: string;
  phoneNumber?: string;
}

export interface CreateSupplierRequest {
  name: string;
  taxIdentificationNumber?: string;
  registrationNumber?: string;
  address?: string;
  phoneNumber?: string;
}

export interface UpdateSupplierRequest {
  name: string;
  taxIdentificationNumber?: string;
  registrationNumber?: string;
  address?: string;
  phoneNumber?: string;
}
