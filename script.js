const transactionForm = document.getElementById("transactionForm");
const transactionName = document.getElementById("transactionName");
const transactionAmount = document.getElementById("transactionAmount");
const transactionType = document.getElementById("transactionType");
const transactionCategory = document.getElementById("transactionCategory");
const transactionDate = document.getElementById("transactionDate");
const formMessage = document.getElementById("formMessage");

const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const remainingBalance = document.getElementById("remainingBalance");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const transactionList = document.getElementById("transactionList");
const resetBtn = document.getElementById("resetBtn");

let transactions = JSON.parse(localStorage.getItem("expenseTransactions")) || [];

transactionDate.valueAsDate = new Date();

function saveTransactions() {
  localStorage.setItem("expenseTransactions", JSON.stringify(transactions));
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function updateSummary() {
  let income = 0;
  let expenses = 0;

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      income += transaction.amount;
    } else {
      expenses += transaction.amount;
    }
  });

  const balance = income - expenses;

  totalIncome.textContent = formatMoney(income);
  totalExpenses.textContent = formatMoney(expenses);
  remainingBalance.textContent = formatMoney(balance);
}

function showMessage(message) {
  formMessage.textContent = message;

  setTimeout(function () {
    formMessage.textContent = "";
  }, 2500);
}

function renderTransactions() {
  const searchText = searchInput.value.toLowerCase();
  const selectedFilter = filterType.value;

  const filteredTransactions = transactions.filter(function (transaction) {
    const matchesSearch =
      transaction.name.toLowerCase().includes(searchText) ||
      transaction.category.toLowerCase().includes(searchText);

    const matchesFilter =
      selectedFilter === "all" || transaction.type === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  transactionList.innerHTML = "";

  if (filteredTransactions.length === 0) {
    transactionList.innerHTML = `
      <div class="empty-state">
        <h3>No transactions found</h3>
        <p>Add a new transaction or adjust your search and filter settings.</p>
      </div>
    `;
    return;
  }

  filteredTransactions.forEach(function (transaction) {
    const transactionItem = document.createElement("div");
    transactionItem.classList.add("transaction", transaction.type);

    const amountSign = transaction.type === "income" ? "+" : "-";
    const amountClass = transaction.type === "income" ? "income-text" : "expense-text";

    transactionItem.innerHTML = `
      <div class="transaction-info">
        <h3>${transaction.name}</h3>
        <p class="transaction-meta">
          ${transaction.category} • ${transaction.date}
        </p>
      </div>

      <div class="transaction-right">
        <p class="amount ${amountClass}">
          ${amountSign}${formatMoney(transaction.amount)}
        </p>
        <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
          Delete
        </button>
      </div>
    `;

    transactionList.appendChild(transactionItem);
  });
}

function deleteTransaction(id) {
  transactions = transactions.filter(function (transaction) {
    return transaction.id !== id;
  });

  saveTransactions();
  updateSummary();
  renderTransactions();
}

transactionForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const nameValue = transactionName.value.trim();
  const amountValue = Number(transactionAmount.value);
  const typeValue = transactionType.value;
  const categoryValue = transactionCategory.value;
  const dateValue = transactionDate.value;

  if (
    nameValue === "" ||
    amountValue <= 0 ||
    typeValue === "" ||
    categoryValue === "" ||
    dateValue === ""
  ) {
    showMessage("Please complete all fields with valid information.");
    return;
  }

  const newTransaction = {
    id: Date.now(),
    name: nameValue,
    amount: amountValue,
    type: typeValue,
    category: categoryValue,
    date: dateValue
  };

  transactions.unshift(newTransaction);

  saveTransactions();
  updateSummary();
  renderTransactions();

  transactionForm.reset();
  transactionDate.valueAsDate = new Date();
});

resetBtn.addEventListener("click", function () {
  const confirmReset = confirm("Are you sure you want to delete all saved transactions?");

  if (confirmReset) {
    transactions = [];
    localStorage.removeItem("expenseTransactions");
    searchInput.value = "";
    filterType.value = "all";
    transactionForm.reset();
    transactionDate.valueAsDate = new Date();
    updateSummary();
    renderTransactions();
  }
});

searchInput.addEventListener("input", renderTransactions);
filterType.addEventListener("change", renderTransactions);

updateSummary();
renderTransactions();