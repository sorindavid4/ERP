import { LogoutOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { ROUTE_PATHS } from "../../routes/routePaths";

import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { apiSlice } from "../../api/apiSlice";
import { useLogoutMutation } from "../../features/auth/authApi";

function LogoutButton() {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [logout, { isLoading }] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      dispatch(apiSlice.util.resetApiState());
      navigate(ROUTE_PATHS.login, { replace: true });
    } catch {
      // Afișează o eroare; sesiunea poate fi încă activă.
    }
  };

  return (
    <Button block danger icon={<LogoutOutlined />} onClick={handleLogout} loading={isLoading}>
      {t("actions.logout")}
    </Button>
  );
}

export default LogoutButton;
