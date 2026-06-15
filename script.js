// Grab DOM elements
const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const type = document.getElementById('type');
const category = document.getElementById('category');
const dateInput = document.getElementById('date');

// Set default date input to today
dateInput.value = new Date().toISOString().split('T')[0];

// Retrieve items from LocalStorage or initialize empty array
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

const incomeCategories = ['Salary', 'Investment', 'Bonus', 'Freelance', 'Other'];
const expenseCategories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other'];

function setCategoryOptions(typeValue) {
    const categories = typeValue === 'income' ? incomeCategories : expenseCategories;
    category.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        category.appendChild(option);
    });
}

setCategoryOptions(type.value);

type.addEventListener('change', () => setCategoryOptions(type.value));

amount.addEventListener('input', () => {
    if (amount.value && parseFloat(amount.value) < 0) {
        amount.value = Math.abs(amount.value);
    }
});

// Handle transaction entry submission
function addTransaction(e) {
    e.preventDefault();

    const amountValue = parseFloat(amount.value);
    if (!text.value.trim()) {
        alert('Please enter a description or notes.');
        return;
    }

    if (Number.isNaN(amountValue) || amountValue <= 0) {
        alert('Please enter a positive amount greater than 0.');
        return;
    }

    const transaction = {
        id: Math.floor(Math.random() * 100000000),
        text: text.value.trim(),
        amount: amountValue,
        type: type.value,
        category: category.value,
        date: dateInput.value
    };

    transactions.push(transaction);
    updateLocalStorage();
    updateDOM();

    // Reset fields except date
    text.value = '';
    amount.value = '';
    setCategoryOptions(type.value);
}

// Remove transaction by ID
function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    updateDOM();
}

// Dynamically refresh totals and rendering
function updateDOM() {
    list.innerHTML = '';

    transactions.forEach(t => {
        const sign = t.type === 'expense' ? '-' : '+';
        const item = document.createElement('li');

        item.classList.add(t.type === 'expense' ? 'minus' : 'plus');
        
        const displayDate = t.date ? t.date.substring(5) : 'No date';

        item.innerHTML = `
            <div class="transaction-info">
                <strong>${t.text || 'Untitled transaction'}</strong>
                <small class="transaction-meta">${displayDate} | ${t.category}</small>
            </div>
            <div class="transaction-values">
                <span class="amount">${sign}$${t.amount.toFixed(2)}</span>
                <button class="delete-btn" onclick="removeTransaction(${t.id})">X</button>
            </div>
        `;

        list.appendChild(item);
    });

    // Compute metrics
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);

    const netBalance = totalIncome - totalExpense;

    // Push calculations into HTML view
    balance.innerText = `$${netBalance.toFixed(2)}`;
    money_plus.innerText = `+$${totalIncome.toFixed(2)}`;
    money_minus.innerText = `-$${totalExpense.toFixed(2)}`;
}

// Update LocalStorage tracking
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Event Listeners
form.addEventListener('submit', addTransaction);

// Initial application load
updateDOM();