
// Get HTML elements
const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

// Load saved transactions from localStorage
let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions") || "[]"
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions;
    }
} catch (error) {
    transactions = [];
}

// Add transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Form validation
    if (!description || !amountInput.value.trim() ||
        !type || !category || !date) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be greater than zero.";
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add transaction to array
    transactions.push(transaction);

    // Save data
    saveTransactions();

    // Update website
    updateDashboard();

    // Clear form
    form.reset();
    errorMessage.textContent = "";
});

// Save transactions in localStorage
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Update dashboard
function updateDashboard() {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(function(transaction) {
        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else {
            totalExpense += transaction.amount;
        }
    });

    const balance = totalIncome - totalExpense;

    document.getElementById("totalIncome").textContent =
        formatCurrency(totalIncome);

    document.getElementById("totalExpense").textContent =
        formatCurrency(totalExpense);

    document.getElementById("balance").textContent =
        formatCurrency(balance);

    displayTransactions();
}

// Format amount as Indian Rupees
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Display all transactions
function displayTransactions() {
    transactionList.replaceChildren();

    if (transactions.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent =
            "No transactions yet. Add your first transaction!";

        transactionList.appendChild(message);
        return;
    }

    // Show newest transactions first
    const sortedTransactions = [...transactions].sort(
        (a, b) => b.date.localeCompare(a.date) ||
                  b.id.localeCompare(a.id)
    );

    sortedTransactions.forEach(function(transaction) {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");
        details.className = "transaction-details";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const category = document.createElement("p");
        category.textContent = "Category: " + transaction.category;

        const date = document.createElement("p");
        date.textContent = "Date: " + transaction.date;

        details.append(title, category, date);

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        if (transaction.type === "income") {
            amount.classList.add("income-text");
            amount.textContent = "+ " +
                formatCurrency(transaction.amount);
        } else {
            amount.classList.add("expense-text");
            amount.textContent = "- " +
                formatCurrency(transaction.amount);
        }

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        item.append(details, amount, deleteButton);
        transactionList.appendChild(item);
    });
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;
    });

    saveTransactions();
    updateDashboard();
}

// Display saved data when website opens
updateDashboard();
