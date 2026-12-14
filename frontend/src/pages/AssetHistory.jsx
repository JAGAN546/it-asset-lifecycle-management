
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  History,
  Laptop,
  UserRound,
  CalendarDays,
  ArrowRight,
  ArrowDown,
  Filter,
  X,
  Eye,
  Clock3,
  CheckCircle2,
  Wrench,
  Package,
  RotateCcw,
  Archive,
  CircleDot,
  FileText,
} from "lucide-react";
import api from "../services/api";

const eventConfig = {
  CREATED: {
    label: "Asset Created",
    icon: Package,
    color: "bg-indigo-100 text-indigo-700",
    dot: "bg-indigo-500",
  },
  ASSIGNED: {
    label: "Asset Assigned",
    icon: UserRound,
    color: "bg-sky-100 text-sky-700",
    dot: "bg-sky-500",
  },
  RETURNED: {
    label: "Asset Returned",
    icon: RotateCcw,
    color: "bg-violet-100 text-violet-700",
    dot: "bg-violet-500",
  },
  MAINTENANCE_CREATED: {
    label: "Maintenance Started",
    icon: Wrench,
    color: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  MAINTENANCE_COMPLETED: {
    label: "Maintenance Completed",
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
  },
  RETIRED: {
    label: "Asset Retired",
    icon: Archive,
    color: "bg-rose-100 text-rose-700",
    dot: "bg-rose-500",
  },
};

function getEventConfig(eventType) {
  const normalized = (eventType || "").toUpperCase();

  if (eventConfig[normalized]) return eventConfig[normalized];

  if (normalized.includes("MAINTENANCE")) {
    return {
      label: normalized.replaceAll("_", " "),
      icon: Wrench,
      color: "bg-amber-100 text-amber-700",
      dot: "bg-amber-500",
    };
  }

  if (normalized.includes("ASSIGN")) {
    return {
      label: normalized.replaceAll("_", " "),
      icon: UserRound,
      color: "bg-sky-100 text-sky-700",
      dot: "bg-sky-500",
    };
  }

  if (normalized.includes("RETURN")) {
    return {
      label: normalized.replaceAll("_", " "),
      icon: RotateCcw,
      color: "bg-violet-100 text-violet-700",
      dot: "bg-violet-500",
    };
  }

  if (normalized.includes("RETIR")) {
    return {
      label: normalized.replaceAll("_", " "),
      icon: Archive,
      color: "bg-rose-100 text-rose-700",
      dot: "bg-rose-500",
    };
  }

  return {
    label: normalized.replaceAll("_", " ") || "Asset Event",
    icon: CircleDot,
    color: "bg-gray-100 text-gray-700",
    dot: "bg-gray-400",
  };
}

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusPill({ status }) {
  if (!status) return <span className="text-gray-400">—</span>;

  const styles = {
    AVAILABLE: "bg-emerald-50 text-emerald-700",
    ASSIGNED: "bg-sky-50 text-sky-700",
    RETURNED: "bg-violet-50 text-violet-700",
    IN_REPAIR: "bg-amber-50 text-amber-700",
    RETIRED: "bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function EventDetailsModal({ event, onClose }) {
  if (!event) return null;

  const config = getEventConfig(event.eventType);
  const Icon = config.icon;

  const details = [
    ["Event ID", `#${event.id}`],
    ["Asset ID", event.assetId],
    ["Asset Code", event.assetCode],
    ["Asset Name", event.assetName],
    ["Event Type", config.label],
    ["Employee", event.employeeName || "Not associated"],
    ["Employee ID", event.employeeId || "—"],
    ["Previous Status", event.previousStatus],
    ["New Status", event.newStatus],
    ["Date and Time", formatDateTime(event.createdAt)],
  ];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Audit Information
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Event Details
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
          <div className="rounded-2xl bg-gray-50 p-5">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.color}`}>
              <Icon size={23} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              {config.label}
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              {formatDateTime(event.createdAt)}
            </p>

            <p className="mt-4 text-sm leading-6 text-gray-600">
              {event.description || "No additional description provided."}
            </p>
          </div>

          <h3 className="mb-3 mt-6 text-sm font-bold text-gray-900">
            Event Information
          </h3>

          <div className="divide-y divide-gray-100">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span className="text-sm text-gray-500">{label}</span>
                <span className="break-all text-right text-sm font-semibold text-gray-800">
                  {value ?? "—"}
                </span>
              </div>
            ))}
          </div>

          {(event.previousStatus || event.newStatus) && (
            <div className="mt-5 rounded-2xl border border-gray-100 p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                Status Transition
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <StatusPill status={event.previousStatus} />
                <ArrowRight size={17} className="text-gray-400" />
                <StatusPill status={event.newStatus} />
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 p-5">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-gray-900 py-3 text-sm font-bold text-white hover:bg-gray-800"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

function TimelineEvent({ event, onView }) {
  const config = getEventConfig(event.eventType);
  const Icon = config.icon;

  return (
    <div className="relative flex gap-4 pb-7 last:pb-0">
      <div className="relative flex flex-col items-center">
        <div className={`z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${config.color}`}>
          <Icon size={19} />
        </div>

        <div className="absolute top-12 h-full w-px bg-gray-200 last:hidden" />
      </div>

      <div className="min-w-0 flex-1 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">
                {config.label}
              </h3>
              <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-bold text-gray-500">
                EVENT #{event.id}
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-500">
              {event.assetName} · {event.assetCode}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 text-xs text-gray-400">
            <Clock3 size={14} />
            {formatDateTime(event.createdAt)}
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-gray-600">
          {event.description || "No description available."}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {event.employeeName && (
            <span className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700">
              <UserRound size={13} />
              {event.employeeName}
            </span>
          )}

          {event.previousStatus && (
            <span className="flex items-center gap-2 text-xs text-gray-500">
              <StatusPill status={event.previousStatus} />
              <ArrowRight size={13} />
              <StatusPill status={event.newStatus} />
            </span>
          )}

          <button
            onClick={() => onView(event)}
            className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
          >
            <Eye size={14} />
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AssetHistory() {
  const [events, setEvents] = useState([]);
  const [assets, setAssets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [assetFilter, setAssetFilter] = useState("ALL");
  const [eventFilter, setEventFilter] = useState("ALL");

  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const [eventsResponse, assetsResponse] = await Promise.all([
        api.get("/asset-events"),
        api.get("/assets"),
      ]);

      const eventData = Array.isArray(eventsResponse.data)
        ? eventsResponse.data
        : [];

      setEvents(
        [...eventData].sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        )
      );

      setAssets(
        Array.isArray(assetsResponse.data)
          ? assetsResponse.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load asset history. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const eventTypes = useMemo(
    () => [...new Set(events.map((event) => event.eventType).filter(Boolean))],
    [events]
  );

  const filteredEvents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return events.filter((event) => {
      const searchableValues = [
        event.assetCode,
        event.assetName,
        event.eventType,
        event.description,
        event.employeeName,
        event.previousStatus,
        event.newStatus,
      ];

      const matchesSearch = searchableValues.some((value) =>
        (value || "").toLowerCase().includes(query)
      );

      const matchesAsset =
        assetFilter === "ALL" ||
        String(event.assetId) === String(assetFilter);

      const matchesEvent =
        eventFilter === "ALL" || event.eventType === eventFilter;

      return matchesSearch && matchesAsset && matchesEvent;
    });
  }, [events, search, assetFilter, eventFilter]);

  const uniqueAssets = new Set(events.map((event) => event.assetId)).size;

  const todayEvents = events.filter((event) => {
    const date = new Date(event.createdAt);
    const today = new Date();

    return (
      !Number.isNaN(date.getTime()) &&
      date.toDateString() === today.toDateString()
    );
  }).length;

  const resetFilters = () => {
    setSearch("");
    setAssetFilter("ALL");
    setEventFilter("ALL");
  };

  return (
    <div className="space-y-7">
      {/* Page header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            <History size={15} />
            Audit & Lifecycle Tracking
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Asset History
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Track every important event throughout your asset lifecycle.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600"
        >
          <RefreshCw size={17} />
          Refresh History
        </button>
      </section>

      {/* Intro banner */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-[#172554] via-[#312E81] to-[#4F46E5] p-6 text-white shadow-lg shadow-indigo-100 md:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-200">
              <Activity size={15} />
              Lifecycle Intelligence
            </div>

            <h2 className="mt-3 text-2xl font-bold">
              Every asset has a story.
            </h2>

            <p className="mt-2 text-sm leading-6 text-indigo-100">
              Review asset registrations, assignments, returns, maintenance
              and retirement events from one centralized timeline.
            </p>
          </div>

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/10 bg-white/10">
            <History size={37} />
          </div>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              Total Events
            </span>
            <span className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <Activity size={20} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {events.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Recorded lifecycle activities
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              Assets with History
            </span>
            <span className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
              <Laptop size={20} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {uniqueAssets}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Unique assets with recorded events
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              Events Today
            </span>
            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <CalendarDays size={20} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-bold text-gray-900">
            {todayEvents}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Activities recorded today
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Lifecycle Timeline
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Browse and inspect asset activity records.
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
                placeholder="Search history..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <select
              value={assetFilter}
              onChange={(e) => setAssetFilter(e.target.value)}
              className="max-w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Assets</option>
              {assets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.assetCode} — {asset.assetName}
                </option>
              ))}
            </select>

            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-indigo-400"
            >
              <option value="ALL">All Event Types</option>
              {eventTypes.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <button
              onClick={resetFilters}
              className="rounded-xl border border-gray-200 p-2.5 text-gray-500 hover:bg-gray-50"
              title="Reset filters"
            >
              <Filter size={17} />
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-500">
            Showing{" "}
            <span className="font-bold text-gray-800">
              {filteredEvents.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-gray-800">{events.length}</span>{" "}
            events
          </p>

          {(search || assetFilter !== "ALL" || eventFilter !== "ALL") && (
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Timeline */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
        {loading ? (
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex gap-4">
                <div className="h-11 w-11 animate-pulse rounded-2xl bg-gray-100" />
                <div className="flex-1 space-y-3 rounded-2xl bg-gray-50 p-5">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-gray-200" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <Activity className="mx-auto text-rose-500" size={38} />
            <h3 className="mt-4 font-bold text-gray-800">
              Unable to load asset history
            </h3>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={fetchHistory}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-14 text-center">
            <History className="mx-auto text-gray-300" size={42} />
            <h3 className="mt-4 font-bold text-gray-800">
              No history events found
            </h3>
            <p className="mt-2 text-sm text-gray-400">
              There are no events matching your current filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-4 text-sm font-semibold text-indigo-600"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Latest Activity First
                </span>
              </div>
              <span className="text-xs text-gray-400">
                {filteredEvents.length} records
              </span>
            </div>

            <div>
              {filteredEvents.map((event) => (
                <TimelineEvent
                  key={event.id}
                  event={event}
                  onView={setSelectedEvent}
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Event details */}
      <EventDetailsModal
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
