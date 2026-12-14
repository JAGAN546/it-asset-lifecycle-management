
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function MainLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-h-screen lg:ml-64">
        <Header onMenuClick={() => setMobileOpen(true)} />

        <main className="mx-auto min-h-[calc(100vh-140px)] w-full max-w-[1600px] p-4 md:p-6 lg:p-8">
          {children}
        </main>

        <footer className="border-t border-gray-100 px-5 py-5 text-center text-xs text-gray-400">
          AssetFlow Management System · IT Asset Lifecycle Platform
        </footer>
      </div>
    </div>
  );
}
