const getTransactionTotalsByMonth = async (year,month,group) => {
  if (year == null || month == null) {
    let date = new Date();
    year = date.getYear();
    month = date.getMonth();
  }
  let response = await fetch(`/transactionTotalsByMonth?year=${1900+year}&month=${month+1}&group=${group}`);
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

const pctFromLastMonth = (current, last) => {
  if (!last) {
    return "";
  }
  let pct = Math.round((current - last) / last * 100);
  return (pct >= 0 ? '+' : '') + pct + '% from last month';
};

document.addEventListener('DOMContentLoaded', async () => {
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
