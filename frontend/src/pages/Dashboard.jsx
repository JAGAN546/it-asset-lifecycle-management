
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Laptop,
  Users,
  ClipboardList,
  Wrench,
  ArrowUpRight,
  ArrowRight,
  Activity,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Plus,
  UserPlus,
  History,
  RefreshCw,
  TrendingUp,
  Boxes,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import api from "../services/api";

const chartColors = {
  AVAILABLE: "#6366F1",
  ASSIGNED: "#0EA5E9",
  RETURNED: "#10B981",
  IN_REPAIR: "#F59E0B",
  RETIRED: "#94A3B8",
};

const statusLabels = {
  AVAILABLE: "Available",
  ASSIGNED: "Assigned",
  RETURNED: "Returned",
  IN_REPAIR: "In Repair",
  RETIRED: "Retired",
};

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatCard({ title, value, icon: Icon, color, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={22} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-gray-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-indigo-600"
        />
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
          {value ?? 0}
        </h3>
        <p className="mt-2 text-xs text-gray-400">{description}</p>
      </div>
    </button>
  );
}

function SectionTitle({ title, subtitle, action, onAction }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      </div>

      {action && (
        <button
          onClick={onAction}
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
        >
          {action}
          <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [activityError, setActivityError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  const fetchDashboard = async () => {
    setLoading(true);
    setDashboardError("");
    setActivityError("");

    const [dashboardResult, activityResult] = await Promise.allSettled([
      api.get("/dashboard"),
      api.get("/asset-events"),
    ]);

    if (dashboardResult.status === "fulfilled") {
      setDashboard(dashboardResult.value.data);
    } else {
      setDashboardError("Unable to load dashboard statistics.");
    }

    if (activityResult.status === "fulfilled") {
      setActivities(Array.isArray(activityResult.value.data)
        ? activityResult.value.data
        : []);
    } else {
      setActivityError("Unable to load recent activities.");
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const assetStatuses = useMemo(() => {
    if (!dashboard) return [];

    return [
      {
        name: "AVAILABLE",
        label: "Available",
        value: dashboard.availableAssets || 0,
        color: chartColors.AVAILABLE,
      },
      {
        name: "ASSIGNED",
        label: "Assigned",
        value: dashboard.assignedAssets || 0,
        color: chartColors.ASSIGNED,
      },
      {
        name: "RETURNED",
        label: "Returned",
        value: dashboard.returnedAssets || 0,
        color: chartColors.RETURNED,
      },
      {
        name: "IN_REPAIR",
        label: "In Repair",
        value: dashboard.assetsInRepair || 0,
        color: chartColors.IN_REPAIR,
      },
      {
        name: "RETIRED",
        label: "Retired",
        value: dashboard.retiredAssets || 0,
        color: chartColors.RETIRED,
      },
    ];
  }, [dashboard]);

  const chartData = assetStatuses.filter((item) => item.value > 0);

  const lifecycleSteps = [
    {
      label: "Available",
      value: dashboard?.availableAssets || 0,
      color: "bg-indigo-500",
    },
    {
      label: "Assigned",
      value: dashboard?.assignedAssets || 0,
      color: "bg-sky-500",
    },
    {
      label: "In Repair",
      value: dashboard?.assetsInRepair || 0,
      color: "bg-amber-500",
    },
    {
      label: "Retired",
      value: dashboard?.retiredAssets || 0,
      color: "bg-gray-400",
    },
  ];

  const filteredActivities = activities.filter((event) => {
    if (selectedStatus === "ALL") return true;
    return event.eventType === selectedStatus;
  });

  const quickActions = [
    {
      label: "Add New Asset",
      description: "Register company equipment",
      icon: Plus,
      color: "bg-indigo-50 text-indigo-600",
      path: "/assets",
    },
    {
      label: "Add Employee",
      description: "Register a new employee",
      icon: UserPlus,
      color: "bg-sky-50 text-sky-600",
      path: "/employees",
    },
    {
      label: "Assign Asset",
      description: "Allocate equipment",
      icon: ClipboardList,
      color: "bg-emerald-50 text-emerald-600",
      path: "/assignments",
    },
    {
      label: "Maintenance",
      description: "Track repair operations",
      icon: Wrench,
      color: "bg-amber-50 text-amber-600",
      path: "/maintenance",
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-2xl bg-gray-200" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-gray-200" />
          <div className="h-80 animate-pulse rounded-2xl bg-gray-200" />
        </div>
      </div>
    );
  }

  if (dashboardError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-10 text-center">
        <AlertTriangle className="mx-auto text-red-500" size={35} />
        <h2 className="mt-4 text-lg font-bold text-gray-900">
          Dashboard unavailable
        </h2>
        <p className="mt-2 text-sm text-gray-500">{dashboardError}</p>
        <button
          onClick={fetchDashboard}
          className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Try again
        </button>
      </div>
    );
  }

  const totalAssets = dashboard?.totalAssets || 0;
  const activeEmployees = dashboard?.activeEmployees || 0;
  const inactiveEmployees = dashboard?.inactiveEmployees || 0;
  const maintenanceCount = dashboard?.activeMaintenanceRecords || 0;
  const completedMaintenanceCount = dashboard?.completedMaintenanceRecords || 0;

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#312E81] via-[#4338CA] to-[#6366F1] p-7 text-white shadow-xl shadow-indigo-200/50 md:p-9">
        <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-28 right-52 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-100">
            <Activity size={14} />
            ASSET MANAGEMENT OVERVIEW
          </div>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Welcome to AssetFlow
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 md:text-base">
            Monitor your organization's assets, manage allocations and track
            maintenance operations from one workspace.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/assets")}
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <Package size={17} />
              Explore Assets
            </button>

            <button
              onClick={() => navigate("/asset-history")}
              className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              View Asset History
              <ArrowUpRight size={17} />
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-7 flex items-center gap-2 text-xs text-indigo-100 md:absolute md:bottom-8 md:right-8 md:mt-0">
          <span className="h-2 w-2 rounded-full bg-emerald-300" />
          Connected to live asset data
        </div>
      </section>

      {/* Statistics */}
      <section>
        <SectionTitle
          title="Workspace Overview"
          subtitle="Click a card to explore its records."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Assets"
            value={dashboard?.totalAssets}
            icon={Package}
            color="bg-indigo-50 text-indigo-600"
            description="All registered company assets"
            onClick={() => navigate("/assets")}
          />

          <StatCard
            title="Available Assets"
            value={dashboard?.availableAssets}
            icon={Laptop}
            color="bg-emerald-50 text-emerald-600"
            description="Ready for allocation"
            onClick={() =>
              navigate("/assets", { state: { status: "AVAILABLE" } })
            }
          />

          <StatCard
            title="Assigned Assets"
            value={dashboard?.assignedAssets}
            icon={ClipboardList}
            color="bg-sky-50 text-sky-600"
            description="Currently allocated equipment"
            onClick={() =>
              navigate("/assets", { state: { status: "ASSIGNED" } })
            }
          />

          <StatCard
            title="Under Maintenance"
            value={dashboard?.assetsInRepair}
            icon={Wrench}
            color="bg-amber-50 text-amber-600"
            description="Assets undergoing repair"
            onClick={() => navigate("/maintenance")}
          />

          <StatCard
            title="Total Employees"
            value={dashboard?.totalEmployees}
            icon={Users}
            color="bg-violet-50 text-violet-600"
            description="Registered employees"
            onClick={() => navigate("/employees")}
          />

          <StatCard
            title="Active Assignments"
            value={dashboard?.activeAssignments}
            icon={ClipboardList}
            color="bg-cyan-50 text-cyan-600"
            description="Current asset allocations"
            onClick={() => navigate("/assignments")}
          />

          <StatCard
            title="Retired Assets"
            value={dashboard?.retiredAssets}
            icon={Boxes}
            color="bg-gray-100 text-gray-600"
            description="Assets removed from service"
            onClick={() =>
              navigate("/assets", { state: { status: "RETIRED" } })
            }
          />

          <StatCard
            title="Active Maintenance"
            value={maintenanceCount}
            icon={Clock3}
            color="bg-orange-50 text-orange-600"
            description="Pending and ongoing repairs"
            onClick={() => navigate("/maintenance")}
          />


                <StatCard
                  title="Completed Maintenance"
                  value={completedMaintenanceCount}
                  icon={CheckCircle2}
                  color="bg-emerald-50 text-emerald-600"
                  description="Successfully completed repairs"
                  onClick={() => navigate("/maintenance")}
                />

        </div>
      </section>

      {/* Analytics */}
      <section className="grid gap-6 xl:grid-cols-5">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-3">
          <SectionTitle
            title="Asset Distribution"
            subtitle="Explore how company assets are distributed."
            action="View all"
            onAction={() => navigate("/assets")}
          />

          <div className="grid items-center gap-5 md:grid-cols-2">
            <div className="relative h-64">
              {chartData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius={72}
                        outerRadius={105}
                        paddingAngle={4}
                        cornerRadius={6}
                        onClick={(data) => {
                          const status = data?.name
                            ? assetStatuses.find(
                                (item) => item.label === data.name
                              )?.name
                            : null;

                          if (status) {
                            navigate("/assets", { state: { status } });
                          }
                        }}
                        style={{ cursor: "pointer" }}
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-gray-900">
                      {totalAssets}
                    </span>
                    <span className="text-xs text-gray-400">Total Assets</span>
                  </div>
                </>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-gray-400">
                  No asset data available
                </div>
              )}
            </div>

            <div className="space-y-4">
              {assetStatuses.map((item) => (
                <button
                  key={item.name}
                  onClick={() =>
                    navigate("/assets", {
                      state: { status: item.name },
                    })
                  }
                  className="flex w-full items-center justify-between rounded-xl p-2 text-left transition hover:bg-gray-50"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-gray-600">{item.label}</span>
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    {item.value}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-gray-400">
            Select a chart segment or category to explore assets.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <SectionTitle
            title="Lifecycle Snapshot"
            subtitle="Current asset status overview."
          />

          <div className="mt-7 space-y-6">
            {lifecycleSteps.map((step) => {
              const percentage = totalAssets
                ? (step.value / totalAssets) * 100
                : 0;

              return (
                <button
                  key={step.label}
                  onClick={() =>
                    navigate("/assets", {
                      state: {
                        status: step.label.toUpperCase().replace(" ", "_"),
                      },
                    })
                  }
                  className="group w-full text-left"
                >
                  <div className="mb-2 flex justify-between">
                    <span className="text-sm font-medium text-gray-600 transition group-hover:text-indigo-600">
                      {step.label}
                    </span>
                    <span className="text-sm font-bold text-gray-900">
                      {step.value}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${step.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 rounded-xl bg-indigo-50 p-4">
            <div className="flex items-center gap-2 text-indigo-700">
              <TrendingUp size={18} />
              <span className="text-sm font-bold">Lifecycle insights</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-indigo-600">
              Explore each status to understand where your organization's
              assets are in their lifecycle.
            </p>
          </div>
        </div>
      </section>

      {/* Employees and quick actions */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Employee Overview"
            subtitle="Current employee activity."
            action="Manage employees"
            onAction={() => navigate("/employees")}
          />

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-emerald-50 p-5">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 size={18} />
                <span className="text-xs font-semibold">Active</span>
              </div>
              <p className="mt-3 text-3xl font-bold text-emerald-700">
                {activeEmployees}
              </p>
              <p className="mt-1 text-xs text-emerald-600">
                Active employees
              </p>
            </div>

            <div className="rounded-2xl bg-gray-100 p-5">
              <div className="flex items-center gap-2 text-gray-500">
                <Users size={18} />
                <span className="text-xs font-semibold">Inactive</span>
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-700">
                {inactiveEmployees}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Inactive employees
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/employees")}
            className="mt-5 flex w-full items-center justify-between rounded-xl border border-gray-100 p-4 text-sm font-semibold text-gray-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
          >
            Explore employee records
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Quick Actions"
            subtitle="Start a common operation."
          />

          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  className="group rounded-xl border border-gray-100 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/40"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${action.color}`}
                  >
                    <Icon size={20} />
                  </div>
                  <p className="mt-4 text-sm font-bold text-gray-800">
                    {action.label}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {action.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent activity */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <SectionTitle
          title="Recent Asset Activities"
          subtitle="Explore the latest changes in your asset lifecycle."
          action="View complete history"
          onAction={() => navigate("/asset-history")}
        />

        <div className="mb-5 flex flex-wrap gap-2">
          {[
            { label: "All Events", value: "ALL" },
            { label: "Assignment", value: "ASSIGNED" },
            { label: "Return", value: "RETURNED" },
            { label: "Maintenance", value: "MAINTENANCE" },
            { label: "Retirement", value: "RETIRED" },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setSelectedStatus(filter.value)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedStatus === filter.value
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {activityError ? (
          <div className="rounded-xl bg-amber-50 p-5 text-sm text-amber-700">
            {activityError}
            <button
              onClick={fetchDashboard}
              className="ml-2 font-bold underline"
            >
              Retry
            </button>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="py-10 text-center">
            <History className="mx-auto text-gray-300" size={32} />
            <p className="mt-3 text-sm font-semibold text-gray-600">
              No activities found
            </p>
            <p className="mt-1 text-xs text-gray-400">
              New asset activities will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredActivities.slice(0, 6).map((event) => (
              <button
                key={event.id}
                onClick={() => navigate("/asset-history")}
                className="flex w-full items-center gap-4 py-4 text-left transition hover:bg-gray-50"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Activity size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {event.eventType || "Asset activity"}
                  </p>
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {event.assetCode || "Asset"} ·{" "}
                    {event.description || event.assetName || "Activity recorded"}
                  </p>
                </div>

                <div className="hidden shrink-0 text-right sm:block">
                  <p className="text-xs text-gray-500">
                    {formatDate(event.createdAt)}
                  </p>
                  <p className="mt-1 text-[10px] text-indigo-500">
                    View details
                  </p>
                </div>

                <ArrowUpRight
                  size={17}
                  className="shrink-0 text-gray-300"
                />
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
        <span>AssetFlow · Live workspace</span>
        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 font-medium transition hover:text-indigo-600"
        >
          <RefreshCw size={13} />
          Refresh dashboard
        </button>
      </div>
    </div>
  );
}
