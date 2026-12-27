"use strict";

const categories = [
  ["Food", "#C6F432"], ["Travel", "#38BDF8"], ["Education", "#F472B6"],
  ["Shopping", "#FB923C"], ["Bills", "#A78BFA"], ["Other", "#2DD4BF"]
];
const $ = id => document.getElementById(id);
const money = new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:2, minimumFractionDigits:0});
const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
};
const key = "spendwise-student-v1";
let state = {budgets:{}, expenses:[]};
let editing = null;
try {
  const saved = JSON.parse(localStorage.getItem(key) || "null");
  if (saved && saved.budgets && Array.isArray(saved.expenses)) state = saved;
} catch { /* Start with an empty dashboard if saved data cannot be read. */ }
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); return true; }
  catch { notify("Browser storage is unavailable. Changes will last only while this page is open."); return false; }
}
function notify(message) { $("message").textContent = message; }
function make(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2,9); }
function round(n) { return Math.round(n * 100) / 100; }
function budgetStatus(spent, budget) {
  if (spent > budget) return "over";
  return budget > 0 && spent / budget >= 0.75 ? "warning" : "normal";
}
function monthRows() { return state.expenses.filter(e => e.date.slice(0,7) === $("month").value); }
function resetForm() {
  editing = null;
  $("expenseForm").reset();
  $("date").value = $("month").value === today().slice(0,7) ? today() : $("month").value + "-01";
  $("formTitle").textContent = "Add an expense";
  $("submit").textContent = "Add expense";
  $("cancel").hidden = true;
}
function render() {
  const rows = monthRows();
  const budget = Number(state.budgets[$("month").value] || 0);
  const spent = round(rows.reduce((sum,e) => sum + Number(e.amount),0));
  const remaining = round(budget - spent);
  const usage = budget > 0 ? spent / budget : 0;
  const status = budgetStatus(spent, budget);
  const pct = budget ? Math.round(usage * 100) : 0;
  $("remaining").closest(".stat").dataset.status = status;
  document.querySelector(".progress-panel").dataset.status = status;
  $("budget").textContent = money.format(budget);
  $("spent").textContent = money.format(spent);
  $("remaining").textContent = money.format(remaining);
  $("count").textContent = rows.length + (rows.length === 1 ? " expense" : " expenses");
  $("balanceNote").textContent = status === "over" ? "Over budget" : status === "warning" ? "Near budget limit" : budget ? "Within budget" : "Set a budget to begin";
  $("percent").textContent = budget ? pct + "%" : "No budget set";
  const barPercent = !budget && spent > 0 ? 100 : Math.min(pct,100);
  $("bar").style.width = barPercent + "%";
  document.querySelector(".track").setAttribute("aria-valuenow", barPercent);
  document.querySelector(".track").setAttribute("aria-valuetext", status === "over" ? "Over budget" : budget ? pct + "% used" : "No budget set");
  $("chartTotal").textContent = money.format(spent);
  let cursor = 0;
  const slices = [];
  $("legend").replaceChildren();
  for (const [name,color] of categories) {
    const total = round(rows.filter(e => e.category === name).reduce((s,e) => s + Number(e.amount),0));
    if (total && spent) {
      const next = cursor + total / spent * 100;
      slices.push(color + " " + cursor + "% " + next + "%");
      cursor = next;
    }
    const item = make("div", undefined, "legend-item");
    const dot = make("span", undefined, "dot");
    dot.style.background = color;
    item.append(dot, make("span",name), make("b",money.format(total)));
    $("legend").append(item);
  }
  $("chart").style.background = slices.length ? "conic-gradient(" + slices.join(",") + ")" : "var(--soft)";
  $("chart").setAttribute("aria-label", "Spending by category. Total " + money.format(spent) + ". See category amounts below.");
  const filtered = rows.filter(e => !$("filter").value || e.category === $("filter").value)
    .sort((a,b) => b.date.localeCompare(a.date));
  const list = $("entries");
  list.replaceChildren();
  if (!filtered.length) {
    const empty = make("div", rows.length ? "No expenses in this category." : "No expenses recorded for this month yet.", "empty");
    if (!rows.length) {
      const sample = make("button", "Try sample expenses", "link");
      sample.type = "button";
      sample.style.display = "block";
      sample.style.marginTop = "8px";
      sample.addEventListener("click", () => {
        const m = $("month").value;
        const examples = [["Campus lunch",150,"Food"],["Bus fare",50,"Travel"],["Textbooks",300,"Education"],["Coffee",80,"Food"]];
        examples.forEach(([description,amount,category],i) => state.expenses.push({id:id(),description,amount,category,date:m+"-0"+(i+1)}));
        if (!state.budgets[m]) state.budgets[m] = 5000;
        $("filter").value = "";
        if (save()) notify("Sample expenses added. You can edit or delete them.");
        render();
      });
      empty.append(sample);
    }
    list.append(empty);
  }
  for (const e of filtered) {
    const row = make("div",undefined,"entry");
    const info = make("div",undefined,"entry-main");
    info.append(make("strong",e.description),make("small",e.category + " · " + e.date));
    const actions = make("div",undefined,"entry-actions");
    const edit = make("button","Edit");
    edit.type = "button";
    edit.addEventListener("click", () => {
      editing = e.id;
      $("description").value = e.description;
      $("amount").value = e.amount;
      $("category").value = e.category;
      $("date").value = e.date;
      $("formTitle").textContent = "Edit expense";
      $("submit").textContent = "Save changes";
      $("cancel").hidden = false;
      $("description").focus();
    });
    const del = make("button","Delete","delete");
    del.type = "button";
    del.addEventListener("click", () => {
      if (!confirm("Delete this expense?")) return;
      state.expenses = state.expenses.filter(x => x.id !== e.id);
      if (editing === e.id) resetForm();
      if (save()) notify("Expense deleted.");
      render();
    });
    actions.append(edit,del);
    row.append(info,make("span",money.format(e.amount),"amount"),actions);
    list.append(row);
  }
}
for (const [name] of categories) {
  $("category").append(new Option(name,name));
  $("filter").append(new Option(name,name));
}
$("month").value = today().slice(0,7);
$("month").addEventListener("change", () => {
  if (!$("month").value) $("month").value = today().slice(0,7);
  resetForm();
  render();
});
$("filter").addEventListener("change", render);
$("expenseForm").addEventListener("submit", event => {
  event.preventDefault();
  const description = $("description").value.trim();
  const amount = round(Number($("amount").value));
  if (!description || !Number.isFinite(amount) || amount <= 0) {
    notify("Enter a description and a positive amount.");
    return;
  }
  const entry = {id:editing || id(), description, amount, category:$("category").value, date:$("date").value};
  const wasEditing = Boolean(editing);
  if (wasEditing) state.expenses = state.expenses.map(e => e.id === editing ? entry : e);
  else state.expenses.push(entry);
  $("month").value = entry.date.slice(0,7);
  $("filter").value = "";
  if (save()) notify(wasEditing ? "Expense updated." : "Expense added.");
  resetForm();
  render();
});
$("cancel").addEventListener("click", resetForm);
$("setBudget").addEventListener("click", () => {
  $("budgetInput").value = state.budgets[$("month").value] || 0;
  $("budgetDialog").showModal();
});
$("closeBudget").addEventListener("click", () => $("budgetDialog").close());
$("budgetForm").addEventListener("submit", event => {
  event.preventDefault();
  state.budgets[$("month").value] = round(Number($("budgetInput").value));
  $("budgetDialog").close();
  if (save()) notify("Budget saved.");
  render();
});
resetForm();
render();
