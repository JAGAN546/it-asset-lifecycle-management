
import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Search,
  Menu,
  X,
  LayoutDashboard,
  Laptop,
  Users,
  ClipboardList,
  Wrench,
  History,
  Command,
  ChevronRight,
} from "lucide-react";

const modules = [
  {
    title: "Dashboard",
    path: "/dashboard",
    description: "Overview and analytics",
    icon: LayoutDashboard,
    keywords: "overview analytics home",
  },
  {
    title: "Assets",
    path: "/assets",
    description: "Manage company equipment",
    icon: Laptop,
    keywords: "equipment inventory laptop",
  },
  {
    title: "Employees",
    path: "/employees",
    description: "Manage employee records",
    icon: Users,
    keywords: "staff people department",
  },
  {
    title: "Assignments",
    path: "/assignments",
    description: "Assign and return assets",
    icon: ClipboardList,
    keywords: "issue allocation return",
  },
  {
    title: "Maintenance",
    path: "/maintenance",
    description: "Monitor repairs and costs",
    icon: Wrench,
    keywords: "repair service breakdown",
  },
  {
    title: "Asset History",
    path: "/asset-history",
    description: "Review lifecycle events",
    icon: History,
    keywords: "audit timeline events",
  },
];

const pageTitles = {
  "/dashboard": "Dashboard",
  "/assets": "Asset Management",
  "/employees": "Employee Management",
  "/assignments": "Asset Assignments",
  "/maintenance": "Maintenance Center",
  "/asset-history": "Asset History",
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const title =
    pageTitles[location.pathname] || "AssetFlow Workspace";

  const results = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return modules;

    return modules.filter((module) =>
      `${module.title} ${module.description} ${module.keywords}`
        .toLowerCase()
        .includes(query)
    );
  }, [search]);

  const openModule = (path) => {
    navigate(path);
    setSearch("");
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur-xl">
      <div className="flex h-[76px] items-center justify-between gap-3 px-4 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onMenuClick}
            className="rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          <div className="min-w-0">
            <p className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400 sm:block">
              AssetFlow Workspace
            </p>
            <h2 className="truncate text-lg font-bold text-gray-900 md:text-xl">
              {title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Module Search */}
          <div className="relative hidden w-64 sm:block lg:w-80">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setSearchOpen(false);
                  }

                  if (event.key === "Enter" && results.length > 0) {
                    openModule(results[0].path);
                  }
                }}
                placeholder="Search modules..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />

              {search ? (
                <button
                  onClick={() => {
                    setSearch("");
                    setSearchOpen(true);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              ) : (
                <Command
                  size={15}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
              )}
            </div>

            {searchOpen && (
              <>
                <button
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search results"
                />

                <div className="absolute right-0 top-14 z-50 w-80 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl">
                  <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    {search ? "Search Results" : "Quick Navigation"}
                  </p>

                  {results.length === 0 ? (
                    <div className="px-3 py-7 text-center">
                      <Search
                        size={23}
                        className="mx-auto text-gray-300"
                      />
                      <p className="mt-2 text-sm font-semibold text-gray-600">
                        No modules found
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Try another search term.
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {results.map((module) => {
                        const Icon = module.icon;

                        return (
                          <button
                            key={module.path}
                            onClick={() => openModule(module.path)}
                            className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-indigo-50"
                          >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                              <Icon size={18} />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-gray-800">
                                {module.title}
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-gray-400">
                                {module.description}
                              </span>
                            </span>

                            <ChevronRight
                              size={16}
                              className="text-gray-400"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Workspace identity */}
          <div className="hidden items-center gap-3 border-l border-gray-100 pl-4 md:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              AF
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800">
                AssetFlow
              </p>
              <p className="text-[10px] text-gray-400">
                Workspace
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
