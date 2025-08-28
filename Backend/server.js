const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./Routes/autoroutes");
const incomeroutes = require("./Routes/incomeroutes");
const expenseRoutes = require("./Routes/expenseroutes");
const dashboardRoutes = require("./Routes/dashboardroutes");
const uploadRoutes = require("./Routes/uploadroutes");
const uploadTransaction = require("./Routes/uploadtransactions");
const reportRoutes = require("./Routes/reportRoutes");
require("dotenv").config();

const app = express();
connectDB();
app.use(express.json());
app.use(cors({
  origin: ['http://localhost:5173','https://youruniquefinance123.loca.lt','http://192.168.29.104:5173'],
  credentials: true,
}));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/income", incomeroutes);
app.use("/api/expense", expenseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/upload", uploadRoutes); // 🚀 added this
app.use("/api/excel", uploadTransaction); // 🚀 added this
app.use("/api/report", reportRoutes);


const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
