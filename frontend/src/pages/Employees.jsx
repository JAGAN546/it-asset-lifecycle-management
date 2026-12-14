
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Power,
  X,
  RefreshCw,
  Mail,
  Building2,
  BriefcaseBusiness,
  Hash,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Filter,
  UserRound,
} from "lucide-react";
import api from "../services/api";

const emptyForm = {
  employeeCode: "",
  name: "",
  email: "",
  department: "",
  designation: "",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

function EmployeeAvatar({ name, size = "large" }) {
  const initials = (name || "Employee")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white shadow-sm ${
        size === "small" ? "h-10 w-10 text-xs" : "h-14 w-14 text-lg"
      }`}
    >
      {initials}
    </div>
  );
}

function ActiveBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-gray-100 text-gray-500"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />
      {active ? "ACTIVE" : "INACTIVE"}
    </span>
  );
}

function EmployeeFormModal({
  open,
  employee,
  onClose,
  onSubmit,
  saving,
  error,
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!open) return;

    setForm(
      employee
        ? {
            employeeCode: employee.employeeCode || "",
            name: employee.name || "",
            email: employee.email || "",
            department: employee.department || "",
            designation: employee.designation || "",
          }
        : emptyForm
    );
  }, [open, employee]);

  if (!open) return null;

  const update = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {employee ? "Edit Employee" : "Register Employee"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Maintain employee information in your organization.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-gray-600">
                Employee Code *
              </span>
              <input
                required
                value={form.employeeCode}
                onChange={(e) => update("employeeCode", e.target.value)}
                placeholder="EMP001"
                className={inputClass}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-gray-600">
                Full Name *
              </span>
              <input
                required
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Employee name"
                className={inputClass}
              />
            </label>

            <label className="space-y-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-gray-600">
                Email Address *
              </span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="employee@company.com"
                className={inputClass}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-gray-600">
                Department
              </span>
              <input
                value={form.department}
                onChange={(e) => update("department", e.target.value)}
                placeholder="IT, HR, Finance..."
                className={inputClass}
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-gray-600">
                Designation
              </span>
              <input
                value={form.designation}
                onChange={(e) => update("designation", e.target.value)}
                placeholder="Software Engineer"
                className={inputClass}
              />
            </label>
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
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : employee
                  ? "Save Changes"
                  : "Register Employee"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EmployeeDrawer({ employee, onClose, onEdit, onToggle }) {
  if (!employee) return null;

  const details = [
    ["Employee Code", employee.employeeCode],
    ["Email Address", employee.email],
    ["Department", employee.department],
    ["Designation", employee.designation],
  ];

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-gray-950/40 backdrop-blur-sm">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500">
              Employee Profile
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Employee Details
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
          <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 p-6">
            <EmployeeAvatar name={employee.name} />

            <h3 className="mt-5 text-2xl font-bold text-gray-900">
              {employee.name}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {employee.designation || "Designation not specified"}
            </p>

            <div className="mt-4">
              <ActiveBadge active={employee.isActive} />
            </div>
          </div>

          <div className="mt-7">
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              Employee Information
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

          <div className="mt-7 flex flex-col gap-3">
            <button
              onClick={() => onEdit(employee)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
            >
              <Pencil size={16} />
              Edit Employee
            </button>

            <button
              onClick={() => onToggle(employee)}
              className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold ${
                employee.isActive
                  ? "border-rose-200 text-rose-600 hover:bg-rose-50"
                  : "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
              }`}
            >
              <Power size={16} />
              {employee.isActive ? "Deactivate Employee" : "Activate Employee"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [view, setView] = useState("table");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmEmployee, setConfirmEmployee] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/employees");
      setEmployees(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load employees. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const departments = useMemo(
    () => [
      ...new Set(
        employees
          .map((employee) => employee.department)
          .filter(Boolean)
      ),
    ].sort(),
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const query = search.toLowerCase().trim();

      const matchesSearch = [
        employee.name,
        employee.employeeCode,
        employee.email,
        employee.department,
        employee.designation,
      ].some((value) => (value || "").toLowerCase().includes(query));

      const matchesDepartment =
        departmentFilter === "ALL" ||
        employee.department === departmentFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && employee.isActive) ||
        (statusFilter === "INACTIVE" && !employee.isActive);

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const total = employees.length;
  const active = employees.filter((employee) => employee.isActive).length;
  const inactive = total - active;

  const openCreate = () => {
    setEditingEmployee(null);
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (employee) => {
    setSelectedEmployee(null);
    setEditingEmployee(employee);
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (form) => {
    setSaving(true);
    setFormError("");

    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee.id}`, form);
        setNotice("Employee details updated successfully.");
      } else {
        await api.post("/employees", form);
        setNotice("Employee registered successfully.");
      }

      setModalOpen(false);
      setEditingEmployee(null);
      await fetchEmployees();
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to save employee. Check the submitted details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!confirmEmployee) return;

    setUpdatingStatus(true);

    try {
      const newStatus = !confirmEmployee.isActive;

      await api.patch(
        `/employees/${confirmEmployee.id}/status`,
        null,
        { params: { isActive: newStatus } }
      );

      setNotice(
        `${confirmEmployee.name} has been ${
          newStatus ? "activated" : "deactivated"
        }.`
      );

      setConfirmEmployee(null);
      setSelectedEmployee(null);
      await fetchEmployees();
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Unable to update employee status."
      );
      setConfirmEmployee(null);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setDepartmentFilter("ALL");
    setStatusFilter("ALL");
  };

  const statCards = [
    {
      label: "Total Employees",
      value: total,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
      filter: "ALL",
    },
    {
      label: "Active Employees",
      value: active,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
      filter: "ACTIVE",
    },
    {
      label: "Inactive Employees",
      value: inactive,
      icon: UserX,
      color: "bg-gray-100 text-gray-600",
      filter: "INACTIVE",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-500">
            <Users size={15} />
            People Workspace
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Employee Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Discover employee records and manage organizational information.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Employee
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
      <section className="grid gap-4 sm:grid-cols-3">
        {statCards.map((stat) => {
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
                Click to explore employees
              </p>
            </button>
          );
        })}
      </section>

      {/* Directory */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 md:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Employee Directory
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredEmployees.length} of {employees.length} employees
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
                  placeholder="Search employees..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <button
                onClick={fetchEmployees}
                title="Refresh"
                className="rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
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
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            {(search ||
              departmentFilter !== "ALL" ||
              statusFilter !== "ALL") && (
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
                className="h-44 animate-pulse rounded-2xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <AlertCircle className="mx-auto text-rose-500" size={35} />

            <p className="mt-3 font-semibold text-gray-800">
              Employee directory unavailable
            </p>

            <p className="mt-2 text-sm text-gray-500">{error}</p>

            <button
              onClick={fetchEmployees}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto text-gray-300" size={40} />

            <p className="mt-4 font-semibold text-gray-800">
              No employees found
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
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                <tr>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Designation</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition hover:bg-indigo-50/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <EmployeeAvatar name={employee.name} size="small" />

                        <div>
                          <p className="text-sm font-bold text-gray-800">
                            {employee.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {employee.employeeCode}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {employee.department || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {employee.designation || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <ActiveBadge active={employee.isActive} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          title="View employee"
                          onClick={() => setSelectedEmployee(employee)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit employee"
                          onClick={() => openEdit(employee)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          title={employee.isActive ? "Deactivate" : "Activate"}
                          onClick={() => setConfirmEmployee(employee)}
                          className={`rounded-lg p-2 ${
                            employee.isActive
                              ? "text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                              : "text-gray-400 hover:bg-emerald-50 hover:text-emerald-600"
                          }`}
                        >
                          <Power size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredEmployees.map((employee) => (
              <div
                key={employee.id}
                className="group rounded-2xl border border-gray-100 p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40"
              >
                <div className="flex items-start justify-between">
                  <EmployeeAvatar name={employee.name} />
                  <ActiveBadge active={employee.isActive} />
                </div>

                <h3 className="mt-5 font-bold text-gray-900">
                  {employee.name}
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  {employee.employeeCode}
                </p>

                <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Mail size={14} />
                    <span className="truncate">{employee.email}</span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Building2 size={14} />
                    {employee.department || "No department"}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <BriefcaseBusiness size={14} />
                    {employee.designation || "No designation"}
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <button
                    onClick={() => setSelectedEmployee(employee)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-50 py-3 text-sm font-bold text-gray-700 transition group-hover:bg-indigo-600 group-hover:text-white"
                  >
                    <Eye size={16} />
                    View Profile
                  </button>

                  <button
                    onClick={() => openEdit(employee)}
                    className="rounded-xl border border-gray-200 px-3 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Employee form */}
      <EmployeeFormModal
        open={modalOpen}
        employee={editingEmployee}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        saving={saving}
        error={formError}
      />

      {/* Employee details */}
      <EmployeeDrawer
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onEdit={openEdit}
        onToggle={(employee) => {
          setSelectedEmployee(null);
          setConfirmEmployee(employee);
        }}
      />

      {/* Status confirmation */}
      {confirmEmployee && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                confirmEmployee.isActive
                  ? "bg-rose-50 text-rose-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <Power size={22} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              {confirmEmployee.isActive
                ? "Deactivate employee?"
                : "Activate employee?"}
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to{" "}
              {confirmEmployee.isActive ? "deactivate" : "activate"}{" "}
              <strong>{confirmEmployee.name}</strong>?
            </p>

            <div className="mt-6 flex gap-3">
              <button
                disabled={updatingStatus}
                onClick={() => setConfirmEmployee(null)}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                disabled={updatingStatus}
                onClick={handleToggleStatus}
                className={`flex-1 rounded-xl py-3 text-sm font-bold text-white disabled:opacity-60 ${
                  confirmEmployee.isActive
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {updatingStatus ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
