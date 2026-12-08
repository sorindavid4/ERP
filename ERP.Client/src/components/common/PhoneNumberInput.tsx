import { Input } from "antd";
import { useTranslation } from "react-i18next";
import type { PhoneNumberInputProps } from "./types/PhoneNumberInput.types";

function PhoneNumberInput({
  placeholder,
}: PhoneNumberInputProps) {
  const { t } = useTranslation("common");
  return (
    <Input
      placeholder={placeholder ?? t("inputs.phonePlaceholder")}
      maxLength={50}
    />
  );
}

export default PhoneNumberInput;
