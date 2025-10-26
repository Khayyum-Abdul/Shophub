import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleLogin, handleRegister, handleGetMe } from "./routes/auth";
import {
  handleGetProducts,
  handleGetProduct,
  handleCreateProduct,
  handleUpdateProduct,
  handleDeleteProduct,
} from "./routes/products";
import { handleCreateOrder, handleGetOrders, handleGetAllOrders } from "./routes/orders";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Auth routes
  app.post("/api/auth/login", handleLogin);
  app.post("/api/auth/register", handleRegister);
  app.get("/api/auth/me", handleGetMe);

  // Products routes
  app.get("/api/products", handleGetProducts);
  app.get("/api/products/:id", handleGetProduct);
  app.post("/api/products", handleCreateProduct);
  app.put("/api/products/:id", handleUpdateProduct);
  app.delete("/api/products/:id", handleDeleteProduct);

  // Orders routes
  app.post("/api/orders", handleCreateOrder);
  app.get("/api/orders", handleGetOrders);
  app.get("/api/orders/admin/all", handleGetAllOrders);

  return app;
}
