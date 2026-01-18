import express from "express"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import cors from "cors"
import dotenv from "dotenv"
import { Socket } from "socket.io"
import cookieParser from "cookie-parser"
import connectDB from "./config/db.js"
import http from "http";
import { Server } from "socket.io";
import userRoutes from "./routes/userRoutes.js"
import documentRoutes from "./routes/documentRoutes.js"
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

console.log("✅ Loaded MONGO_URL:", process.env.MONGO_URL);

connectDB();
const app = express();


app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173", // React frontend
    credentials: true,
  })
);
app.get("/", (req, res) => {
  res.send("API is running...");
});
app.use("/api/user", userRoutes);
app.use("/api/documents", documentRoutes);

const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join-document", (docId) => {
    socket.join(docId);
  });

  socket.on("doc-change", (data) => {
    socket.to(data.docId).emit("receive-change", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

