
import { useEffect, useMemo, useState } from "react";
import {
  Wrench,
  Plus,
  Search,
  RefreshCw,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Pencil,
  X,
  Laptop,
  CalendarDays,
  IndianRupee,
  ArrowRight,
  Filter,
  ClipboardList,
  Activity,
} from "lucide-react";
import api from "../services/api";

const statuses = ["PENDING", "IN_PROGRESS", "COMPLETED"];

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  IN_PROGRESS: "bg-sky-50 text-sky-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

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
      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function MaintenanceFormModal({
  open,
  assets,
  saving,
  error,
  onClose,
  onSubmit,
}) {
  const [assetId, setAssetId] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [repairCost, setRepairCost] = useState("0");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (open) {
      setAssetId("");
      setIssueDescription("");
      setRepairCost("0");
      setRemarks("");
    }
  }, [open]);

  if (!open) return null;

  const eligibleAssets = assets.filter(
    (asset) =>
      asset.status === "AVAILABLE" || asset.status === "RETURNED" || asset.status==="IN_REPAIR"
  );

  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit({
      assetId: Number(assetId),
      payload: {
        issueDescription,
        repairCost: Number(repairCost),
        remarks,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
              Repair Operations
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Create Maintenance Record
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Report an issue and send an asset for maintenance.
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="rounded-2xl bg-amber-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-amber-600">
                <Wrench size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-900">
                  New Repair Request
                </p>
                <p className="mt-1 text-xs text-amber-700">
                  The selected asset will automatically move to IN_REPAIR.
                </p>
              </div>
            </div>
          </div>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Select Asset *
            </span>
            <select
              required
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose an eligible asset</option>
              {eligibleAssets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.assetCode} — {asset.assetName} ({asset.status})
                </option>
              ))}
            </select>

            {eligibleAssets.length === 0 && (
              <span className="text-xs text-amber-600">
                No eligible assets are currently available.
              </span>
            )}
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Issue Description *
            </span>
            <textarea
              required
              minLength={3}
              rows={3}
              value={issueDescription}
              onChange={(e) => setIssueDescription(e.target.value)}
              placeholder="Describe the equipment problem..."
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Estimated Repair Cost (₹)
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={repairCost}
              onChange={(e) => setRepairCost(e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Remarks
            </span>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Additional maintenance notes..."
              className={inputClass}
            />
          </label>

          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || eligibleAssets.length === 0}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Repair Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function MaintenanceDetailsDrawer({
  record,
  onClose,
  onChangeStatus,
  onChangeCost,
}) {
  if (!record) return null;

  const details = [
    ["Maintenance ID", `#${record.id}`],
    ["Asset Code", record.assetCode],
    ["Asset Name", record.assetName],
    ["Reported Date", formatDate(record.reportedDate)],
    ["Completed Date", formatDate(record.completedDate)],
    ["Repair Cost", formatCurrency(record.repairCost)],
    ["Remarks", record.remarks],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-gray-950/40 backdrop-blur-sm">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
              Repair Record
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Maintenance Details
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
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-amber-600 shadow-sm">
              <Wrench size={27} />
            </div>

            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-amber-600">
              Maintenance #{record.id}
            </p>

            <h3 className="mt-2 text-xl font-bold text-gray-900">
              {record.assetName}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {record.assetCode}
            </p>

            <div className="mt-4">
              <StatusBadge status={record.repairStatus} />
            </div>
          </div>

          <div className="mt-7">
            <h3 className="mb-3 text-sm font-bold text-gray-900">
              Repair Information
            </h3>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-bold text-gray-500">
                ISSUE DESCRIPTION
              </p>
              <p className="mt-2 text-sm leading-6 text-gray-700">
                {record.issueDescription}
              </p>
            </div>

            <div className="mt-4 divide-y divide-gray-100">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 py-3"
                >
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="break-all text-right text-sm font-semibold text-gray-800">
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {record.repairStatus !== "COMPLETED" && (
            <div className="mt-7 space-y-3">
              <button
                onClick={() => onChangeStatus(record)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <Activity size={16} />
                Update Repair Status
              </button>

              <button
                onClick={() => onChangeCost(record)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                <IndianRupee size={16} />
                Update Repair Cost
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function UpdateStatusModal({ record, saving, error, onClose, onSubmit }) {
  const [status, setStatus] = useState("IN_PROGRESS");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (record) {
      setStatus(
        record.repairStatus === "PENDING" ? "IN_PROGRESS" : "COMPLETED"
      );
      setRemarks(record.remarks || "");
    }
  }, [record]);

  if (!record) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Activity size={22} />
          </div>
          <button onClick={onClose} className="text-gray-400">
            <X size={20} />
          </button>
        </div>

        <h2 className="mt-5 text-xl font-bold text-gray-900">
          Update Repair Status
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Update the progress of {record.assetName}.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit({ status, remarks });
          }}
          className="mt-5 space-y-4"
        >
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              New Status
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputClass}
            >
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Remarks
            </span>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Enter repair progress or completion notes..."
              className={inputClass}
            />
          </label>

          {status === "COMPLETED" && (
            <div className="rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-700">
              Completing maintenance will automatically move the asset to
              AVAILABLE, according to your backend logic.
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Updating..." : "Save Status"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UpdateCostModal({ record, saving, error, onClose, onSubmit }) {
  const [cost, setCost] = useState("");

  useEffect(() => {
    if (record) setCost(record.repairCost ?? "0");
  }, [record]);

  if (!record) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <IndianRupee size={22} />
          </div>
          <button onClick={onClose} className="text-gray-400">
            <X size={20} />
          </button>
        </div>

        <h2 className="mt-5 text-xl font-bold text-gray-900">
          Update Repair Cost
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Update the repair expense for {record.assetName}.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit({ repairCost: Number(cost) });
          }}
          className="mt-5 space-y-4"
        >
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Repair Cost (₹)
            </span>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className={inputClass}
            />
          </label>

          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Cost"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Maintenance() {
  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [view, setView] = useState("board");

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [statusRecord, setStatusRecord] = useState(null);
  const [costRecord, setCostRecord] = useState(null);

  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [maintenanceResult, assetResult] = await Promise.all([
        api.get("/maintenance"),
        api.get("/assets"),
      ]);

      setRecords(
        Array.isArray(maintenanceResult.data)
          ? maintenanceResult.data
          : []
      );

      setAssets(
        Array.isArray(assetResult.data) ? assetResult.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load maintenance information. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const pending = records.filter(
    (record) => record.repairStatus === "PENDING"
  );

  const inProgress = records.filter(
    (record) => record.repairStatus === "IN_PROGRESS"
  );

  const completed = records.filter(
    (record) => record.repairStatus === "COMPLETED"
  );

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    return records.filter((record) => {
      const matchesSearch = [
        record.assetCode,
        record.assetName,
        record.issueDescription,
        record.repairStatus,
      ].some((value) => (value || "").toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "ALL" ||
        record.repairStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  const totalRepairCost = records.reduce(
    (sum, record) => sum + Number(record.repairCost || 0),
    0
  );

  const handleCreate = async ({ assetId, payload }) => {
    setSaving(true);
    setActionError("");

    try {
      await api.post(`/maintenance/${assetId}`, payload);
      setCreateOpen(false);
      setNotice("Maintenance record created successfully.");
      await fetchData();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to create maintenance record."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (payload) => {
    if (!statusRecord) return;

    setSaving(true);
    setActionError("");

    try {
      await api.put(
        `/maintenance/${statusRecord.id}/status`,
        payload
      );

      setNotice("Maintenance status updated successfully.");
      setStatusRecord(null);
      setSelectedRecord(null);
      await fetchData();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to update maintenance status."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCostUpdate = async (payload) => {
    if (!costRecord) return;

    setSaving(true);
    setActionError("");

    try {
      await api.put(
        `/maintenance/${costRecord.id}/cost`,
        payload
      );

      setNotice("Repair cost updated successfully.");
      setCostRecord(null);
      setSelectedRecord(null);
      await fetchData();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to update repair cost."
      );
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    {
      label: "Total Records",
      value: records.length,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
      filter: "ALL",
    },
    {
      label: "Pending",
      value: pending.length,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      filter: "PENDING",
    },
    {
      label: "In Progress",
      value: inProgress.length,
      icon: Wrench,
      color: "bg-sky-50 text-sky-600",
      filter: "IN_PROGRESS",
    },
    {
      label: "Completed",
      value: completed.length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      filter: "COMPLETED",
    },
  ];

  const columns = [
    { title: "Pending", status: "PENDING", items: pending },
    { title: "In Progress", status: "IN_PROGRESS", items: inProgress },
    { title: "Completed", status: "COMPLETED", items: completed },
  ];

  const openStatus = (record) => {
    setActionError("");
    setSelectedRecord(null);
    setStatusRecord(record);
  };

  const openCost = (record) => {
    setActionError("");
    setSelectedRecord(null);
    setCostRecord(record);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-600">
            <Wrench size={15} />
            Repair Operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Maintenance Center
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor equipment problems, repair progress and maintenance costs.
          </p>
        </div>

        <button
          onClick={() => {
            setActionError("");
            setCreateOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Maintenance
        </button>
      </section>

      {/* Notification */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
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
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.label}
              onClick={() => setStatusFilter(stat.filter)}
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                statusFilter === stat.filter
                  ? "border-indigo-300 ring-2 ring-indigo-100"
                  : "border-gray-100"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-500">
                  {stat.label}
                </span>
                <span className={`rounded-xl p-2.5 ${stat.color}`}>
                  <Icon size={20} />
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-gray-900">
                {stat.value}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Click to explore records
              </p>
            </button>
          );
        })}
      </section>

      {/* Repair cost overview */}
      <section className="rounded-2xl bg-gradient-to-r from-[#312E81] to-[#4F46E5] p-6 text-white shadow-lg shadow-indigo-100">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-100">
              <IndianRupee size={17} />
              Total Recorded Repair Cost
            </div>
            <p className="mt-3 text-3xl font-bold">
              {formatCurrency(totalRepairCost)}
            </p>
            <p className="mt-2 text-xs text-indigo-100">
              Sum of repair costs across all maintenance records.
            </p>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <Activity size={27} />
          </div>
        </div>
      </section>

      {/* Workspace */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Repair Workspace
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Explore maintenance records and their current progress.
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
                  placeholder="Search maintenance..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <button
                onClick={fetchData}
                title="Refresh"
                className="rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
              >
                <RefreshCw size={17} />
              </button>

              <div className="flex rounded-xl border border-gray-200 p-1">
                <button
                  onClick={() => setView("board")}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    view === "board"
                      ? "bg-indigo-600 text-white"
                      : "text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  Board
                </button>
                <button
                  onClick={() => setView("list")}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    view === "list"
                      ? "bg-indigo-600 text-white"
                      : "text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  List
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Filter size={15} className="text-gray-400" />

            {[
              ["ALL", "All Records"],
              ["PENDING", "Pending"],
              ["IN_PROGRESS", "In Progress"],
              ["COMPLETED", "Completed"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setStatusFilter(value)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  statusFilter === value
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    : "bg-gray-100 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 p-6 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <AlertTriangle className="mx-auto text-rose-500" size={35} />
            <p className="mt-3 font-semibold text-gray-800">
              Maintenance data unavailable
            </p>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={fetchData}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center">
            <Wrench className="mx-auto text-gray-300" size={40} />
            <p className="mt-4 font-semibold text-gray-800">
              No maintenance records found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Create a repair request or change your filters.
            </p>
          </div>
        ) : view === "board" ? (
          <div className="grid gap-5 bg-gray-50/60 p-5 xl:grid-cols-3">
            {columns.map((column) => {
              const items = column.items.filter((record) =>
                filteredRecords.some((item) => item.id === record.id)
              );

              return (
                <div key={column.status} className="min-w-0">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          column.status === "PENDING"
                            ? "bg-amber-500"
                            : column.status === "IN_PROGRESS"
                              ? "bg-sky-500"
                              : "bg-emerald-500"
                        }`}
                      />
                      <h3 className="text-sm font-bold text-gray-800">
                        {column.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-gray-500 shadow-sm">
                      {items.length}
                    </span>
                  </div>

                  <div className="min-h-40 space-y-3">
                    {items.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-center text-xs text-gray-400">
                        No records in this stage.
                      </div>
                    ) : (
                      items.map((record) => (
                        <div
                          key={record.id}
                          className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <Laptop size={19} />
                            </div>
                            <StatusBadge status={record.repairStatus} />
                          </div>

                          <h4 className="mt-4 font-bold text-gray-900">
                            {record.assetName}
                          </h4>
                          <p className="mt-1 text-xs text-gray-400">
                            {record.assetCode}
                          </p>

                          <p className="mt-3 line-clamp-2 text-xs leading-5 text-gray-500">
                            {record.issueDescription}
                          </p>

                          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                            <span className="text-xs text-gray-400">
                              {formatDate(record.reportedDate)}
                            </span>
                            <span className="text-xs font-bold text-gray-700">
                              {formatCurrency(record.repairCost)}
                            </span>
                          </div>

                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={() => setSelectedRecord(record)}
                              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-50 py-2.5 text-xs font-bold text-gray-600 transition hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Eye size={14} />
                              Details
                            </button>

                            {record.repairStatus !== "COMPLETED" && (
                              <button
                                onClick={() => openStatus(record)}
                                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-50 py-2.5 text-xs font-bold text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
                              >
                                Update
                                <ArrowRight size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-5 py-4">Issue</th>
                  <th className="px-5 py-4">Reported</th>
                  <th className="px-5 py-4">Repair Cost</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="transition hover:bg-indigo-50/40"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-gray-800">
                        {record.assetName}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {record.assetCode}
                      </p>
                    </td>

                    <td className="max-w-xs px-5 py-4">
                      <p className="truncate text-sm text-gray-600">
                        {record.issueDescription}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(record.reportedDate)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                      {formatCurrency(record.repairCost)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={record.repairStatus} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          title="View details"
                          onClick={() => setSelectedRecord(record)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>

                        {record.repairStatus !== "COMPLETED" && (
                          <>
                            <button
                              title="Update status"
                              onClick={() => openStatus(record)}
                              className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Activity size={17} />
                            </button>
                            <button
                              title="Update repair cost"
                              onClick={() => openCost(record)}
                              className="rounded-lg p-2 text-gray-400 hover:bg-emerald-50 hover:text-emerald-600"
                            >
                              <Pencil size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modals */}
      <MaintenanceFormModal
        open={createOpen}
        assets={assets}
        saving={saving}
        error={actionError}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <MaintenanceDetailsDrawer
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onChangeStatus={openStatus}
        onChangeCost={openCost}
      />

      <UpdateStatusModal
        record={statusRecord}
        saving={saving}
        error={actionError}
        onClose={() => setStatusRecord(null)}
        onSubmit={handleStatusUpdate}
      />

      <UpdateCostModal
        record={costRecord}
        saving={saving}
        error={actionError}
        onClose={() => setCostRecord(null)}
        onSubmit={handleCostUpdate}
      />
    </div>
  );
}
