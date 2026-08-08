// year is the full year, month is 1-12
const getTransactionTotalsByMonth = async (year,month,group,type) => {
  let response = await fetch(`/transactionTotalsByMonth?year=${year}&month=${month}&group=${group}${type ? '&type='+type : ''}`);
  let data = await response.json();
  return data.transactions;
};

const totalsToDict = (totals) => {
  let dict = {'Income': 0, 'Expense': 0};
  totals.forEach((t) => dict[t.transactionType] = Number(t.total));
  return dict;
};

const renderRecentTransactions = (transactions) => {
  document.querySelector('#recentTransactions').innerHTML = transactions.map((t) => {
    let income = t.transactionType == 'Income';
    let date = new Date(t.transactionDate).toLocaleDateString('en-US', {year:'numeric', month:'short', day:'numeric'});
    return `<div class="d-flex align-items-center border-bottom py-2">
      <span class="flex-grow-1">${t.description || t.category}<br><span class="fs-7 text-secondary">${date}</span></span>
      <span class="text-nowrap ${income ? 'text-success' : 'text-danger'}">${income ? '+' : '-'}$${Number(t.amount).toFixed(2)}</span>
    </div>`;
  }).join('');
};

const pctFromLastMonth = (current, last) => {
  if (!last) {
    return "";
  }
  let pct = Math.round((current - last) / last * 100);
  return (pct >= 0 ? '+' : '') + pct + '% from last month';
};

const renderSpendingChart = (totals) => {
  let sum = totals.reduce((acc,t) => acc + Number(t.total), 0);
  let canvas = document.querySelector('#spendingChart');
  Chart.getChart(canvas)?.destroy();
  new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: totals.map((t) => `${t.category} ${sum ? Math.round(Number(t.total)/sum*100) : 0}%`),
      datasets: [{data: totals.map((t) => Number(t.total))}]
    },
    options: {maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'right'}}}
  });
};

const loadDashboard = async (year, month) => {
  let lastYear = month == 1 ? year - 1 : year;
  let lastMonth = month == 1 ? 12 : month - 1;

  // start all the fetches in parallel, then await the results
  let thisTxProm = getTransactionTotalsByMonth(year,month,"transactionType");
  let lastTxProm = getTransactionTotalsByMonth(lastYear,lastMonth,"transactionType");
  let spendingProm = getTransactionTotalsByMonth(year,month,"category","Expense");

  const [thisTx, lastTx, spendingTx] = await Promise.all([
    thisTxProm, lastTxProm, spendingProm
  ]);

  let totals = totalsToDict(thisTx);
  let lastTotals = totalsToDict(lastTx);
  let remaining = totals.Income - totals.Expense;
  let lastRemaining = lastTotals.Income - lastTotals.Expense;

  document.querySelector('#totalIncome').textContent = '$'+totals.Income.toFixed(2);
  document.querySelector('#totalExpenses').textContent = '$'+totals.Expense.toFixed(2);
  document.querySelector('#totalRemaining').textContent = '$'+remaining.toFixed(2);
  document.querySelector('#incomeChange').textContent = pctFromLastMonth(totals.Income, lastTotals.Income);
  document.querySelector('#expensesChange').textContent = pctFromLastMonth(totals.Expense, lastTotals.Expense);
  document.querySelector('#remainingChange').textContent = pctFromLastMonth(remaining, lastRemaining);

  renderSpendingChart(spendingTx);
};

// wait for load (not DOMContentLoaded) so CSS is applied before Chart.js measures the canvas
window.addEventListener('load', async () => {
  let date = new Date();
  let monthSelect = document.querySelector('#monthSelect');
  monthSelect.value = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
  monthSelect.addEventListener('change', () => {
    let [year, month] = monthSelect.value.split('-');
    if (year && month) {
      loadDashboard(Number(year), Number(month));
    }
  });

  loadDashboard(date.getFullYear(), date.getMonth()+1);

  // recent transactions aren't tied to the selected month, only fetch once
  let recentData = await (await fetch('/recentTransactions')).json();
  renderRecentTransactions(recentData.transactions);
});
