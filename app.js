const userId = sessionStorage.getItem('userId');

if (!userId) {
    window.location.href = "login.html";
}

const balanceDisplay = document.getElementById("balance");
const amountInput = document.getElementById("amount");
const historyList = document.getElementById("history");

async function updateUI() {
    try {
        const response = await fetch(`http://localhost:5000/api/account/${userId}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        balanceDisplay.textContent = `₹${data.balance.toLocaleString('en-IN')}`;
        historyList.innerHTML = "";

        if (!data.history || data.history.length === 0) {
            historyList.innerHTML = "<li class='empty-tx'>No recent transactions</li>";
        } else {
            data.history.forEach(tx => {
                const li = document.createElement("li");
                li.className = "tx-item";
                
                const txDate = new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                
                li.innerHTML = `
                    <span>${tx.type} (${txDate})</span>
                    <span style="color: ${tx.type === 'Deposit' ? '#2e7d32' : '#c62828'}">
                        ${tx.type === 'Deposit' ? '+' : '-'} ₹${tx.amount.toLocaleString('en-IN')}
                    </span>
                `;
                historyList.appendChild(li);
            });
        }
    } catch (err) {
        console.error("Dashboard Sync Failed:", err);
    }
}

async function handleTransaction(type) {
    const amount = parseFloat(amountInput.value);
    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid positive numerical amount.");
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/api/transaction', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, type, amount })
        });
        const data = await response.json();

        if (response.ok) {
            amountInput.value = "";
            updateUI(); 
        } else {
            alert(data.message || "Transaction dropped by processing terminal.");
        }
    } catch (err) {
        alert("Network failure processing transaction.");
    }
}

function deposit() { handleTransaction('Deposit'); }
function withdraw() { handleTransaction('Withdraw'); }

function logout() {
    sessionStorage.clear();
    window.location.href = "login.html";
}

updateUI();