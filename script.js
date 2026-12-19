// ================= 1. DATA =================

// Chart of Accounts: 100s Assets, 200s Liabilities, 300s Equity, 400s Income, 500s Expenses
let accounts = [
  { no: 101, name: "Cash", normal: "debit" },
  { no: 102, name: "Accounts Receivable", normal: "debit" },
  { no: 103, name: "Merchandise Inventory", normal: "debit" },
  { no: 104, name: "Supplies", normal: "debit" },
  { no: 105, name: "Store Equipment", normal: "debit" },
  { no: 201, name: "Accounts Payable", normal: "credit" },
  { no: 202, name: "Notes Payable", normal: "credit" },
  { no: 301, name: "Owner's Capital", normal: "credit" },
  { no: 302, name: "Owner's Drawings", normal: "debit" },
  { no: 401, name: "Sales Revenue", normal: "credit" },
  { no: 402, name: "Sales Discounts", normal: "debit" },
  { no: 403, name: "Sales Returns and Allowances", normal: "debit" },
  { no: 501, name: "Cost of Goods Sold", normal: "debit" },
  { no: 502, name: "Salaries Expense", normal: "debit" },
  { no: 503, name: "Rent Expense", normal: "debit" },
  { no: 504, name: "Utilities Expense", normal: "debit" },
  { no: 505, name: "Supplies Expense", normal: "debit" },
  { no: 506, name: "Freight-out Expense", normal: "debit" },
  { no: 507, name: "Miscellaneous Expense", normal: "debit" }
];

// Pre-existing trial balance (SAMPLE - replace the numbers with your teacher's)
const opening = { 101: 250000, 102: 80000, 103: 300000, 105: 150000, 201: 120000, 301: 660000 };

let journal = [];    // every posted entry
let invoices = [];   // credit sales (to track due dates)

const START = "2023-10-01";
const END = "2023-10-31";

// ================= 2. SAVE / LOAD =================

function saveData() {
  localStorage.setItem("acct", JSON.stringify({ accounts, journal, invoices }));
}

function loadData() {
  const saved = localStorage.getItem("acct");
  if (saved) {
    const data = JSON.parse(saved);
    accounts = data.accounts;
    journal = data.journal;
    invoices = data.invoices;
  }
}

function resetAll() {
  if (confirm("Erase all transactions?")) {
    journal = [];
    invoices = [];
    saveData();
    renderAll();
  }
}

// ================= 3. HELPERS =================

function round2(n) { return Math.round(n * 100) / 100; }

function money(n) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getAccount(no) { return accounts.find(a => a.no == no); }

function addDays(dateText, days) {
  const d = new Date(dateText + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function showMessage(id, text, isError) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = isError ? "error" : "good";
}

function sortedAccounts() {
  return accounts.slice().sort((a, b) => a.no - b.no);
}

function accountOptions() {
  let html = "<option value=''>-- select account --</option>";
  sortedAccounts().forEach(a => {
    html += "<option value='" + a.no + "'>" + a.no + " " + a.name + "</option>";
  });
  return html;
}

// Balance of an account on its normal side (opening balance + journal entries)
function balance(no) {
  const acc = getAccount(no);
  let total = opening[no] || 0;
  journal.forEach(entry => {
    entry.lines.forEach(line => {
      if (line.no == no) {
        if (acc.normal == "debit") total += line.debit - line.credit;
        else total += line.credit - line.debit;
      }
    });
  });
  return round2(total);
}

// One row of a financial statement
function row(label, amount, css) {
  return "<tr class='" + (css || "") + "'><td>" + label + "</td><td class='num'>" + money(amount) + "</td></tr>";
}

// ================= 4. POSTING WITH VALIDATION =================
// Everything goes through this function. It returns an error message, or "" if saved.

function postEntry(date, desc, lines) {
  if (date < START || date > END) return "Date must be within October 2023.";
  if (lines.length < 2) return "Enter at least two lines.";

  let totalDebit = 0, totalCredit = 0;
  for (const line of lines) {
    if (!getAccount(line.no)) return "Select an account on every line.";
    if (line.debit < 0 || line.credit < 0) return "Negative amounts are not allowed.";
    if (line.debit > 0 && line.credit > 0) return "A line cannot have both debit and credit.";
    if (line.debit == 0 && line.credit == 0) return "Every line needs a debit or a credit.";
    totalDebit += line.debit;
    totalCredit += line.credit;
  }
  totalDebit = round2(totalDebit);
  totalCredit = round2(totalCredit);

  // DOUBLE-ENTRY RULE: debits must equal credits
  if (totalDebit !== totalCredit) {
    return "UNBALANCED! Debit " + money(totalDebit) + " is not equal to Credit " + money(totalCredit) + ". Not saved.";
  }

  journal.push({ ref: "JE-" + (journal.length + 1), date: date, desc: desc, lines: lines });
  saveData();
  return "";
}

// ================= 5. JOURNAL ENTRY PAGE =================

function addRow() {
  const tr = document.createElement("tr");
  tr.innerHTML =
    "<td><select>" + accountOptions() + "</select></td>" +
    "<td><input type='number' min='0' step='0.01'></td>" +
    "<td><input type='number' min='0' step='0.01'></td>";
  tr.oninput = updateTotals;
  document.getElementById("entryRows").appendChild(tr);
}

function readRows() {
  const lines = [];
  document.querySelectorAll("#entryRows tr").forEach(tr => {
    const f = tr.querySelectorAll("select, input");
    lines.push({
      no: Number(f[0].value),
      debit: round2(Number(f[1].value) || 0),
      credit: round2(Number(f[2].value) || 0)
    });
  });
  return lines;
}

function updateTotals() {
  let d = 0, c = 0;
  readRows().forEach(l => { d += l.debit; c += l.credit; });
  document.getElementById("totalDebit").textContent = money(round2(d));
  document.getElementById("totalCredit").textContent = money(round2(c));
}

function resetEntryForm() {
  document.getElementById("entryRows").innerHTML = "";
  document.getElementById("entryDesc").value = "";
  for (let i = 0; i < 4; i++) addRow();
  updateTotals();
}

function saveEntry() {
  const date = document.getElementById("entryDate").value;
  const desc = document.getElementById("entryDesc").value;
  const error = postEntry(date, desc, readRows());
  if (error) { showMessage("entryMsg", error, true); return; }
  resetEntryForm();
  showMessage("entryMsg", "Entry posted to the journal and ledger.", false);
}

// ================= 6. SALE PAGE (perpetual = 2 automatic entries) =================

function saveSale() {
  const date = document.getElementById("saleDate").value;
  const terms = document.getElementById("saleTerms").value;
  const price = Number(document.getElementById("salePrice").value) || 0;
  const trade = Number(document.getElementById("saleTrade").value) || 0;
  const cost = round2(Number(document.getElementById("saleCost").value) || 0);

  const netSale = round2(price - price * trade / 100);   // trade discount first

  if (netSale <= 0) { showMessage("saleMsg", "Enter a valid list price.", true); return; }
  if (cost <= 0) { showMessage("saleMsg", "Enter the cost of goods sold.", true); return; }
  if (cost > balance(103)) { showMessage("saleMsg", "Not enough merchandise inventory.", true); return; }

  // Entry 1: revenue (Cash or Accounts Receivable / Sales Revenue)
  const debitAccount = (terms == "cash") ? 101 : 102;
  let error = postEntry(date, "Sale", [
    { no: debitAccount, debit: netSale, credit: 0 },
    { no: 401, debit: 0, credit: netSale }
  ]);
  if (error) { showMessage("saleMsg", error, true); return; }

  // Entry 2: inventory (Cost of Goods Sold / Merchandise Inventory)
  postEntry(date, "Cost of the sale", [
    { no: 501, debit: cost, credit: 0 },
    { no: 103, debit: 0, credit: cost }
  ]);

  // Credit sale: remember the invoice and its dates (2/10, n/30)
  if (terms == "credit") {
    invoices.push({
      ref: journal[journal.length - 2].ref,
      date: date,
      discountUntil: addDays(date, 10),
      due: addDays(date, 30),
      amount: netSale,
      paid: false
    });
    saveData();
  }
  renderAll();
  showMessage("saleMsg", "Sale posted: revenue entry + cost of goods sold entry.", false);
}

// ================= 7. COLLECTION PAGE =================

function renderInvoices() {
  let html = "", options = "";
  invoices.forEach(inv => {
    html += "<tr><td>" + inv.ref + "</td><td>" + inv.date + "</td><td>" + inv.discountUntil +
            "</td><td>" + inv.due + "</td><td class='num'>" + money(inv.amount) +
            "</td><td>" + (inv.paid ? "Paid" : "Open") + "</td></tr>";
    if (!inv.paid) {
      options += "<option value='" + inv.ref + "'>" + inv.ref + " - " + money(inv.amount) + "</option>";
    }
  });
  document.getElementById("invoiceRows").innerHTML = html || "<tr><td colspan='6'>No credit sales yet.</td></tr>";
  document.getElementById("collectInvoice").innerHTML = options;
}

function saveCollection() {
  const ref = document.getElementById("collectInvoice").value;
  const date = document.getElementById("collectDate").value;
  const inv = invoices.find(i => i.ref == ref);
  if (!inv) { showMessage("collectMsg", "No open invoice selected.", true); return; }
  if (date < inv.date) { showMessage("collectMsg", "Payment date is before the invoice date.", true); return; }

  // 2% discount only if paid within 10 days
  const discount = (date <= inv.discountUntil) ? round2(inv.amount * 0.02) : 0;

  const lines = [{ no: 101, debit: round2(inv.amount - discount), credit: 0 }];
  if (discount > 0) lines.push({ no: 402, debit: discount, credit: 0 });
  lines.push({ no: 102, debit: 0, credit: inv.amount });

  const error = postEntry(date, "Collection of " + ref, lines);
  if (error) { showMessage("collectMsg", error, true); return; }

  inv.paid = true;
  saveData();
  renderAll();
  showMessage("collectMsg", "Collection posted. Discount given: " + money(discount), false);
}

// ================= 8. JOURNAL AND LEDGER =================

function renderJournal() {
  let html = "<table><tr><th>Date</th><th>Ref</th><th>Account</th><th class='num'>Debit</th><th class='num'>Credit</th></tr>";
  journal.forEach(e => {
    html += "<tr class='head'><td>" + e.date + "</td><td>" + e.ref + "</td><td colspan='3'>" + e.desc + "</td></tr>";
    e.lines.forEach(l => {
      html += "<tr><td></td><td>" + l.no + "</td><td>" + getAccount(l.no).name + "</td><td class='num'>" +
              (l.debit ? money(l.debit) : "") + "</td><td class='num'>" + (l.credit ? money(l.credit) : "") + "</td></tr>";
    });
  });
  if (journal.length == 0) html += "<tr><td colspan='5'>No transactions yet.</td></tr>";
  document.getElementById("journalList").innerHTML = html + "</table>";
}

function renderLedger() {
  let html = "";
  sortedAccounts().forEach(acc => {
    let running = opening[acc.no] || 0;
    let rows = "";
    journal.forEach(e => e.lines.forEach(l => {
      if (l.no == acc.no) {
        running += (acc.normal == "debit") ? (l.debit - l.credit) : (l.credit - l.debit);
        rows += "<tr><td>" + e.date + "</td><td>" + e.ref + "</td><td class='num'>" + (l.debit ? money(l.debit) : "") +
                "</td><td class='num'>" + (l.credit ? money(l.credit) : "") + "</td><td class='num'>" + money(round2(running)) + "</td></tr>";
      }
    }));
    if (!opening[acc.no] && rows == "") return;   // skip unused accounts
    html += "<h3>" + acc.no + " " + acc.name + "</h3><table><tr><th>Date</th><th>Ref</th><th class='num'>Debit</th><th class='num'>Credit</th><th class='num'>Balance</th></tr>";
    if (opening[acc.no]) html += "<tr><td>Oct 1</td><td>Beginning</td><td></td><td></td><td class='num'>" + money(opening[acc.no]) + "</td></tr>";
    html += rows + "</table>";
  });
  document.getElementById("ledgerList").innerHTML = html;
}

// ================= 9. TRIAL BALANCES =================

function renderTrial() {
  // The pre-existing (opening) trial balance
  let html = "<h2>Pre-existing Trial Balance (Sept. 30, 2023)</h2><table><tr><th>No.</th><th>Account</th><th class='num'>Debit</th><th class='num'>Credit</th></tr>";
  let d = 0, c = 0;
  sortedAccounts().forEach(a => {
    if (!opening[a.no]) return;
    const isDebit = a.normal == "debit";
    if (isDebit) d += opening[a.no]; else c += opening[a.no];
    html += "<tr><td>" + a.no + "</td><td>" + a.name + "</td><td class='num'>" + (isDebit ? money(opening[a.no]) : "") +
            "</td><td class='num'>" + (!isDebit ? money(opening[a.no]) : "") + "</td></tr>";
  });
  html += "<tr class='total'><td></td><td>Total</td><td class='num'>" + money(d) + "</td><td class='num'>" + money(c) + "</td></tr></table>";
  document.getElementById("openingTB").innerHTML = html;

  // The unadjusted trial balance as of October 31, 2023
  html = "<h2>Unadjusted Trial Balance (October 31, 2023)</h2><table><tr><th>No.</th><th>Account</th><th class='num'>Debit</th><th class='num'>Credit</th></tr>";
  d = 0; c = 0;
  sortedAccounts().forEach(a => {
    const bal = balance(a.no);
    if (bal == 0) return;
    // a negative balance goes on the opposite side
    const onDebit = (a.normal == "debit") == (bal > 0);
    const amount = Math.abs(bal);
    if (onDebit) d += amount; else c += amount;
    html += "<tr><td>" + a.no + "</td><td>" + a.name + "</td><td class='num'>" + (onDebit ? money(amount) : "") +
            "</td><td class='num'>" + (!onDebit ? money(amount) : "") + "</td></tr>";
  });
  d = round2(d); c = round2(c);
  html += "<tr class='total'><td></td><td>Total</td><td class='num'>" + money(d) + "</td><td class='num'>" + money(c) + "</td></tr></table>";
  html += (d == c) ? "<p class='good'>Trial balance is balanced.</p>" : "<p class='error'>Trial balance is NOT balanced!</p>";
  document.getElementById("trialTB").innerHTML = html;
}

// ================= 10. FINANCIAL STATEMENTS (computed from the balances) =================

function title(name) {
  return "<p class='center'><b>Sample Merchandising Store<br>" + name + "</b></p>";
}

function renderStatements() {
  // --- Statement of Financial Performance
  const sales = balance(401), discounts = balance(402), returns = balance(403);
  const netSales = round2(sales - discounts - returns);
  const cogs = balance(501);
  const grossProfit = round2(netSales - cogs);

  let expenseRows = "", totalExpenses = 0;
  sortedAccounts().forEach(a => {
    if (a.no >= 502 && balance(a.no) != 0) {
      expenseRows += row("&nbsp;&nbsp;" + a.name, balance(a.no));
      totalExpenses += balance(a.no);
    }
  });
  totalExpenses = round2(totalExpenses);
  const netIncome = round2(grossProfit - totalExpenses);

  let html = title("Statement of Financial Performance<br>For the Month Ended October 31, 2023") + "<table>" +
    row("Sales Revenue", sales) +
    row("Less: Sales Discounts", discounts) +
    row("Less: Sales Returns and Allowances", returns) +
    row("Net Sales", netSales, "head") +
    row("Less: Cost of Goods Sold", cogs) +
    row("Gross Profit", grossProfit, "head") +
    expenseRows +
    row("Total Operating Expenses", totalExpenses, "head") +
    row("Net Income (Loss)", netIncome, "total") + "</table><br>";

  // --- Statement of Changes in Equity
  const capitalStart = opening[301] || 0;
  const investments = round2(balance(301) - capitalStart);
  const drawings = balance(302);
  const capitalEnd = round2(capitalStart + investments + netIncome - drawings);

  html += title("Statement of Changes in Equity<br>For the Month Ended October 31, 2023") + "<table>" +
    row("Owner's Capital, October 1, 2023", capitalStart) +
    row("Add: Additional Investments", investments) +
    row("Add: Net Income (Loss)", netIncome) +
    row("Less: Owner's Drawings", drawings) +
    row("Owner's Capital, October 31, 2023", capitalEnd, "total") + "</table><br>";

  // --- Statement of Financial Position
  let assetRows = "", totalAssets = 0, liabilityRows = "", totalLiabilities = 0;
  sortedAccounts().forEach(a => {
    if (a.no >= 100 && a.no < 200 && balance(a.no) != 0) {
      assetRows += row("&nbsp;&nbsp;" + a.name, balance(a.no));
      totalAssets += balance(a.no);
    }
    if (a.no >= 200 && a.no < 300 && balance(a.no) != 0) {
      liabilityRows += row("&nbsp;&nbsp;" + a.name, balance(a.no));
      totalLiabilities += balance(a.no);
    }
  });
  totalAssets = round2(totalAssets);
  totalLiabilities = round2(totalLiabilities);
  const totalRight = round2(totalLiabilities + capitalEnd);

  html += title("Statement of Financial Position<br>As of October 31, 2023") + "<table>" +
    "<tr class='head'><td colspan='2'>ASSETS</td></tr>" + assetRows +
    row("Total Assets", totalAssets, "total") +
    "<tr class='head'><td colspan='2'>LIABILITIES</td></tr>" + liabilityRows +
    row("Total Liabilities", totalLiabilities, "head") +
    "<tr class='head'><td colspan='2'>OWNER'S EQUITY</td></tr>" +
    row("&nbsp;&nbsp;Owner's Capital, October 31, 2023", capitalEnd) +
    row("Total Liabilities and Owner's Equity", totalRight, "total") + "</table>";

  html += (totalAssets == totalRight)
    ? "<p class='good'>Assets = Liabilities + Equity</p>"
    : "<p class='error'>Statement of Financial Position does not balance!</p>";

  document.getElementById("statementBox").innerHTML = html + "<button onclick='window.print()'>Print</button>";
}

// ================= 11. CHART OF ACCOUNTS PAGE =================

function renderAccounts() {
  let html = "<table><tr><th>No.</th><th>Account Title</th><th>Normal Balance</th></tr>";
  sortedAccounts().forEach(a => {
    html += "<tr><td>" + a.no + "</td><td>" + a.name + "</td><td>" + a.normal + "</td></tr>";
  });
  document.getElementById("accountList").innerHTML = html + "</table>";
}

function addAccount() {
  const name = document.getElementById("newName").value.trim();
  const type = Number(document.getElementById("newType").value);
  if (name == "") { showMessage("accountMsg", "Enter an account title.", true); return; }

  // next free number inside the range (e.g. 5 -> 500s)
  let next = type * 100 + 1;
  accounts.forEach(a => { if (Math.floor(a.no / 100) == type && a.no >= next) next = a.no + 1; });

  // assets and expenses are debit accounts; the rest are credit accounts
  accounts.push({ no: next, name: name, normal: (type == 1 || type == 5) ? "debit" : "credit" });
  saveData();
  renderAll();
  showMessage("accountMsg", "Added " + next + " " + name, false);
}

// ================= 12. SHOW PAGES AND START =================

function renderAll() {
  renderInvoices();
  renderJournal();
  renderLedger();
  renderTrial();
  renderStatements();
  renderAccounts();
}

function showPage(id) {
  document.querySelectorAll(".page").forEach(p => p.style.display = "none");
  document.getElementById(id).style.display = "block";
  renderAll();
}

loadData();
resetEntryForm();
showPage("entry");
loadData();
resetEntryForm();
showPage("entry");

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");

  const button = document.getElementById("darkModeBtn");

  if (document.body.classList.contains("dark-mode")) {
    button.innerHTML = "☀️ Light Mode";
  } else {
    button.innerHTML = "🌙 Dark Mode";
  }
}