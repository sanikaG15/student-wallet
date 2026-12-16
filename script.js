
// Load previously saved transactions
let transactions = [];

try {
    transactions = JSON.parse(
        localStorage.getItem("studentTransactions")
    ) || [];
} catch (error) {
    transactions = [];
}

let transactionType = "";
let editingIndex = -1;


// Start Application
function startApp() {

    document.getElementById("welcomeScreen").style.display = "none";

    document.getElementById("dashboard").style.display = "block";

    updateDashboard();

}


// Show Income or Expense Form
function showForm(type) {

    transactionType = type;
    editingIndex = -1;

    document.getElementById("transactionForm").style.display = "block";

    document.getElementById("formTitle").innerText =
        type === "income" ? "Add Income" : "Add Expense";

    document.getElementById("transactionForm").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// Edit Existing Transaction
function editTransaction(index) {
if (index < 0 || index >= transactions.length) {
    alert("Transaction not found!");
    return;
}
    let item = transactions[index];

    if (!item) {
        alert("Transaction not found!");
        return;
    }

    editingIndex = index;
    transactionType = item.type;

    let form = document.getElementById("transactionForm");

    form.style.display = "block";

    document.getElementById("formTitle").innerText = "Edit Transaction";

    document.getElementById("amount").value = item.amount;

    document.getElementById("category").value = item.category;

    document.getElementById("description").value = item.description;

    document.getElementById("date").value = item.date;

    form.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// Save Transaction
function addTransaction() {

    let amount = Number(document.getElementById("amount").value);

    let category = document.getElementById("category").value;

    let description = document.getElementById("description").value.trim();

    let date = document.getElementById("date").value;

    if (transactionType !== "income" && transactionType !== "expense") {
        alert("Please select Income or Expense!");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0 || !description || !date) {
        alert("Please fill all details correctly!");
        return;
    }

    let transaction = {
        amount: amount,
        category: category,
        description: description,
        date: date,
        type: transactionType
    };
let wasEditing = editingIndex >= 0;
    if (editingIndex >= 0) {
        transactions[editingIndex] = transaction;
    } else {
        transactions.push(transaction);
    }

    localStorage.setItem(
        "studentTransactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
showToast(
    wasEditing
    ? "Transaction updated successfully! 💜"
    : "Transaction added successfully! 💜"
);
    document.getElementById("amount").value = "";
    document.getElementById("description").value = "";
    document.getElementById("date").value = "";

    document.getElementById("transactionForm").style.display = "none";

    transactionType = "";
    editingIndex = -1;

}


// Update Dashboard
function updateDashboard() {

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function(item) {

        if (item.type === "income") {
            totalIncome += item.amount;
        }
        else if (item.type === "expense") {
            totalExpenses += item.amount;
        }

    });

    // Calculate Balance
    let balance = totalIncome - totalExpenses;

    document.getElementById("balance").innerText = "₹" + balance;

    document.getElementById("income").innerText = "₹" + totalIncome;

    document.getElementById("expenses").innerText = "₹" + totalExpenses;


    // Monthly Expense Summary
    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();

    let monthlyExpenses = 0;

    transactions.forEach(function(item) {

        let transactionDate = new Date(item.date);

        if (
            item.type === "expense" &&
            transactionDate.getMonth() === currentMonth &&
            transactionDate.getFullYear() === currentYear
        ) {
            monthlyExpenses += item.amount;
        }

    });

    document.getElementById("monthlySummary").innerHTML =
        "<h4>This Month's Spending</h4><p>₹" +
        monthlyExpenses + "</p>";


    // Monthly Budget Details
    let savedBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

    let remainingBudget = savedBudget - monthlyExpenses;

    if (savedBudget > 0) {

        let percentage = (monthlyExpenses / savedBudget) * 100;
        let progress = Math.min(percentage, 100);

        let warningMessage = "";

        if (percentage >= 100) {
            warningMessage = "⚠️ Budget exceeded!";
        }
        else if (percentage >= 80) {
            warningMessage = "⚠️ You are close to your budget!";
        }
        else {
            warningMessage = "You're within your budget.";
        }

        document.getElementById("budgetDetails").innerHTML = `
            <p>Monthly Budget: ₹${savedBudget}</p>
            <p>Amount Spent: ₹${monthlyExpenses}</p>
            <p>Remaining: ₹${remainingBudget}</p>

            <div class="budget-bar">
                <div class="budget-progress"
                    style="width: ${progress}%">
                </div>
            </div>

            <p>${percentage.toFixed(1)}% of budget used</p>
            <p class="budget-warning">${warningMessage}</p>
        `;

    }
    else {

        document.getElementById("budgetDetails").innerHTML =
            "<p>Please set your monthly budget.</p>";

    }


    // Category-wise Expense Breakdown
    let categoryTotals = {};

    transactions.forEach(function(item) {

        if (item.type === "expense") {

            if (categoryTotals[item.category]) {
                categoryTotals[item.category] += item.amount;
            } else {
                categoryTotals[item.category] = item.amount;
            }

        }

    });

    let categoryOutput = "";

    for (let category in categoryTotals) {

        categoryOutput += `
            <div class="category-item">
                <span>${category}</span>
                <strong>₹${categoryTotals[category]}</strong>
            </div>
        `;

    }

    document.getElementById("categorySummary").innerHTML =
        categoryOutput || "<p>No expenses recorded yet.</p>";


    // Display Transactions
    let output = "";

    for (let index = transactions.length - 1; index >= 0; index--) {

        let item = transactions[index];

        let sign = item.type === "income" ? "+" : "-";

        let textClass = item.type === "income"
            ? "income-text"
            : "expense-text";

        output += `
            <div class="transaction-item">

                <div class="transaction-info">
                    <h4>${item.category}</h4>
                    <p>${item.description} • ${item.date}</p>
                </div>

                <div class="transaction-right">

                    <span class="${textClass}">
                        ${sign}₹${item.amount}
                    </span>

                    <button class="edit-btn"
                        onclick="editTransaction(${index})">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteTransaction(${index})">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }

    document.getElementById("transactions").innerHTML =
        output || "<p>No transactions yet.</p>";

}


// Delete Transaction
function deleteTransaction(index) {

    let confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) {
        return;
    }

    transactions.splice(index, 1);

    localStorage.setItem(
        "studentTransactions",
        JSON.stringify(transactions)
    );

    updateDashboard();
showToast("Transaction deleted successfully! 💜");
}


// Set Monthly Budget
function setBudget() {

    let budget = Number(document.getElementById("budgetAmount").value);

    if (budget <= 0 || !Number.isFinite(budget)) {
        alert("Please enter a valid budget.");
        return;
    }

    localStorage.setItem("monthlyBudget", budget);

    document.getElementById("budgetAmount").value = "";

    updateDashboard();
showToast("Monthly budget saved successfully! 💜");
}


// Filter Transactions
function filterTransactions(type) {

    let filteredTransactions = transactions;

    if (type !== "all") {

        filteredTransactions = transactions.filter(function(item) {
            return item.type === type;
        });

    }

    let output = "";

    for (
        let index = filteredTransactions.length - 1;
        index >= 0;
        index--
    ) {

        let item = filteredTransactions[index];

        let originalIndex = transactions.indexOf(item);

        let sign = item.type === "income" ? "+" : "-";

        let textClass = item.type === "income"
            ? "income-text"
            : "expense-text";

        output += `
            <div class="transaction-item">

                <div class="transaction-info">
                    <h4>${item.category}</h4>
                    <p>${item.description} • ${item.date}</p>
                </div>

                <div class="transaction-right">

                    <span class="${textClass}">
                        ${sign}₹${item.amount}
                    </span>

                    <button class="edit-btn"
                        onclick="editTransaction(${originalIndex})">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteTransaction(${originalIndex})">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }

    document.getElementById("transactions").innerHTML =
        output || "<p>No transactions found.</p>";

}


// Search Transactions
function searchTransactions() {

    let searchValue = document.getElementById("searchTransaction")
        .value.toLowerCase().trim();

    let filteredTransactions = transactions.filter(function(item) {

        return item.category.toLowerCase().includes(searchValue) ||
               item.description.toLowerCase().includes(searchValue);

    });

    let output = "";

    for (
        let index = filteredTransactions.length - 1;
        index >= 0;
        index--
    ) {

        let item = filteredTransactions[index];

        let originalIndex = transactions.indexOf(item);

        let sign = item.type === "income" ? "+" : "-";

        let textClass = item.type === "income"
            ? "income-text"
            : "expense-text";

        output += `
            <div class="transaction-item">

                <div class="transaction-info">
                    <h4>${item.category}</h4>
                    <p>${item.description} • ${item.date}</p>
                </div>

                <div class="transaction-right">

                    <span class="${textClass}">
                        ${sign}₹${item.amount}
                    </span>

                    <button class="edit-btn"
                        onclick="editTransaction(${originalIndex})">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteTransaction(${originalIndex})">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }

    document.getElementById("transactions").innerHTML =
        output || "<p>No matching transactions found.</p>";

}
// Show Toast Notification

function showToast(message) {

    let toast = document.getElementById("toast");

    toast.innerText = message;

    toast.style.display = "block";

    setTimeout(function() {
        toast.style.display = "none";
    }, 2500);

}// Clear All Transactions

function clearAllTransactions() {

    if (transactions.length === 0) {
        showToast("No transactions to clear!");
        return;
    }

    let confirmClear = confirm(
        "Are you sure you want to delete all transactions?"
    );

    if (confirmClear) {

        transactions = [];

        localStorage.removeItem("studentTransactions");

        updateDashboard();

        showToast("All transactions cleared! 💜");

    }

}// Toggle Dark Mode

function toggleDarkMode() {

    document.body.classList.toggle("dark-mode");

    let button = document.getElementById("darkModeBtn");

    if (document.body.classList.contains("dark-mode")) {
        button.innerText = "☀️ Light Mode";
    } else {
        button.innerText = "🌙 Dark Mode";
    }

}// Export Transactions as CSV

function exportTransactions() {

    if (transactions.length === 0) {
        showToast("No transactions to export!");
        return;
    }

    let csv = "Date,Type,Category,Description,Amount\n";

    transactions.forEach(function(item) {

        let row = [
            item.date,
            item.type,
            item.category,
            item.description,
            item.amount
        ];

        csv += row.map(function(value) {
            return '"' + String(value ?? "").replace(/"/g, '""') + '"';
        }).join(",") + "\n";

    });

    let blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    let link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "Student_Wallet_Transactions.csv";

    link.click();

    URL.revokeObjectURL(link.href);

    showToast("Transactions exported successfully! 💜");

}// Register Service Worker

if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./service-worker.js")
            .then(function() {
                console.log("Student Wallet is ready for offline use!");
            })
            .catch(function(error) {
                console.log("Service Worker registration failed:", error);
            });

    });

}

        






