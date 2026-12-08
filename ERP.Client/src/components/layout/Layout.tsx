import { Layout } from "antd";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

const { Content } = Layout;

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Layout className="app-layout">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <Layout className="app-main">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <Content className="app-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default AppLayout;
