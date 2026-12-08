import type { FormInstance } from "antd";
import type { NamePath } from "antd/es/form/interface";
import type { ApiError } from "./types/apiError.types";

export function toValidationFieldPath(value: string): (string | number)[] {
  return value.replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean).map(part =>
    /^\d+$/.test(part) ? Number(part) : part.charAt(0).toLowerCase() + part.slice(1),
  );
}

export function applyBackendValidationErrors<T>(
  form: FormInstance<T>,
  error: unknown,
): boolean {
  const backendError = error as ApiError;

  const errors = backendError?.data?.errors;

  if (!errors) {
    return false;
  }

  const fields = Object.entries(errors).map(
    ([field, messages]) => ({
      name: toValidationFieldPath(field) as NamePath,
      errors: messages,
    }),
  );

  form.setFields(fields);

  return true;
}
