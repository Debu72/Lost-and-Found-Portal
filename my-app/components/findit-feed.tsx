"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ChevronRight,
  Mail,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ITEM_CATEGORIES,
  type ItemType,
  type LostFoundItem,
} from "@/lib/items";

export function FindItFeed({ userName }: { userName?: string }) {
  const [items, setItems] = useState<LostFoundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "lost" | "found" | "resolved">("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const [reportOpen, setReportOpen] = useState(false);
  const [detailItem, setDetailItem] = useState<LostFoundItem | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Report form state
  const [reportType, setReportType] = useState<ItemType>("lost");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [dateText, setDateText] = useState("");
  const [description, setDescription] = useState("");
  const [contact, setContact] = useState("");
  const [reward, setReward] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const loadDbItems = async () => {
      setLoading(true);
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("items")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          console.warn("Supabase items fetch error:", error.message);
          setItems([]);
        } else if (data) {
          const mapped: LostFoundItem[] = data.map((row) => ({
            id: String(row.id),
            title: row.title || "Reported Item",
            type: row.type === "found" ? "found" : "lost",
            category: row.category || "Other",
            location: row.location || "Campus",
            date: row.item_date || "Recently",
            description: row.description || "",
            contact: row.contact || "",
            reward: row.reward || undefined,
            reporter: row.user_name || "Campus Member",
            status: row.status === "resolved" ? "resolved" : "active",
          }));
          setItems(mapped);
        }
      } catch (err) {
        console.warn("Could not load items from Supabase:", err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    loadDbItems();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setReportOpen(false);
        setDetailItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const counts = useMemo(() => {
    const lost = items.filter((i) => i.type === "lost").length;
    const found = items.filter((i) => i.type === "found").length;
    const resolved = items.filter((i) => i.status === "resolved").length;
    return { all: items.length, lost, found, resolved };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchesQuery =
        q === "" ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === "all" ||
        item.category.toLowerCase() === categoryFilter.toLowerCase();

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "resolved"
          ? item.status === "resolved"
          : item.type === statusFilter);

      return matchesQuery && matchesCategory && matchesStatus;
    });

    return sortOrder === "oldest" ? [...list].reverse() : list;
  }, [items, searchQuery, categoryFilter, statusFilter, sortOrder]);

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !description.trim() || !contact.trim()) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        showToast("Please sign in first to publish a report.", "error");
        setSubmitting(false);
        return;
      }

      const reporter =
        userName ||
        (user.email ? user.email.split("@")[0] : "Campus Member");

      const { data, error } = await supabase
        .from("items")
        .insert([
          {
            title: title.trim(),
            type: reportType,
            category,
            location: location.trim(),
            item_date: dateText.trim() || "Just now",
            description: description.trim(),
            contact: contact.trim(),
            reward: reward.trim() || null,
            user_id: user.id,
            user_name: reporter,
            status: "active",
          },
        ])
        .select()
        .single();

      if (error) {
        showToast(`Could not save report: ${error.message}`, "error");
        setSubmitting(false);
        return;
      }

      if (data) {
        const created: LostFoundItem = {
          id: String(data.id),
          title: data.title,
          type: data.type === "found" ? "found" : "lost",
          category: data.category,
          location: data.location,
          date: data.item_date || "Just now",
          description: data.description,
          contact: data.contact,
          reward: data.reward || undefined,
          reporter: data.user_name || reporter,
          status: data.status === "resolved" ? "resolved" : "active",
        };
        setItems((prev) => [created, ...prev]);
      }

      setReportOpen(false);
      setTitle("");
      setLocation("");
      setDateText("");
      setDescription("");
      setContact("");
      setReward("");
      setStatusFilter("all");
      showToast(`Published ${reportType.toUpperCase()} report to Supabase.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to publish report.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  return (
    <>
      {/* Enterprise Hero Section */}
      <section className="relative overflow-hidden border-b border-border/80">
        <div className="enterprise-grid-bg absolute inset-0 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 sm:pt-16 sm:pb-20">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-bold tracking-wide uppercase mb-6">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Campus Recovery Network
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-[4.5rem] font-extrabold tracking-[-0.035em] leading-[1.04] text-foreground">
              Lost something?
              <span className="block text-muted-foreground mt-1">
                Track and recover it fast.
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed font-medium">
              Welcome{userName ? `, ${userName}` : ""}. Search verified campus reports in real time or log a found item in seconds.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => setReportOpen(true)}
                className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto min-h-[52px] px-7 rounded-2xl text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2.5 shadow-md"
              >
                <Plus className="w-5 h-5" />
                File a New Report
              </button>
              <a
                href="#feed-section"
                className="touch-press surface-card hover:bg-secondary w-full sm:w-auto min-h-[52px] px-7 rounded-2xl text-base sm:text-lg font-bold inline-flex items-center justify-center gap-2"
              >
                Browse Live Feed
                <ArrowDown className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Enterprise KPI Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="surface-card rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Total Reports
              </p>
              <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-foreground">
                {counts.all}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Lost Items
              </p>
              <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-rose-600 dark:text-rose-400">
                {counts.lost}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Found Items
              </p>
              <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-emerald-600 dark:text-emerald-400">
                {counts.found}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Reunited
              </p>
              <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-foreground">
                {counts.resolved}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Feed Workspace */}
      <main
        id="feed-section"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14"
      >
        {/* Command Search & Filter Surface */}
        <div className="surface-card rounded-3xl p-4 sm:p-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-6 relative">
              <Search className="w-5 h-5 text-muted-foreground absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by item name, building, brand, or keyword..."
                className="enterprise-field w-full h-14 pl-12 pr-4 rounded-2xl text-base font-medium"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="enterprise-field w-full h-14 px-4 rounded-2xl text-base font-semibold cursor-pointer"
              >
                <option value="all">All Categories</option>
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | "lost" | "found" | "resolved")
                }
                aria-label="Filter by status"
                className="enterprise-field w-full h-14 px-4 rounded-2xl text-base font-semibold cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="lost">Lost</option>
                <option value="found">Found</option>
              </select>
            </div>

            <div className="lg:col-span-1">
              <button
                type="button"
                onClick={resetFilters}
                title="Reset filters"
                aria-label="Reset filters"
                className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 w-full h-14 rounded-2xl text-base font-bold inline-flex items-center justify-center"
              >
                <SlidersHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-secondary w-full sm:w-auto">
              {(
                [
                  { id: "all", label: `All (${counts.all})` },
                  { id: "lost", label: `Lost (${counts.lost})` },
                  { id: "found", label: `Found (${counts.found})` },
                  { id: "resolved", label: "Reunited" },
                ] as const
              ).map((pill) => {
                const active = statusFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`touch-press min-h-[42px] px-4 rounded-xl text-sm font-bold ${
                      active
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-card"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="sortSelect" className="text-sm font-semibold text-muted-foreground">
                Sort by
              </label>
              <select
                id="sortSelect"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
                className="enterprise-field h-11 px-3.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Reported Belongings
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">
              Live data synced directly from Supabase.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 min-h-[46px] px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Quick Report
          </button>
        </div>

        {/* Items Grid / Loading / Empty State */}
        {loading ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="surface-card rounded-3xl p-6 h-64 animate-pulse" />
            ))}
          </section>
        ) : filteredItems.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.map((item) => {
              const isLost = item.type === "lost";
              const initial = item.reporter.trim().charAt(0).toUpperCase() || "U";
              return (
                <article
                  key={item.id}
                  className="surface-card touch-card rounded-3xl p-6 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isLost
                          ? "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isLost ? "bg-rose-500" : "bg-emerald-500"
                        }`}
                      />
                      {isLost ? "Lost" : "Found"}
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted-foreground bg-secondary px-2.5 py-1 rounded-lg">
                      {item.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold tracking-tight text-foreground leading-snug">
                    {item.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin
                        className={`w-3.5 h-3.5 ${
                          isLost ? "text-rose-500" : "text-emerald-500"
                        }`}
                      />
                      {item.location}
                    </span>
                    <span>{item.date}</span>
                  </div>

                  <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed line-clamp-3">
                    {item.description}
                  </p>

                  <div className="mt-auto pt-5 border-t border-border flex items-center justify-between gap-3 mt-5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-secondary text-foreground text-xs font-bold flex items-center justify-center shrink-0">
                        {initial}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground truncate">
                        {item.reporter} ({isLost ? "Owner" : "Finder"})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailItem(item)}
                      className="touch-press surface-card hover:bg-secondary min-h-[42px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 shrink-0"
                    >
                      {isLost ? "Help Find" : "Details"}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <div className="surface-card rounded-3xl py-16 px-6 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary text-muted-foreground flex items-center justify-center mb-4">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight text-foreground">
              {items.length === 0 ? "No items in database yet" : "No matching reports found"}
            </h3>
            <p className="mt-2 text-base text-muted-foreground max-w-md mx-auto">
              {items.length === 0
                ? "Seed the Supabase items table or file a new report to see items here."
                : "Try clearing your search query or switching category and status filters."}
            </p>
            <button
              type="button"
              onClick={items.length === 0 ? () => setReportOpen(true) : resetFilters}
              className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 mt-6 min-h-[48px] px-6 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              {items.length === 0 ? "File First Report" : "Reset All Filters"}
            </button>
          </div>
        )}
      </main>

      {/* Report Item Modal */}
      {reportOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reportModalLabel"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setReportOpen(false)}
          />
          <div className="min-h-full flex items-center justify-center p-3 sm:p-4">
            <div className="modal-pop surface-card relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl p-5 sm:p-8 shadow-2xl">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2
                    id="reportModalLabel"
                    className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground"
                  >
                    Report an Item
                  </h2>
                  <p className="mt-1 text-sm sm:text-base text-muted-foreground">
                    Publish directly to the campus recovery feed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  aria-label="Close modal"
                  className="touch-press surface-card hover:bg-secondary w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleReportSubmit} className="space-y-5">
                <div>
                  <span className="block text-sm font-bold text-foreground mb-2">
                    Report Type
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setReportType("lost")}
                      className={`touch-press min-h-[52px] px-4 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 border ${
                        reportType === "lost"
                          ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-400"
                          : "bg-secondary border-border text-muted-foreground"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                      I Lost Something
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportType("found")}
                      className={`touch-press min-h-[52px] px-4 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 border ${
                        reportType === "found"
                          ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                          : "bg-secondary border-border text-muted-foreground"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      I Found Something
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label
                      htmlFor="modalItemTitle"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Item Title *
                    </label>
                    <input
                      id="modalItemTitle"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Black Leather Wallet, MacBook Pro"
                      className="enterprise-field w-full h-[52px] px-4 rounded-xl text-base font-medium"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label
                      htmlFor="modalItemCategory"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Category *
                    </label>
                    <select
                      id="modalItemCategory"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="enterprise-field w-full h-[52px] px-3.5 rounded-xl text-base font-semibold cursor-pointer"
                    >
                      {ITEM_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="modalItemLocation"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Location *
                    </label>
                    <input
                      id="modalItemLocation"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Library 2nd Floor"
                      className="enterprise-field w-full h-[52px] px-4 rounded-xl text-base font-medium"
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="modalItemDate"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Date &amp; Time *
                    </label>
                    <input
                      id="modalItemDate"
                      type="text"
                      required
                      value={dateText}
                      onChange={(e) => setDateText(e.target.value)}
                      placeholder="e.g. Today around 2:30 PM"
                      className="enterprise-field w-full h-[52px] px-4 rounded-xl text-base font-medium"
                    />
                  </div>

                  <div className="sm:col-span-12">
                    <label
                      htmlFor="modalItemDesc"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Detailed Description *
                    </label>
                    <textarea
                      id="modalItemDesc"
                      rows={3}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Distinguishing marks, colors, brand, or handover desk..."
                      className="enterprise-field w-full px-4 py-3 rounded-xl text-base font-medium"
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="modalContactEmail"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Contact Email / Phone *
                    </label>
                    <input
                      id="modalContactEmail"
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="name@univ.edu"
                      className="enterprise-field w-full h-[52px] px-4 rounded-xl text-base font-medium"
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label
                      htmlFor="modalReward"
                      className="block text-sm font-bold text-foreground mb-1.5"
                    >
                      Reward / Handover Note
                    </label>
                    <input
                      id="modalReward"
                      type="text"
                      value={reward}
                      onChange={(e) => setReward(e.target.value)}
                      placeholder="Optional note"
                      className="enterprise-field w-full h-[52px] px-4 rounded-xl text-base font-medium"
                    />
                  </div>
                </div>

                <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="touch-press surface-card hover:bg-secondary w-full sm:w-auto min-h-[50px] px-6 rounded-xl text-base font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto min-h-[50px] px-7 rounded-xl text-base font-bold disabled:opacity-60"
                  >
                    {submitting ? "Publishing..." : "Publish Report"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Item Details Modal */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modalDetailTitle"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setDetailItem(null)}
          />
          <div className="min-h-full flex items-center justify-center p-3 sm:p-4">
            <div className="modal-pop surface-card relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl p-5 sm:p-8 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      detailItem.type === "lost"
                        ? "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {detailItem.type.toUpperCase()}
                  </span>
                  <h2
                    id="modalDetailTitle"
                    className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground"
                  >
                    {detailItem.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  aria-label="Close modal"
                  className="touch-press surface-card hover:bg-secondary w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-4">
                <div className="rounded-2xl bg-secondary/70 border border-border p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-foreground mb-2">
                    <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{detailItem.location}</span>
                  </div>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {detailItem.description}
                  </p>
                </div>

                <div className="rounded-2xl bg-secondary/70 border border-border p-4 sm:p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Contact &amp; Handover
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">
                    Reported by:{" "}
                    <strong className="text-foreground font-bold">
                      {detailItem.reporter}
                    </strong>
                  </p>
                  <p className="text-sm font-medium text-muted-foreground mt-1">
                    Contact:{" "}
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                      {detailItem.contact}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">
                  Always conduct handovers in public campus areas such as the Main Library desk or Campus Security Office.
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="touch-press surface-card hover:bg-secondary w-full sm:w-auto min-h-[48px] px-5 rounded-xl text-sm font-bold"
                >
                  Close
                </button>
                <a
                  href={`mailto:${detailItem.contact}?subject=${encodeURIComponent(
                    `Regarding: ${detailItem.title} on FindIt Portal`,
                  )}`}
                  className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto min-h-[48px] px-6 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Reach Out
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Enterprise Toast */}
      {toast && (
        <div className="fixed bottom-20 sm:bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-[60] sm:max-w-sm sm:w-full">
          <div className="modal-pop surface-card rounded-2xl px-4 py-3.5 shadow-xl flex items-center gap-3 text-sm font-semibold text-foreground">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                toast.type === "error" ? "bg-rose-500" : "bg-emerald-500"
              }`}
            />
            <span className="flex-1 leading-snug">{toast.message}</span>
          </div>
        </div>
      )}
    </>
  );
}
