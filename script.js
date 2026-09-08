// =============================
// CẤU HÌNH API
// =============================

const API_URL = "http://localhost:5000/api/transactions";

let transactionType = "expense";
let allTransactions = [];

// =============================
// ĐỊNH DẠNG TIỀN
// =============================

function formatMoney(number) {
  return Number(number).toLocaleString("vi-VN") + " ₫";
}

// =============================
// ĐỊNH DẠNG NGÀY
// =============================

function formatDate(date) {
  if (!date) return "";

  const dateString = String(date).substring(0, 10);
  const parts = dateString.split("-");

  if (parts.length !== 3) {
    return dateString;
  }

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// =============================
// CẬP NHẬT THỐNG KÊ
// =============================

function updateStatistics() {
  let income = 0;
  let expense = 0;

  allTransactions.forEach((transaction) => {
    const amount = Number(transaction.amount) || 0;

    if (transaction.type === "income") {
      income += amount;
    } else {
      expense += amount;
    }
  });

  const balance = income - expense;
  const saving = balance;

  const balanceElement = document.getElementById("balance");
  const incomeElement = document.getElementById("income");
  const expenseElement = document.getElementById("expense");
  const savingElement = document.getElementById("saving");
  const donutExpenseElement = document.getElementById("donutExpense");

  if (balanceElement) {
    balanceElement.textContent = formatMoney(balance);
  }

  if (incomeElement) {
    incomeElement.textContent = formatMoney(income);
  }

  if (expenseElement) {
    expenseElement.textContent = formatMoney(expense);
  }

  if (savingElement) {
    savingElement.textContent = formatMoney(saving);
  }

  if (donutExpenseElement) {
    donutExpenseElement.textContent = formatMoney(expense);
  }
}

// =============================
// MỞ MODAL
// =============================

function openModal() {
  document.getElementById("modal").classList.add("show");
}

// =============================
// ĐÓNG MODAL
// =============================

function closeModal() {
  document.getElementById("modal").classList.remove("show");
}

// =============================
// CHỌN THU / CHI
// =============================

function selectType(type, button) {
  transactionType = type;

  document.getElementById("transactionType").value = type;

  document.querySelectorAll(".type-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  button.classList.add("active");
}

// =============================
// HIỂN THỊ GIAO DỊCH
// =============================

function renderTransactions(transactions = allTransactions) {
  const table = document.getElementById("transactionList");

  if (!table) return;

  table.innerHTML = "";

  transactions.forEach((transaction) => {
    const row = document.createElement("tr");

    const amount = Number(transaction.amount) || 0;

    const isIncome = transaction.type === "income";

    const sign = isIncome ? "+" : "-";

    const amountClass = isIncome ? "income-text" : "expense-text";

    const icon = isIncome ? "💰" : "💸";

    row.innerHTML = `
            <td>
                <div class="transaction-name">

                    <div class="transaction-icon income-icon">
                        ${icon}
                    </div>

                    <div>
                        <strong>${escapeHTML(transaction.name)}</strong>

                        <small>
                            Giao dịch
                        </small>
                    </div>

                </div>
            </td>

            <td>
                ${escapeHTML(transaction.category || "")}
            </td>

            <td>
                ${formatDate(transaction.transaction_date)}
            </td>

            <td>
                ${escapeHTML(transaction.method || "")}
            </td>

            <td class="amount ${amountClass}">
                ${sign}${formatMoney(amount)}
            </td>

            <td>
                <button
                    class="delete-btn"
                    onclick="deleteTransaction(${transaction.id})"
                >
                    🗑
                </button>
            </td>
        `;

    table.appendChild(row);
  });
}

// =============================
// CHỐNG HTML INJECTION
// =============================

function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// =============================
// LẤY GIAO DỊCH TỪ DATABASE
// =============================

async function loadTransactions() {
  try {
    const response = await fetch(API_URL);

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Không thể tải giao dịch");
    }

    allTransactions = result.data || [];

    renderTransactions();

    updateStatistics();
  } catch (error) {
    console.error("Lỗi tải giao dịch:", error);

    alert(
      "Không thể kết nối Backend!\n\n" +
        "Hãy kiểm tra Backend tại:\n" +
        "http://localhost:5000",
    );
  }
}

// =============================
// THÊM GIAO DỊCH
// =============================

document
  .getElementById("transactionForm")
  .addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("transactionName").value.trim();

    const amount = Number(document.getElementById("transactionAmount").value);

    const category = document.getElementById("transactionCategory").value;

    const method = document.getElementById("transactionMethod").value;

    const date = document.getElementById("transactionDate").value;

    const type =
      document.getElementById("transactionType").value || transactionType;

    // Kiểm tra dữ liệu

    if (!name || !amount || amount <= 0 || !date) {
      alert("Vui lòng nhập đầy đủ thông tin!");

      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name: name,

          amount: amount,

          type: type,

          category: category,

          method: method,

          transaction_date: date,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể thêm giao dịch");
      }

      // Thêm giao dịch mới vào danh sách

      allTransactions.unshift(result.data);

      // Hiển thị lại bảng

      renderTransactions();

      // Cập nhật thống kê

      updateStatistics();

      // Reset form

      document.getElementById("transactionForm").reset();

      // Đặt lại loại giao dịch

      transactionType = "expense";

      document.getElementById("transactionType").value = "expense";

      closeModal();

      alert("Đã thêm giao dịch thành công!");
    } catch (error) {
      console.error("Lỗi thêm giao dịch:", error);

      alert("Không thể thêm giao dịch!\n\n" + error.message);
    }
  });

// =============================
// XÓA GIAO DỊCH
// =============================

async function deleteTransaction(id) {
  if (!confirm("Bạn có chắc muốn xóa giao dịch này không?")) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Không thể xóa giao dịch");
    }

    // Xóa khỏi danh sách hiện tại

    allTransactions = allTransactions.filter(
      (transaction) => transaction.id !== id,
    );

    // Hiển thị lại

    renderTransactions();

    // Cập nhật thống kê

    updateStatistics();

    alert("Đã xóa giao dịch!");
  } catch (error) {
    console.error("Lỗi xóa giao dịch:", error);

    alert("Không thể xóa giao dịch!\n\n" + error.message);
  }
}

// =============================
// TÌM KIẾM GIAO DỊCH
// =============================

function searchTransactions() {
  const keyword = document
    .getElementById("searchInput")
    .value.toLowerCase()
    .trim();

  const filteredTransactions = allTransactions.filter((transaction) => {
    const text = `

                ${transaction.name || ""}

                ${transaction.category || ""}

                ${transaction.method || ""}

                ${transaction.type || ""}

                ${transaction.transaction_date || ""}

            `.toLowerCase();

    return text.includes(keyword);
  });

  renderTransactions(filteredTransactions);
}

// =============================
// CLICK RA NGOÀI MODAL
// =============================

document.getElementById("modal").addEventListener("click", function (event) {
  if (event.target === this) {
    closeModal();
  }
});

// =============================
// KHỞI TẠO WEBSITE
// =============================

document.addEventListener("DOMContentLoaded", function () {
  loadTransactions();
});
