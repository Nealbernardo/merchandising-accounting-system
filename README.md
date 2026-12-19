# Merchandising Accounting System

# Merchandising Accounting System

**[▶ Live demo](https://nealbernardo.github.io/merchandising-accounting-system/)**

An accounting system for a merchandising business that runs in the browser. You record each transaction once, and the app builds the journal, the general ledger, the trial balance and the financial statements for the month from it. The sample data covers a store's books for October 2023.

![Merchandising Accounting System](screenshot.png)

## What it does

The app has eight tabs along the top: Journal Entry, Record Sale, Collections, Journal, Ledger, Trial Balance, Financial Statements and Chart of Accounts.

### Recording transactions

On the **Journal Entry** tab you enter the date, a short description of what happened, and the accounts involved. Each row has an account title picked from the chart of accounts, plus a debit or credit amount. The form starts with four rows, and you can add more with **+ Add Row**. Running totals for debit and credit sit under the rows so you can see whether the entry balances before you click **Post Entry**.

**Record Sale** handles sales of merchandise, including the cost of goods sold. **Collections** records payments from customers who bought on account.

### Reports

- **Journal:** every posted entry, in date order.
- **Ledger:** each account with its running balance.
- **Trial Balance:** all account balances, with total debits and total credits side by side.
- **Financial Statements:** three statements generated from the ledger:
  - Statement of Financial Performance: sales revenue, sales discounts, returns and allowances, net sales, cost of goods sold, gross profit, operating expenses and net income or loss
  - Statement of Changes in Equity: beginning capital, additional investments, net income and owner's drawings
  - Statement of Financial Position: assets, liabilities and owner's equity at the end of the month

### Setup

The **Chart of Accounts** tab lists the asset, liability, equity, revenue and expense accounts the other tabs use. There's also a button to switch between light and dark mode.

## Tech stack

HTML, CSS and plain JavaScript. There are no frameworks, no build step and no server.

## Running it

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/merchandising-accounting-system.git
   ```
2. Open `index.html` in your browser.

If you're editing the code, open the folder in VS Code and use the Live Server extension so the page reloads when you save.
