const getJSON = async (url) => (await fetch(url)).json();

let year, month;

const money = (amount) => (amount < 0 ? '-' : '') + '$' + Math.abs(amount).toFixed(2);

const summaryRow = (category, budget, actual, bold) => {
  let pct = budget ? Math.round(actual / budget * 100) : 0;
  return `<tr${bold ? ' class="fw-bold"' : ''}>
    <td>${category}</td>
    <td class="text-end text-nowrap">${money(budget)}</td>
    <td class="text-end text-nowrap">${money(actual)}</td>
    <td class="text-end text-nowrap">${money(budget - actual)}</td>
    <td>
      <div class="d-flex align-items-center justify-content-end">
        <div class="progress w-50" style="height: 10px">
          <div class="progress-bar bg-success" style="width: ${Math.min(pct, 100)}%"></div>
        </div>
        <span class="ms-2 text-secondary">${pct}%</span>
      </div>
    </td>
  </tr>`;
};

const renderSankey = (income, expenses) => {
  let flows = income.map((t) => ({from: t.category, to: 'Income', flow: Number(t.total)}));
  flows.push(...expenses.map((t) => ({from: 'Income', to: t.category, flow: Number(t.total)})));

  let remaining = income.reduce((acc,t) => acc + Number(t.total), 0)
    - expenses.reduce((acc,t) => acc + Number(t.total), 0);
  if (remaining > 0) {
    flows.push({from: 'Income', to: 'Remaining', flow: remaining});
  }

  let canvas = document.querySelector('#sankeyChart');
  Chart.getChart(canvas)?.destroy();
  if (!flows.length) {
    return;
  }

  new Chart(canvas, {
    type: 'sankey',
    data: {
      datasets: [{
        data: flows,
        // green income flows, red expense flows, blue remaining
        colorFrom: () => '#198754',
        colorTo: (c) => {
          let to = c.dataset.data[c.dataIndex].to;
          return to == 'Income' ? '#198754' : to == 'Remaining' ? '#0d6efd' : '#dc3545';
        },
        colorMode: 'gradient'
      }]
    },
    options: {maintainAspectRatio: false, animation: false}
  });
};

const loadMonthly = async () => {
  document.querySelector('#monthLabel').textContent =
    new Date(year, month - 1).toLocaleDateString('en-US', {month:'long', year:'numeric'});

  let budgetsProm = getJSON(`/budgetsByMonth?year=${year}&month=${month}`);
  let actualsProm = getJSON(`/transactionTotalsByMonth?year=${year}&month=${month}&group=category&type=Expense`);
  let typesProm = getJSON(`/transactionTotalsByMonth?year=${year}&month=${month}&group=transactionType`);
  let incomeProm = getJSON(`/transactionTotalsByMonth?year=${year}&month=${month}&group=category&type=Income`);

  const [budgetsData, actualsData, typesData, incomeData] = await Promise.all([
    budgetsProm, actualsProm, typesProm, incomeProm
  ]);

  let budgets = {};
  budgetsData.budgets.forEach((b) => budgets[b.category] = Number(b.budgetAmount));
  let actuals = {};
  actualsData.transactions.forEach((t) => actuals[t.category] = Number(t.total));

  // budgeted categories first, then any unbudgeted spending
  let categories = [...new Set([...Object.keys(budgets), ...Object.keys(actuals)])];
  let totalBudget = 0;
  let totalActual = 0;
  let rows = categories.map((c) => {
    totalBudget += budgets[c] || 0;
    totalActual += actuals[c] || 0;
    return summaryRow(c, budgets[c] || 0, actuals[c] || 0);
  });
  rows.push(summaryRow('Total', totalBudget, totalActual, true));
  document.querySelector('#summaryTable tbody').innerHTML = rows.join('');

  let totals = {'Income': 0, 'Expense': 0};
  typesData.transactions.forEach((t) => totals[t.transactionType] = Number(t.total));
  let sum = totals.Income + totals.Expense;
  let incomePct = sum ? Math.round(totals.Income / sum * 100) : 0;

  document.querySelector('#ivIncome').textContent = money(totals.Income);
  document.querySelector('#ivExpenses').textContent = money(totals.Expense);
  document.querySelector('#ivIncomeBar').style.width = incomePct + '%';
  document.querySelector('#ivIncomeBar').textContent = incomePct + '%';
  document.querySelector('#ivExpensesBar').style.width = (100 - incomePct) + '%';
  document.querySelector('#ivExpensesBar').textContent = (100 - incomePct) + '%';

  renderSankey(incomeData.transactions, actualsData.transactions);
};

const changeMonth = (delta) => {
  month += delta;
  if (month < 1) {
    month = 12;
    year -= 1;
  }
  if (month > 12) {
    month = 1;
    year += 1;
  }
  loadMonthly();
};

window.addEventListener('load', () => {
  let date = new Date();
  year = date.getFullYear();
  month = date.getMonth() + 1;

  document.querySelector('#prevMonth').addEventListener('click', () => changeMonth(-1));
  document.querySelector('#nextMonth').addEventListener('click', () => changeMonth(1));

  loadMonthly();
});
