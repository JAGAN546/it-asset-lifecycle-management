
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./components/layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Assets from "./pages/Assets";
import Employees from "./pages/Employees";
import Assignments from "./pages/Assignments";
import Maintenance from "./pages/Maintenance";
import AssetHistory from "./pages/AssetHistory";

function PlaceholderPage({ title }) {
  return (
    <div className="rounded-xl border bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="mt-2 text-sm text-gray-500">
        This module is under development.
      </p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard" element={<Dashboard />} />

          {/* Interactive Assets Module */}
          <Route path="/assets" element={<Assets />} />

          <Route path="/employees" element={<Employees />} />

          <Route path="/assignments" element={<Assignments />} />

          <Route path="/maintenance" element={<Maintenance />} />

          <Route path="/asset-history" element={<AssetHistory />} />

          {/* Invalid routes */}
          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
