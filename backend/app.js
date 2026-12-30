const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/taskRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

// Allow requests only from our React frontend origin
app.use(
  cors({
    origin: clientUrl,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Health check endpoint to verify the server is running
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "TaskFlow API is running",
    timestamp: new Date().toISOString(),
  });
});

// Task CRUD routes
app.use("/api/tasks", taskRoutes);

// 404 and error handling middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;
