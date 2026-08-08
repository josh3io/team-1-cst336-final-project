const getTransactionTotalsByMonth = async (year,month,group,type) => {
  if (year == null || month == null) {
    let date = new Date();
    year = date.getYear();
    month = date.getMonth();
  }
  let response = await fetch(`/transactionTotalsByMonth?year=${1900+year}&month=${month+1}&group=${group}${type ? '&type='+type : ''}`);
  let data = await response.json();
  return data.transactions;
};

const getTransactionTotalsByLastMonth = async (group) => {
  let date = new Date();
  date.setMonth(date.getMonth() - 1);
  return getTransactionTotalsByMonth(date.getYear(), date.getMonth(), group);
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
  new Chart(document.querySelector('#spendingChart'), {
    type: 'doughnut',
    data: {
      labels: totals.map((t) => `${t.category} ${sum ? Math.round(Number(t.total)/sum*100) : 0}%`),
      datasets: [{data: totals.map((t) => Number(t.total))}]
    },
    options: {maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'right'}}}
  });
};

// wait for load (not DOMContentLoaded) so CSS is applied before Chart.js measures the canvas
window.addEventListener('load', async () => {
  getTransactionTotalsByMonth(null,null,"category","Expense").then(renderSpendingChart);
  fetch('/recentTransactions').then((r) => r.json()).then((data) => renderRecentTransactions(data.transactions));

  let thisTxProm = getTransactionTotalsByMonth(null,null,"transactionType");
  let lastTxProm = getTransactionTotalsByLastMonth("transactionType");
  Promise.all([thisTxProm,lastTxProm]).then(([thisTx,lastTx]) => {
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
  });
});
