const express = require("express");
const cors = require("cors");

const { sql, connectDB, getPool } = require("./database");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Kiểm tra Backend
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend QuanLyChiTieuCaNhan đang hoạt động!",
  });
});

// API test
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Frontend có thể kết nối với Backend!",
  });
});

// GET - Lấy danh sách giao dịch
app.get("/api/transactions", async (req, res) => {
  try {
    const pool = getPool();

    const result = await pool.request().query(`
            SELECT *
            FROM Transactions
            ORDER BY transaction_date DESC, id DESC
        `);

    res.json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Không thể lấy danh sách giao dịch",
      error: error.message,
    });
  }
});

// POST - Thêm giao dịch
app.post("/api/transactions", async (req, res) => {
  try {
    const { name, amount, type, category, method, transaction_date } = req.body;

    if (!name || !amount || !type || !transaction_date) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin!",
      });
    }

    const pool = getPool();

    const result = await pool
      .request()
      .input("name", sql.NVarChar(255), name)
      .input("amount", sql.Decimal(18, 2), amount)
      .input("type", sql.NVarChar(20), type)
      .input("category", sql.NVarChar(100), category || null)
      .input("method", sql.NVarChar(100), method || null)
      .input("transaction_date", sql.Date, transaction_date).query(`
                INSERT INTO Transactions
                (
                    name,
                    amount,
                    type,
                    category,
                    method,
                    transaction_date
                )
                OUTPUT INSERTED.*
                VALUES
                (
                    @name,
                    @amount,
                    @type,
                    @category,
                    @method,
                    @transaction_date
                )
            `);

    res.status(201).json({
      success: true,
      message: "Thêm giao dịch thành công!",
      data: result.recordset[0],
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Không thể thêm giao dịch",
      error: error.message,
    });
  }
});

// DELETE - Xóa giao dịch
app.delete("/api/transactions/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "ID không hợp lệ!",
      });
    }

    const pool = getPool();

    const result = await pool.request().input("id", sql.Int, id).query(`
                DELETE FROM Transactions
                WHERE id = @id
            `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy giao dịch!",
      });
    }

    res.json({
      success: true,
      message: "Xóa giao dịch thành công!",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Không thể xóa giao dịch",
      error: error.message,
    });
  }
});

// Kết nối Database trước khi chạy Server
async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Backend đang chạy tại http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Không thể khởi động Backend.");
  }
}

startServer();
