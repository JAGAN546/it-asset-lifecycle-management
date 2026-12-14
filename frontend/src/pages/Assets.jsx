
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Laptop,
  Monitor,
  Mouse,
  Printer,
  Package,
  Eye,
  Pencil,
  Archive,
  X,
  Filter,
  RefreshCw,
  ArrowUpRight,
  CalendarDays,
  IndianRupee,
  Hash,
  Tag,
  AlertCircle,
  CheckCircle2,
  Boxes,
} from "lucide-react";
import api from "../services/api";

const statuses = [
  "AVAILABLE",
  "ASSIGNED",
  "RETURNED",
  "IN_REPAIR",
  "RETIRED",
];

const conditions = ["GOOD", "FAIR", "POOR"];

const emptyForm = {
  assetCode: "",
  assetName: "",
  category: "",
  brand: "",
  model: "",
  serialNumber: "",
  purchaseDate: "",
  purchaseCost: "",
  assetCondition: "GOOD",
  notes: "",
};

const statusStyles = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  ASSIGNED: "bg-sky-50 text-sky-700 ring-sky-200",
  RETURNED: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  IN_REPAIR: "bg-amber-50 text-amber-700 ring-amber-200",
  RETIRED: "bg-gray-100 text-gray-600 ring-gray-200",
};

const conditionStyles = {
  GOOD: "bg-emerald-50 text-emerald-700",
  FAIR: "bg-amber-50 text-amber-700",
  POOR: "bg-rose-50 text-rose-700",
};

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold ring-1 ring-inset ${
        statusStyles[status] || "bg-gray-100 text-gray-600 ring-gray-200"
      }`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function ConditionBadge({ condition }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
        conditionStyles[condition] || "bg-gray-100 text-gray-600"
      }`}
    >
      {condition || "—"}
    </span>
  );
}

function AssetIcon({ category }) {
  const value = (category || "").toLowerCase();

  if (value.includes("laptop")) return Laptop;
  if (value.includes("monitor")) return Monitor;
  if (value.includes("mouse")) return Mouse;
  if (value.includes("printer")) return Printer;

  return Package;
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-gray-600">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

function AssetFormModal({
  open,
  onClose,
  onSubmit,
  initialData,
  saving,
  error,
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      setForm({
        assetCode: initialData.assetCode || "",
        assetName: initialData.assetName || "",
        category: initialData.category || "",
        brand: initialData.brand || "",
        model: initialData.model || "",
        serialNumber: initialData.serialNumber || "",
        purchaseDate: initialData.purchaseDate
          ? initialData.purchaseDate.slice(0, 10)
          : "",
        purchaseCost: initialData.purchaseCost ?? "",
        assetCondition: initialData.assetCondition || "GOOD",
        notes: initialData.notes || "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, initialData]);

  if (!open) return null;

  const update = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      purchaseCost: Number(form.purchaseCost),
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {initialData ? "Edit Asset" : "Register New Asset"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Enter the asset information below.
            </p>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="rounded-xl p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-800"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div>
            <h3 className="mb-4 text-sm font-bold text-gray-800">
              Basic Information
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Asset Code *">
                <input
                  required
                  value={form.assetCode}
                  onChange={(e) => update("assetCode", e.target.value)}
                  placeholder="e.g. LAP001"
                  className={inputClass}
                />
              </Field>

              <Field label="Asset Name *">
                <input
                  required
                  value={form.assetName}
                  onChange={(e) => update("assetName", e.target.value)}
                  placeholder="e.g. Dell Latitude 5440"
                  className={inputClass}
                />
              </Field>

              <Field label="Category *">
                <input
                  required
                  value={form.category}
                  onChange={(e) => update("category", e.target.value)}
                  placeholder="Laptop, Mouse, Monitor..."
                  className={inputClass}
                />
              </Field>

              <Field label="Brand">
                <input
                  value={form.brand}
                  onChange={(e) => update("brand", e.target.value)}
                  placeholder="e.g. Dell"
                  className={inputClass}
                />
              </Field>

              <Field label="Model">
                <input
                  value={form.model}
                  onChange={(e) => update("model", e.target.value)}
                  placeholder="Model number"
                  className={inputClass}
                />
              </Field>

              <Field label="Serial Number">
                <input
                  value={form.serialNumber}
                  onChange={(e) => update("serialNumber", e.target.value)}
                  placeholder="Enter serial number"
                  className={inputClass}
                />
              </Field>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <h3 className="mb-4 text-sm font-bold text-gray-800">
              Purchase Information
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Purchase Date *">
                <input
                  required
                  type="date"
                  value={form.purchaseDate}
                  onChange={(e) => update("purchaseDate", e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field label="Purchase Cost (₹) *">
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.purchaseCost}
                  onChange={(e) => update("purchaseCost", e.target.value)}
                  placeholder="65000"
                  className={inputClass}
                />
              </Field>

              <Field label="Asset Condition">
                <select
                  value={form.assetCondition}
                  onChange={(e) => update("assetCondition", e.target.value)}
                  className={inputClass}
                >
                  {conditions.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <Field label="Notes">
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Additional asset information..."
                className={inputClass}
              />
            </Field>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : initialData
                  ? "Save Changes"
                  : "Register Asset"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AssetDetailsDrawer({ asset, onClose, onEdit, onRetire }) {
  if (!asset) return null;

  const Icon = AssetIcon({ category: asset.category });

  const details = [
    ["Asset Code", asset.assetCode],
    ["Category", asset.category],
    ["Brand", asset.brand],
    ["Model", asset.model],
    ["Serial Number", asset.serialNumber],
    ["Purchase Date", formatDate(asset.purchaseDate)],
    ["Purchase Cost", formatCurrency(asset.purchaseCost)],
    ["Condition", asset.assetCondition],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-gray-950/40 backdrop-blur-sm">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Asset Profile
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Asset Details
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-sky-50 p-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm">
              <Icon size={30} />
            </div>
            <h3 className="mt-5 text-2xl font-bold text-gray-900">
              {asset.assetName}
            </h3>
            <p className="mt-1 text-sm text-gray-500">{asset.assetCode}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge status={asset.status} />
              <ConditionBadge condition={asset.assetCondition} />
            </div>
          </div>

          <div className="mt-7">
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              Asset Information
            </h3>
            <div className="divide-y divide-gray-100">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="break-all text-right text-sm font-semibold text-gray-800">
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {asset.notes && (
            <div className="mt-6 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-bold text-gray-500">NOTES</p>
              <p className="mt-2 text-sm leading-6 text-gray-700">
                {asset.notes}
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => onEdit(asset)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <Pencil size={16} />
              Edit Asset
            </button>

            {asset.status !== "RETIRED" && (
              <button
                onClick={() => onRetire(asset)}
                className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                <Archive size={16} />
                Retire
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Assets() {
  const location = useLocation();

  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    location.state?.status || "ALL"
  );
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [conditionFilter, setConditionFilter] = useState("ALL");
  const [view, setView] = useState("table");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [retiring, setRetiring] = useState(null);

  const fetchAssets = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/assets");
      setAssets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load assets. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  useEffect(() => {
    if (location.state?.status) {
      setStatusFilter(location.state.status);
    }
  }, [location.state]);

  const categories = useMemo(
    () => [...new Set(assets.map((asset) => asset.category).filter(Boolean))],
    [assets]
  );

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const query = search.toLowerCase().trim();

      const matchesSearch = [
        asset.assetName,
        asset.assetCode,
        asset.category,
        asset.brand,
        asset.model,
        asset.serialNumber,
      ].some((value) => (value || "").toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "ALL" || asset.status === statusFilter;

      const matchesCategory =
        categoryFilter === "ALL" || asset.category === categoryFilter;

      const matchesCondition =
        conditionFilter === "ALL" ||
        asset.assetCondition === conditionFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesCondition
      );
    });
  }, [assets, search, statusFilter, categoryFilter, conditionFilter]);

  const stats = [
    {
      label: "Total Assets",
      value: assets.length,
      color: "text-indigo-600 bg-indigo-50",
      status: "ALL",
    },
    {
      label: "Available",
      value: assets.filter((a) => a.status === "AVAILABLE").length,
      color: "text-emerald-600 bg-emerald-50",
      status: "AVAILABLE",
    },
    {
      label: "Assigned",
      value: assets.filter((a) => a.status === "ASSIGNED").length,
      color: "text-sky-600 bg-sky-50",
      status: "ASSIGNED",
    },
    {
      label: "In Repair",
      value: assets.filter((a) => a.status === "IN_REPAIR").length,
      color: "text-amber-600 bg-amber-50",
      status: "IN_REPAIR",
    },
  ];

  const openCreate = () => {
    setEditingAsset(null);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (asset) => {
    setSelectedAsset(null);
    setEditingAsset(asset);
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (form) => {
    setSaving(true);
    setFormError("");

    try {
      if (editingAsset) {
        await api.put(`/assets/${editingAsset.id}`, form);
        setNotice("Asset updated successfully.");
      } else {
        await api.post("/assets", form);
        setNotice("New asset registered successfully.");
      }

      setModalOpen(false);
      setEditingAsset(null);
      await fetchAssets();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save asset. Check the submitted details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRetire = async () => {
    if (!retiring) return;

    try {
      await api.put(`/assets/${retiring.id}/retire`);
      setNotice(`${retiring.assetName} has been retired.`);
      setRetiring(null);
      setSelectedAsset(null);
      await fetchAssets();
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Unable to retire this asset. Check its current lifecycle status."
      );
      setRetiring(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setCategoryFilter("ALL");
    setConditionFilter("ALL");
  };

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-500">
            <Boxes size={15} />
            Inventory Workspace
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Asset Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Discover, organize and manage your organization's equipment.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add New Asset
        </button>
      </section>

      {/* Notice */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={17} />
            {notice}
          </span>
          <button onClick={() => setNotice("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <button
            key={stat.label}
            onClick={() => setStatusFilter(stat.status)}
            className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
              statusFilter === stat.status
                ? "border-indigo-300 ring-2 ring-indigo-100"
                : "border-gray-100"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                {stat.label}
              </span>
              <span className={`rounded-xl p-2.5 ${stat.color}`}>
                <Package size={19} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Click to filter inventory
            </p>
          </button>
        ))}
      </section>

      {/* Inventory workspace */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Inventory Explorer
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredAssets.length} of {assets.length} assets
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-0 flex-1 sm:w-64 sm:flex-none">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search assets..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <button
                onClick={fetchAssets}
                title="Refresh"
                className="rounded-xl border border-gray-200 p-2.5 text-gray-500 transition hover:bg-gray-50 hover:text-indigo-600"
              >
                <RefreshCw size={17} />
              </button>

              <div className="flex rounded-xl border border-gray-200 p-1">
                <button
                  onClick={() => setView("table")}
                  title="Table view"
                  className={`rounded-lg p-2 ${
                    view === "table"
                      ? "bg-indigo-600 text-white"
                      : "text-gray-400 hover:bg-gray-100"
                  }`}
                >
                  <List size={17} />
                </button>
                <button
                  onClick={() => setView("grid")}
                  title="Card view"
                  className={`rounded-lg p-2 ${
                    view === "grid"
                      ? "bg-indigo-600 text-white"
                      : "text-gray-400 hover:bg-gray-100"
                  }`}
                >
                  <LayoutGrid size={17} />
                </button>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
              <Filter size={15} />
              FILTERS
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Conditions</option>
              {conditions.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>

            {(search ||
              statusFilter !== "ALL" ||
              categoryFilter !== "ALL" ||
              conditionFilter !== "ALL") && (
              <button
                onClick={resetFilters}
                className="text-xs font-bold text-rose-500 hover:text-rose-700"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <AlertCircle className="mx-auto text-rose-500" size={35} />
            <p className="mt-3 font-semibold text-gray-800">
              Inventory unavailable
            </p>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={fetchAssets}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredAssets.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto text-gray-300" size={40} />
            <p className="mt-4 font-semibold text-gray-800">
              No assets found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Try changing your search or filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 text-sm font-bold text-indigo-600"
            >
              Clear filters
            </button>
          </div>
        ) : view === "table" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Purchase Cost</th>
                  <th className="px-5 py-4">Condition</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredAssets.map((asset) => {
                  const Icon = AssetIcon({ category: asset.category });

                  return (
                    <tr
                      key={asset.id}
                      className="group transition hover:bg-indigo-50/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Icon size={21} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">
                              {asset.assetName}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {asset.assetCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {asset.category}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                        {formatCurrency(asset.purchaseCost)}
                      </td>
                      <td className="px-5 py-4">
                        <ConditionBadge condition={asset.assetCondition} />
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={asset.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button
                            title="View details"
                            onClick={() => setSelectedAsset(asset)}
                            className="rounded-lg p-2 text-gray-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            title="Edit asset"
                            onClick={() => openEdit(asset)}
                            className="rounded-lg p-2 text-gray-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Pencil size={17} />
                          </button>
                          {asset.status !== "RETIRED" && (
                            <button
                              title="Retire asset"
                              onClick={() => setRetiring(asset)}
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Archive size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredAssets.map((asset) => {
              const Icon = AssetIcon({ category: asset.category });

              return (
                <div
                  key={asset.id}
                  className="group rounded-2xl border border-gray-100 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={23} />
                    </div>
                    <StatusBadge status={asset.status} />
                  </div>

                  <h3 className="mt-5 font-bold text-gray-900">
                    {asset.assetName}
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    {asset.assetCode}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Category</span>
                      <span className="font-semibold text-gray-700">
                        {asset.category}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Purchase Cost</span>
                      <span className="font-semibold text-gray-700">
                        {formatCurrency(asset.purchaseCost)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Condition</span>
                      <ConditionBadge condition={asset.assetCondition} />
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedAsset(asset)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-50 py-3 text-sm font-bold text-gray-700 transition group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    Explore Asset
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modals and drawer */}
      <AssetFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingAsset}
        saving={saving}
        error={formError}
      />

      <AssetDetailsDrawer
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onEdit={openEdit}
        onRetire={(asset) => {
          setSelectedAsset(null);
          setRetiring(asset);
        }}
      />

      {retiring && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Archive size={22} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-gray-900">
              Retire this asset?
            </h3>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to retire{" "}
              <strong>{retiring.assetName}</strong> ({retiring.assetCode})?
              This operation will update its lifecycle status.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setRetiring(null)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRetire}
                className="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Confirm Retirement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
