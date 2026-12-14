
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Laptop,
  Users,
  ClipboardList,
  Wrench,
  History,
  Boxes,
  X,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "ASSET OPERATIONS",
    items: [
      { name: "Assets", path: "/assets", icon: Laptop },
      { name: "Employees", path: "/employees", icon: Users },
      { name: "Assignments", path: "/assignments", icon: ClipboardList },
      { name: "Maintenance", path: "/maintenance", icon: Wrench },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      { name: "Asset History", path: "/asset-history", icon: History },
    ],
  },
];

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-gray-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#111827] text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-900/40">
              <Boxes size={22} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                AssetFlow
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-400">
                Lifecycle Platform
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-gray-500">
                {group.title}
              </p>

              <div className="space-y-1.5">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                            : "text-gray-400 hover:bg-white/5 hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-3">
                            <Icon
                              size={18}
                              className={
                                isActive
                                  ? "text-white"
                                  : "text-gray-500 group-hover:text-indigo-300"
                              }
                            />
                            {item.name}
                          </span>

                          <ChevronRight
                            size={15}
                            className={`transition ${
                              isActive
                                ? "opacity-100"
                                : "opacity-0 group-hover:opacity-60"
                            }`}
                          />
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-gray-300">
                Workspace Active
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-gray-500">
              IT Asset Lifecycle Management
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
