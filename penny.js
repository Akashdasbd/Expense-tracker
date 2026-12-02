const STORAGE_KEY = "penny-expenses:v1";

const CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Utilities",
  "Health",
  "Entertainment",
  "Shopping",
  "Other"
];

const CATEGORY_VAR = {
  Food: "--cat-food",
  Transport: "--cat-transport",
  Housing: "--cat-housing",
  Utilities: "--cat-utilities",
  Health: "--cat-health",
  Entertainment: "--cat-entertainment",
  Shopping: "--cat-shopping",
  Other: "--cat-other"
};

const state = {
  expenses: [],
  filters: { category: "", from: "", to: "", min: "", max: "", search: "" },
  editingId: null
};

const el = {
  addButton: document.getElementById("add-expense"),
  emptyAddButton: document.getElementById("empty-add"),
  exportCsv: document.getElementById("export-csv"),
  storageWarning: document.getElementById("storage-warning"),
  filterCategory: document.getElementById("filter-category"),
  filterFrom: document.getElementById("filter-from"),
  filterTo: document.getElementById("filter-to"),
  filterMin: document.getElementById("filter-min"),
  filterMax: document.getElementById("filter-max"),
  filterSearch: document.getElementById("filter-search"),
  resultsBar: document.getElementById("results-bar"),
  resultsCount: document.getElementById("results-count"),
  clearFilters: document.getElementById("clear-filters"),
  noResultsClear: document.getElementById("no-results-clear"),
  table: document.getElementById("ledger-table"),
  body: document.getElementById("ledger-body"),
  emptyState: document.getElementById("empty-state"),
  noResults: document.getElementById("no-results"),
  summaryPeriod: document.getElementById("summary-period"),
  totalSpent: document.getElementById("total-spent"),
  totalMeta: document.getElementById("total-meta"),
  txCount: document.getElementById("tx-count"),
  avgDay: document.getElementById("avg-day"),
  topCategory: document.getElementById("top-category"),
  topCategoryMeta: document.getElementById("top-category-meta"),
  donutCanvas: document.getElementById("donut-chart"),
  donutBox: document.getElementById("donut-box"),
  donutEmpty: document.getElementById("donut-empty"),
  donutLegend: document.getElementById("donut-legend"),
  barCanvas: document.getElementById("bar-chart"),
  barBox: document.getElementById("bar-box"),
  barEmpty: document.getElementById("bar-empty"),
  dialog: document.getElementById("expense-dialog"),
  dialogTitle: document.getElementById("dialog-title"),
  form: document.getElementById("expense-form"),
  date: document.getElementById("exp-date"),
  amount: document.getElementById("exp-amount"),
  category: document.getElementById("exp-category"),
  description: document.getElementById("exp-description"),
  cancelDialog: document.getElementById("cancel-dialog"),
  saveExpense: document.getElementById("save-expense"),
  toast: document.getElementById("toast"),
  toastText: document.getElementById("toast-text"),
  toastUndo: document.getElementById("toast-undo"),
  announcer: document.getElementById("announcer"),
  errorDate: document.getElementById("error-date"),
  errorAmount: document.getElementById("error-amount"),
  errorCategory: document.getElementById("error-category"),
  errorDescription: document.getElementById("error-description")
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD"
});

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

const monthFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric"
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let lastFocus = null;
let focusAfterClose = null;
let undoRecord = null;
let toastTimer = 0;
let donutChart = null;
let barChart = null;

function readToken(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function isoFromTime(time) {
  const date = new Date(time);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return "e-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function parseAmount(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatAmount(value) {
  return money.format(parseAmount(value));
}

function formatDate(iso) {
  if (!iso) return "";
  return shortDate.format(new Date(iso + "T12:00:00"));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

function announce(message) {
  el.announcer.textContent = "";
  window.setTimeout(() => {
    el.announcer.textContent = message;
  }, 30);
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        id: String(item.id || createId()),
        date: String(item.date || todayISO()),
        category: CATEGORIES.includes(item.category) ? item.category : "Other",
        amount: Math.max(0, parseAmount(item.amount)),
        description: String(item.description || "").slice(0, 80),
        createdAt: Number(item.createdAt) || Date.now()
      }));
  } catch (error) {
    el.storageWarning.hidden = false;
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.expenses));
    el.storageWarning.hidden = true;
    return true;
  } catch (error) {
    el.storageWarning.hidden = false;
    return false;
  }
}

function hasActiveFilters() {
  const { category, from, to, min, max, search } = state.filters;
  return Boolean(category || from || to || min !== "" || max !== "" || search.trim());
}

function parseBound(value) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getFiltered() {
  const { category, from, to, min, max, search } = state.filters;
  const minValue = parseBound(min);
  const maxValue = parseBound(max);
  const query = search.trim().toLowerCase();

  return state.expenses
    .filter((expense) => {
      if (category && expense.category !== category) return false;
      if (from && expense.date < from) return false;
      if (to && expense.date > to) return false;
      if (minValue !== null && expense.amount < minValue) return false;
      if (maxValue !== null && expense.amount > maxValue) return false;
      if (query && !expense.description.toLowerCase().includes(query)) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
}

function spanDays(expenses) {
  if (!expenses.length) return 1;
  const dates = expenses.map((expense) => expense.date).sort();
  const first = new Date(dates[0] + "T12:00:00");
  const last = new Date(dates[dates.length - 1] + "T12:00:00");
  return Math.max(1, Math.round((last - first) / 86400000) + 1);
}

function summarize(expenses) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const byCategory = new Map();

  expenses.forEach((expense) => {
    const current = byCategory.get(expense.category) || { total: 0, count: 0 };
    current.total += expense.amount;
    current.count += 1;
    byCategory.set(expense.category, current);
  });

  const categories = Array.from(byCategory, ([name, stats]) => ({
    name,
    total: stats.total,
    count: stats.count,
    share: total > 0 ? stats.total / total : 0
  })).sort((a, b) => b.total - a.total);

  const days = spanDays(expenses);

  return {
    total,
    count: expenses.length,
    days,
    dailyAverage: days ? total / days : 0,
    categories,
    categoryCount: categories.length,
    top: categories[0] || null
  };
}

function renderLedger() {
  const filtered = getFiltered();
  const filtersActive = hasActiveFilters();

  const showEmpty = state.expenses.length === 0;
  el.resultsBar.hidden = !filtersActive || showEmpty;
  el.resultsCount.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "expense" : "expenses"} of ${state.expenses.length}`;
  const showNoResults = !showEmpty && filtered.length === 0 && filtersActive;
  const showTable = !showEmpty && !showNoResults;

  el.table.hidden = !showTable;
  el.emptyState.hidden = !showEmpty;
  el.noResults.hidden = !showNoResults;

  el.body.innerHTML = filtered.map((expense) => {
    const variable = CATEGORY_VAR[expense.category] || "--cat-other";
    return `
      <tr data-id="${escapeHtml(expense.id)}">
        <td class="cell-date"><time datetime="${escapeHtml(expense.date)}">${escapeHtml(formatDate(expense.date))}</time></td>
        <td class="cell-category">
          <span class="category-tag" style="--dot: var(${variable})">${escapeHtml(expense.category)}</span>
        </td>
        <td class="cell-description" title="${escapeHtml(expense.description)}">${escapeHtml(expense.description)}</td>
        <td class="cell-amount">${escapeHtml(formatAmount(expense.amount))}</td>
        <td class="cell-actions">
          <div class="row-actions">
            <button type="button" class="icon-btn" data-action="edit" data-id="${escapeHtml(expense.id)}" aria-label="Edit ${escapeHtml(expense.description)}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M14.5 5.5 18.5 9.5"/></svg>
            </button>
            <button type="button" class="icon-btn icon-btn--danger" data-action="delete" data-id="${escapeHtml(expense.id)}" aria-label="Delete ${escapeHtml(expense.description)}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
  }).join("");

  return filtered;
}

function renderSummary(filtered) {
  const summary = summarize(filtered);

  el.totalSpent.textContent = formatAmount(summary.total);
  el.txCount.textContent = String(summary.count);
  el.avgDay.textContent = formatAmount(summary.dailyAverage);

  const filtersActive = hasActiveFilters();
  el.summaryPeriod.textContent = filtersActive ? "Filtered view" : "All time";

  if (summary.count === 0) {
    el.totalMeta.textContent = state.expenses.length === 0 ? "Nothing recorded yet" : "Nothing matches these filters";
  } else if (summary.categoryCount === 1) {
    el.totalMeta.textContent = `${summary.count} ${summary.count === 1 ? "expense" : "expenses"} in one category`;
  } else {
    el.totalMeta.textContent = `${summary.count} ${summary.count === 1 ? "expense" : "expenses"} across ${summary.categoryCount} categories`;
  }

  if (summary.top) {
    el.topCategory.textContent = summary.top.name;
    el.topCategoryMeta.textContent = `${formatAmount(summary.top.total)} total, ${Math.round(summary.top.share * 100)}% of spend`;
  } else {
    el.topCategory.textContent = "None yet";
    el.topCategoryMeta.textContent = "Your biggest spending area";
  }

  renderDonutLegend(summary);
  renderCharts(filtered, summary);
}

function renderDonutLegend(summary) {
  if (!summary.categories.length) {
    el.donutLegend.innerHTML = "";
    return;
  }

  el.donutLegend.innerHTML = summary.categories.map((category) => {
    const variable = CATEGORY_VAR[category.name] || "--cat-other";
    const percent = Math.round(category.share * 100);
    return `
      <li>
        <span class="legend-label" style="--dot: var(${variable})">
          <i aria-hidden="true"></i>
          <span class="legend-name">${escapeHtml(category.name)}</span>
        </span>
        <span class="legend-share">${percent}%</span>
        <span class="legend-value">${escapeHtml(formatAmount(category.total))}</span>
      </li>`;
  }).join("");
}

function groupOverTime(expenses) {
  if (!expenses.length) return [];

  const dates = expenses.map((expense) => expense.date).sort();
  const first = new Date(dates[0] + "T12:00:00");
  const last = new Date(dates[dates.length - 1] + "T12:00:00");
  const span = Math.round((last - first) / 86400000);

  const buckets = new Map();

  if (span > 62) {
    expenses.forEach((expense) => {
      const date = new Date(expense.date + "T12:00:00");
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const bucket = buckets.get(key) || { label: monthFormat.format(date), total: 0, sort: key };
      bucket.total += expense.amount;
      buckets.set(key, bucket);
    });
    return Array.from(buckets.values())
      .sort((a, b) => a.sort.localeCompare(b.sort))
      .map((bucket) => ({ label: bucket.label, total: bucket.total }));
  }

  for (let offset = 0; offset <= span; offset += 1) {
    const date = new Date(first);
    date.setDate(first.getDate() + offset);
    const key = isoFromTime(date.getTime());
    buckets.set(key, {
      label: shortDate.format(date).replace(/, \d{4}$/, ""),
      total: 0
    });
  }

  expenses.forEach((expense) => {
    const bucket = buckets.get(expense.date);
    if (bucket) bucket.total += expense.amount;
  });

  return Array.from(buckets.values());
}

function renderCharts(filtered, summary) {
  if (typeof Chart === "undefined") return;

  const accent = readToken("--accent");
  const accentStrong = readToken("--accent-strong");
  const line = readToken("--line");
  const surface = readToken("--surface");
  const muted = readToken("--muted");
  const ink = readToken("--ink");
  const animated = !reduceMotion.matches;

  Chart.defaults.font.family = readToken("--font-sans") || "system-ui, sans-serif";
  Chart.defaults.color = muted;

  const donutHasData = summary.categories.length > 0;
  el.donutCanvas.hidden = !donutHasData;
  el.donutEmpty.hidden = donutHasData;
  el.donutBox.classList.toggle("is-empty", !donutHasData);
  el.donutCanvas.setAttribute(
    "aria-label",
    donutHasData
      ? `Spending by category. ${summary.categories.map((category) => `${category.name} ${money.format(category.total)}, ${Math.round(category.share * 100)} percent`).join("; ")}.`
      : "Spending by category. No data."
  );

  if (!donutHasData) {
    if (donutChart) {
      donutChart.destroy();
      donutChart = null;
    }
  } else {
    const donutLabels = summary.categories.map((category) => category.name);
    const donutValues = summary.categories.map((category) => category.total);
    const donutColors = summary.categories.map((category) =>
      readToken(CATEGORY_VAR[category.name] || "--cat-other")
    );

    if (donutChart) {
      donutChart.data.labels = donutLabels;
      donutChart.data.datasets[0].data = donutValues;
      donutChart.data.datasets[0].backgroundColor = donutColors;
      donutChart.options.animation = animated;
      donutChart.update();
    } else {
      donutChart = new Chart(el.donutCanvas, {
        type: "doughnut",
        data: {
          labels: donutLabels,
          datasets: [{
            data: donutValues,
            backgroundColor: donutColors,
            borderColor: surface,
            borderWidth: 2,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: animated,
          cutout: "68%",
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: ink,
              titleColor: surface,
              bodyColor: surface,
              padding: 10,
              displayColors: false,
              callbacks: {
                label: (context) => money.format(context.raw)
              }
            }
          }
        }
      });
    }
  }

  const buckets = groupOverTime(filtered);
  const barHasData = buckets.length > 0;
  el.barCanvas.hidden = !barHasData;
  el.barEmpty.hidden = barHasData;
  el.barBox.classList.toggle("is-empty", !barHasData);

  const bucketTotal = buckets.reduce((sum, bucket) => sum + bucket.total, 0);
  el.barCanvas.setAttribute(
    "aria-label",
    barHasData
      ? `Spending over time, ${buckets.length} ${buckets.length === 1 ? "period" : "periods"}, ${money.format(bucketTotal)} in total.`
      : "Spending over time. No data."
  );

  if (!barHasData) {
    if (barChart) {
      barChart.destroy();
      barChart = null;
    }
    return;
  }

  const labels = buckets.map((bucket) => bucket.label);
  const values = buckets.map((bucket) => bucket.total);

  if (barChart) {
    barChart.data.labels = labels;
    barChart.data.datasets[0].data = values;
    barChart.data.datasets[0].backgroundColor = accent;
    barChart.data.datasets[0].hoverBackgroundColor = accentStrong;
    barChart.options.animation = animated;
    barChart.options.scales.x.ticks.color = muted;
    barChart.options.scales.y.ticks.color = muted;
    barChart.options.scales.y.grid.color = line;
    barChart.options.plugins.tooltip.backgroundColor = ink;
    barChart.update();
  } else {
    barChart = new Chart(el.barCanvas, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: accent,
          hoverBackgroundColor: accentStrong,
          borderRadius: 2,
          maxBarThickness: 18
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: animated,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: ink,
            titleColor: surface,
            bodyColor: surface,
            padding: 10,
            displayColors: false,
            callbacks: {
              label: (context) => money.format(context.raw)
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: line },
            ticks: {
              color: muted,
              maxTicksLimit: 6,
              maxRotation: 0,
              autoSkip: true
            }
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: line },
            ticks: {
              color: muted,
              maxTicksLimit: 4,
              callback: (value) => money.format(value)
            }
          }
        }
      }
    });
  }
}

function render() {
  const filtered = renderLedger();
  renderSummary(filtered);
  el.exportCsv.disabled = state.expenses.length === 0;
}

function setFieldError(field, messageEl, message) {
  if (message) {
    field.setAttribute("aria-invalid", "true");
    messageEl.textContent = message;
    messageEl.hidden = false;
  } else {
    field.removeAttribute("aria-invalid");
    messageEl.textContent = "";
    messageEl.hidden = true;
  }
}

function clearErrors() {
  setFieldError(el.date, el.errorDate, "");
  setFieldError(el.amount, el.errorAmount, "");
  setFieldError(el.category, el.errorCategory, "");
  setFieldError(el.description, el.errorDescription, "");
}

function validate() {
  let valid = true;

  if (!el.date.value) {
    setFieldError(el.date, el.errorDate, "Choose a date.");
    valid = false;
  } else {
    setFieldError(el.date, el.errorDate, "");
  }

  const amount = parseAmount(el.amount.value);
  if (!el.amount.value || amount <= 0) {
    setFieldError(el.amount, el.errorAmount, "Enter an amount greater than zero.");
    valid = false;
  } else {
    setFieldError(el.amount, el.errorAmount, "");
  }

  if (!el.category.value) {
    setFieldError(el.category, el.errorCategory, "Choose a category.");
    valid = false;
  } else {
    setFieldError(el.category, el.errorCategory, "");
  }

  if (!el.description.value.trim()) {
    setFieldError(el.description, el.errorDescription, "Add a short description.");
    valid = false;
  } else {
    setFieldError(el.description, el.errorDescription, "");
  }

  return valid;
}

function openDialog(expense) {
  state.editingId = expense ? expense.id : null;
  lastFocus = document.activeElement;
  focusAfterClose = null;

  el.form.reset();
  clearErrors();

  el.dialogTitle.textContent = expense ? "Edit expense" : "Add an expense";
  el.saveExpense.textContent = expense ? "Save changes" : "Save expense";
  el.date.value = expense ? expense.date : todayISO();
  el.amount.value = expense ? String(expense.amount) : "";
  el.category.value = expense ? expense.category : "";
  el.description.value = expense ? expense.description : "";

  el.dialog.showModal();
  el.description.focus();
  el.description.select();
}

function closeDialog() {
  el.dialog.close();
}

function handleSubmit(event) {
  event.preventDefault();
  if (!validate()) {
    const invalid = el.form.querySelector('[aria-invalid="true"]');
    if (invalid) invalid.focus();
    return;
  }

  const entry = {
    id: state.editingId || createId(),
    date: el.date.value,
    category: el.category.value,
    amount: parseAmount(el.amount.value),
    description: el.description.value.trim().slice(0, 80),
    createdAt: state.editingId
      ? (state.expenses.find((expense) => expense.id === state.editingId) || {}).createdAt || Date.now()
      : Date.now()
  };

  const isEdit = Boolean(state.editingId);

  if (isEdit) {
    state.expenses = state.expenses.map((expense) =>
      expense.id === entry.id ? entry : expense
    );
  } else {
    state.expenses = state.expenses.concat(entry);
  }

  save();
  render();

  if (isEdit) {
    focusAfterClose = el.body.querySelector(`[data-action="edit"][data-id="${entry.id}"]`);
  }

  closeDialog();
  announce(isEdit ? "Expense updated." : "Expense added.");
}

function deleteExpense(id) {
  const index = state.expenses.findIndex((expense) => expense.id === id);
  if (index === -1) return;

  const removed = state.expenses[index];
  state.expenses = state.expenses.filter((expense) => expense.id !== id);
  save();
  render();
  showUndoToast(removed, index);
  announce(`Expense "${removed.description}" deleted. Use the Undo button or Control Z to restore it.`);
}

function showUndoToast(expense, index) {
  window.clearTimeout(toastTimer);
  undoRecord = { expense, index };

  el.toastText.textContent = `Deleted "${expense.description}". Control Z to undo.`;
  el.toast.classList.add("is-visible");
  startToastTimer();
}

function startToastTimer() {
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    hideToast();
  }, 6000);
}

function hideToast() {
  const toastHadFocus = el.toast.contains(document.activeElement);
  window.clearTimeout(toastTimer);
  el.toast.classList.remove("is-visible");
  undoRecord = null;
  if (toastHadFocus) {
    el.addButton.focus({ preventScroll: true });
  }
}

function undoDelete() {
  if (!undoRecord) return;

  const { expense, index } = undoRecord;
  const next = state.expenses.slice();
  next.splice(Math.min(index, next.length), 0, expense);
  state.expenses = next;
  save();
  hideToast();
  render();
  announce("Expense restored.");
}

function exportCsv() {
  const rows = getFiltered().map((expense) => [
    expense.date,
    expense.category,
    expense.description,
    expense.amount.toFixed(2)
  ]);

  if (!rows.length) return;

  const csv = [["Date", "Category", "Description", "Amount"], ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "penny-expenses.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  announce(`Exported ${rows.length} ${rows.length === 1 ? "expense" : "expenses"} to CSV.`);
}

function renderCategoryOptions() {
  el.filterCategory.innerHTML = '<option value="">All categories</option>' +
    CATEGORIES.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("");

  el.category.innerHTML = '<option value="" disabled>Choose a category</option>' +
    CATEGORIES.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("");
}

function syncFiltersFromInputs() {
  state.filters = {
    category: el.filterCategory.value,
    from: el.filterFrom.value,
    to: el.filterTo.value,
    min: el.filterMin.value,
    max: el.filterMax.value,
    search: el.filterSearch.value
  };
}

function resetFilters() {
  el.filterCategory.value = "";
  el.filterFrom.value = "";
  el.filterTo.value = "";
  el.filterMin.value = "";
  el.filterMax.value = "";
  el.filterSearch.value = "";
  syncFiltersFromInputs();
  render();
}

function handleTableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.getAttribute("data-id");
  if (button.getAttribute("data-action") === "edit") {
    const expense = state.expenses.find((item) => item.id === id);
    if (expense) openDialog(expense);
  } else {
    deleteExpense(id);
  }
}

function attachEvents() {
  el.addButton.addEventListener("click", () => openDialog(null));
  el.emptyAddButton.addEventListener("click", () => openDialog(null));
  el.exportCsv.addEventListener("click", exportCsv);
  el.cancelDialog.addEventListener("click", closeDialog);
  el.form.addEventListener("submit", handleSubmit);

  el.dialog.addEventListener("close", () => {
    state.editingId = null;
    const target = focusAfterClose || lastFocus;
    if (target && target.isConnected && typeof target.focus === "function") {
      target.focus({ preventScroll: true });
    } else {
      el.addButton.focus({ preventScroll: true });
    }
    lastFocus = null;
    focusAfterClose = null;
  });

  el.dialog.addEventListener("cancel", () => {
    state.editingId = null;
  });

  [el.filterCategory, el.filterFrom, el.filterTo, el.filterMin, el.filterMax, el.filterSearch].forEach((input) => {
    input.addEventListener("input", () => {
      syncFiltersFromInputs();
      render();
    });
    input.addEventListener("change", () => {
      syncFiltersFromInputs();
      render();
    });
  });

  el.clearFilters.addEventListener("click", resetFilters);
  el.noResultsClear.addEventListener("click", resetFilters);

  el.body.addEventListener("click", handleTableClick);
  el.toastUndo.addEventListener("click", undoDelete);

  el.toast.addEventListener("pointerenter", () => window.clearTimeout(toastTimer));
  el.toast.addEventListener("pointerleave", () => {
    if (undoRecord) startToastTimer();
  });
  el.toast.addEventListener("focusin", () => window.clearTimeout(toastTimer));
  el.toast.addEventListener("focusout", (event) => {
    if (undoRecord && !el.toast.contains(event.relatedTarget)) startToastTimer();
  });

  reduceMotion.addEventListener("change", render);

  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const typing = active && (active.tagName === "INPUT" || active.tagName === "SELECT" || active.tagName === "TEXTAREA");

    const isUndo = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === "z";
    if (isUndo && undoRecord && !el.dialog.open && !typing) {
      event.preventDefault();
      undoDelete();
      return;
    }

    if (event.key === "Escape" && !el.dialog.open && el.toast.classList.contains("is-visible")) {
      hideToast();
    }
  });
}

function init() {
  renderCategoryOptions();
  state.expenses = load();

  if (typeof Chart === "undefined") {
    el.donutEmpty.textContent = "Charts need a network connection to load.";
    el.barEmpty.textContent = "Charts need a network connection to load.";
  }

  attachEvents();
  render();
}

init();
