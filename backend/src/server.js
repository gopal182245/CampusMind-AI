const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const { Server } = require("socket.io");

const config = require("./config/env");
const connectDatabase = require("./config/database");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/authRoutes");
const workflowRoutes = require("./routes/workflowRoutes");
const integrationRoutes = require("./routes/integrationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const healthRoutes = require("./routes/healthRoutes");
const askRoutes = require("./routes/askRoutes");
const documentRoutes = require("./routes/documentRoutes");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.clientUrl,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.set("io", io);

app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);
app.use(helmet());
app.use(compression());
app.use(morgan("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({ success: true, message: "Agentflow AI backend is running." });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/workflows", workflowRoutes);
app.use("/api/integrations", integrationRoutes.router);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ask", askRoutes);
app.use("/api/documents", documentRoutes);

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);
  socket.on("join-execution", (executionId) => {
    if (executionId) socket.join(`execution:${executionId}`);
  });
  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

app.use(errorHandler);

async function startServer() {
  try {
    await connectDatabase();
    server.listen(config.port, () => {
      console.log(`Agentflow AI backend running on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error("Server startup failed:");
    console.error(error);
    process.exit(1);
  }
}

startServer();