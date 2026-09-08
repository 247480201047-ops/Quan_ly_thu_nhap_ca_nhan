const sql = require("mssql/msnodesqlv8");
require("dotenv").config();

const config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    trustedConnection: true,
    trustServerCertificate: true,
  },
};

let pool;

async function connectDB() {
  try {
    pool = await sql.connect(config);
    console.log("Đã kết nối SQL Server thành công!");
    return pool;
  } catch (error) {
    console.error("Lỗi kết nối SQL Server:");
    console.error(error.message);
    throw error;
  }
}

function getPool() {
  if (!pool) {
    throw new Error("Database chưa được kết nối!");
  }

  return pool;
}

module.exports = {
  sql,
  connectDB,
  getPool,
};
