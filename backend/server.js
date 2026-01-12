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
dotenv.config();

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
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
app.get("/", (req, res) => {
  res.send("API is running...");
});
app.use("/api/user", userRoutes);
app.use("/api/documents", documentRoutes);


const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173"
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



