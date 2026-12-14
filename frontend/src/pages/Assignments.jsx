
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  ClipboardList,
  CheckCircle2,
  Clock3,
  RotateCcw,
  Eye,
  X,
  Laptop,
  UserRound,
  CalendarDays,
  ArrowRight,
  RefreshCw,
  Filter,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import api from "../services/api";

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

function AssignmentStatus({ returned }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
        returned
          ? "bg-gray-100 text-gray-600"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          returned ? "bg-gray-400" : "bg-emerald-500"
        }`}
      />
      {returned ? "RETURNED" : "ACTIVE"}
    </span>
  );
}

function AssignmentModal({
  open,
  assets,
  employees,
  saving,
  error,
  onClose,
  onSubmit,
}) {
  const [assetId, setAssetId] = useState("");
  const [employeeId, setEmployeeId] = useState("");

  useEffect(() => {
    if (open) {
      setAssetId("");
      setEmployeeId("");
    }
  }, [open]);

  if (!open) return null;

  const availableAssets = assets.filter(
    (asset) =>
      asset.status === "AVAILABLE" || asset.status === "RETURNED"
  );

  const activeEmployees = employees.filter(
    (employee) => employee.isActive
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      assetId: Number(assetId),
      employeeId: Number(employeeId),
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Allocation Workflow
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Assign an Asset
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Select equipment and an active employee.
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
          <div className="rounded-2xl bg-indigo-50 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600">
                <ClipboardList size={21} />
              </div>
              <div>
                <p className="text-sm font-bold text-indigo-900">
                  New Asset Allocation
                </p>
                <p className="mt-1 text-xs text-indigo-600">
                  The asset status will update automatically after assignment.
                </p>
              </div>
            </div>
          </div>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Select Available Asset *
            </span>
            <select
              required
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose an asset</option>
              {availableAssets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.assetCode} — {asset.assetName} ({asset.status})
                </option>
              ))}
            </select>
            {availableAssets.length === 0 && (
              <span className="text-xs text-amber-600">
                No available assets found.
              </span>
            )}
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Select Active Employee *
            </span>
            <select
              required
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className={inputClass}
            >
              <option value="">Choose an employee</option>
              {activeEmployees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.employeeCode} — {employee.name}
                </option>
              ))}
            </select>
            {activeEmployees.length === 0 && (
              <span className="text-xs text-amber-600">
                No active employees found.
              </span>
            )}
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
              disabled={
                saving ||
                availableAssets.length === 0 ||
                activeEmployees.length === 0
              }
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Assigning..." : "Confirm Assignment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ReturnModal({ assignment, saving, error, onClose, onSubmit }) {
  const [returnCondition, setReturnCondition] = useState("GOOD");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (assignment) {
      setReturnCondition("GOOD");
      setNotes("");
    }
  }, [assignment]);

  if (!assignment) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ returnCondition, notes });
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <RotateCcw size={22} />
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <h2 className="mt-5 text-xl font-bold text-gray-900">
          Return Asset
        </h2>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          Record the condition of <strong>{assignment.assetName}</strong> when
          it is returned by {assignment.employeeName}.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Return Condition *
            </span>
            <select
              required
              value={returnCondition}
              onChange={(e) => setReturnCondition(e.target.value)}
              className={inputClass}
            >
              <option value="GOOD">Good</option>
              <option value="FAIR">Fair</option>
              <option value="POOR">Poor</option>
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-gray-600">
              Return Notes
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter observations about the returned asset..."
              className={inputClass}
            />
          </label>

          {returnCondition === "POOR" && (
            <div className="rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-700">
              A poor-condition asset will automatically be moved to In Repair
              by your backend.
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
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? "Processing..." : "Confirm Return"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AssignmentDrawer({ assignment, onClose }) {
  if (!assignment) return null;

  const returned = Boolean(assignment.returnedDate);

  const details = [
    ["Assignment ID", `#${assignment.id}`],
    ["Asset Code", assignment.assetCode],
    ["Asset Name", assignment.assetName],
    ["Employee Code", assignment.employeeCode],
    ["Employee Name", assignment.employeeName],
    ["Assigned Date", formatDate(assignment.assignedDate)],
    ["Returned Date", formatDate(assignment.returnedDate)],
    ["Return Condition", assignment.returnCondition],
    ["Notes", assignment.notes],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-gray-950/40 backdrop-blur-sm">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Allocation Record
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Assignment Details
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
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm">
              <ClipboardList size={26} />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Assignment #{assignment.id}
            </p>
            <h3 className="mt-2 text-xl font-bold text-gray-900">
              {assignment.assetName}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Allocated to {assignment.employeeName}
            </p>
            <div className="mt-4">
              <AssignmentStatus returned={returned} />
            </div>
          </div>

          <div className="mt-7">
            <h3 className="mb-3 text-sm font-bold text-gray-900">
              Assignment Information
            </h3>
            <div className="divide-y divide-gray-100">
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
        </div>
      </div>
    </div>
  );
}

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [returnAssignment, setReturnAssignment] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [assignmentResult, assetResult, employeeResult] =
        await Promise.all([
          api.get("/assignments"),
          api.get("/assets"),
          api.get("/employees"),
        ]);

      setAssignments(
        Array.isArray(assignmentResult.data) ? assignmentResult.data : []
      );
      setAssets(Array.isArray(assetResult.data) ? assetResult.data : []);
      setEmployees(
        Array.isArray(employeeResult.data) ? employeeResult.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load assignment information. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const activeAssignments = assignments.filter(
    (assignment) => !assignment.returnedDate
  );

  const returnedAssignments = assignments.filter(
    (assignment) => Boolean(assignment.returnedDate)
  );

  const filteredAssignments = useMemo(() => {
    const query = search.toLowerCase().trim();

    return assignments.filter((assignment) => {
      const matchesSearch = [
        assignment.assetCode,
        assignment.assetName,
        assignment.employeeCode,
        assignment.employeeName,
      ].some((value) => (value || "").toLowerCase().includes(query));

      const isReturned = Boolean(assignment.returnedDate);

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && !isReturned) ||
        (filter === "RETURNED" && isReturned);

      return matchesSearch && matchesFilter;
    });
  }, [assignments, search, filter]);

  const handleAssign = async (payload) => {
    setSaving(true);
    setActionError("");

    try {
      await api.post("/assignments/assign", payload);
      setAssignModalOpen(false);
      setNotice("Asset assigned successfully.");
      await fetchData();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to assign this asset."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (payload) => {
    if (!returnAssignment) return;

    setSaving(true);
    setActionError("");

    try {
      await api.put(
        `/assignments/${returnAssignment.id}/return`,
        payload
      );

      setReturnAssignment(null);
      setNotice("Asset returned successfully. Its status has been updated.");
      await fetchData();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to process this asset return."
      );
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    {
      label: "Total Assignments",
      value: assignments.length,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
      filter: "ALL",
    },
    {
      label: "Active Assignments",
      value: activeAssignments.length,
      icon: Clock3,
      color: "bg-emerald-50 text-emerald-600",
      filter: "ACTIVE",
    },
    {
      label: "Returned Assets",
      value: returnedAssignments.length,
      icon: CheckCircle2,
      color: "bg-sky-50 text-sky-600",
      filter: "RETURNED",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-500">
            <ClipboardList size={15} />
            Allocation Workspace
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Asset Assignments
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Allocate equipment, monitor ownership and manage asset returns.
          </p>
        </div>

        <button
          onClick={() => {
            setActionError("");
            setAssignModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <Plus size={18} />
          New Assignment
        </button>
      </section>

      {/* Notice */}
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
      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.label}
              onClick={() => setFilter(stat.filter)}
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
                filter === stat.filter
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

      {/* Workflow overview */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">
          Allocation Workflow
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Understand how an asset moves through the assignment process.
        </p>

        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Select Asset",
              description: "Choose an available company asset.",
              icon: Laptop,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              number: "02",
              title: "Choose Employee",
              description: "Allocate it to an active employee.",
              icon: UserRound,
              color: "bg-sky-50 text-sky-600",
            },
            {
              number: "03",
              title: "Track & Return",
              description: "Monitor the assignment and record returns.",
              icon: RotateCcw,
              color: "bg-emerald-50 text-emerald-600",
            },
          ].map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="relative rounded-2xl border border-gray-100 bg-gray-50/70 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-gray-400">
                    STEP {step.number}
                  </span>
                  <span className={`rounded-xl p-2.5 ${step.color}`}>
                    <Icon size={20} />
                  </span>
                </div>
                <h3 className="mt-5 font-bold text-gray-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-5 text-gray-500">
                  {step.description}
                </p>
                {index !== 2 && (
                  <ArrowRight
                    size={18}
                    className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-indigo-400 md:block"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Assignment records */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Assignment Records
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredAssignments.length} of {assignments.length} records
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
                  placeholder="Search asset or employee..."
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
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Filter size={15} className="text-gray-400" />

            {[
              ["ALL", "All Records"],
              ["ACTIVE", "Active"],
              ["RETURNED", "Returned"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  filter === value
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
          <div className="space-y-4 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <AlertCircle className="mx-auto text-rose-500" size={35} />
            <p className="mt-3 font-semibold text-gray-800">
              Assignments unavailable
            </p>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={fetchData}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="mx-auto text-gray-300" size={40} />
            <p className="mt-4 font-semibold text-gray-800">
              No assignments found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Try another filter or create a new assignment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-6 py-4">Asset</th>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Assigned Date</th>
                  <th className="px-5 py-4">Returned Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredAssignments.map((assignment) => {
                  const returned = Boolean(assignment.returnedDate);

                  return (
                    <tr
                      key={assignment.id}
                      className="transition hover:bg-indigo-50/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <Laptop size={19} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-800">
                              {assignment.assetName}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {assignment.assetCode}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-700">
                          {assignment.employeeName}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {assignment.employeeCode}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(assignment.assignedDate)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(assignment.returnedDate)}
                      </td>

                      <td className="px-5 py-4">
                        <AssignmentStatus returned={returned} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            title="View details"
                            onClick={() => setSelectedAssignment(assignment)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Eye size={17} />
                          </button>

                          {!returned && (
                            <button
                              onClick={() => {
                                setActionError("");
                                setReturnAssignment(assignment);
                              }}
                              className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                            >
                              <RotateCcw size={14} />
                              Return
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
        )}
      </section>

      {/* Assignment modal */}
      <AssignmentModal
        open={assignModalOpen}
        assets={assets}
        employees={employees}
        saving={saving}
        error={actionError}
        onClose={() => setAssignModalOpen(false)}
        onSubmit={handleAssign}
      />

      {/* Return modal */}
      <ReturnModal
        assignment={returnAssignment}
        saving={saving}
        error={actionError}
        onClose={() => setReturnAssignment(null)}
        onSubmit={handleReturn}
      />

      {/* Details drawer */}
      <AssignmentDrawer
        assignment={selectedAssignment}
        onClose={() => setSelectedAssignment(null)}
      />
    </div>
  );
}
