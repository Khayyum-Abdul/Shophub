import { RequestHandler } from "express";
import { Order, CheckoutRequest, CheckoutResponse, CartItem } from "@shared/api";

// In-memory storage for orders
const orders: Map<string, Order> = new Map();

export const handleCreateOrder: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const token = authHeader.slice(7);
    const decoded = Buffer.from(token, "base64").toString("utf-8").split(":");
    const [_username, userId] = decoded;

    const { items, paymentMethod } = req.body as CheckoutRequest;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    if (!paymentMethod || !["CARD", "UPI"].includes(paymentMethod)) {
      return res.status(400).json({ error: "Invalid payment method" });
    }

    // Simulate payment (fail 10% of the time)
    const shouldFail = Math.random() < 0.1;

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    // Calculate discount (mock: 5% discount)
    const discount = subtotal * 0.05;
    const total = subtotal - discount;

    const orderId = Math.random().toString(36).substr(2, 9);
    const order: Order = {
      id: orderId,
      userId,
      items,
      subtotal,
      discount,
      total,
      paymentMethod,
      status: shouldFail ? "FAILED" : "PAID",
      createdAt: new Date().toISOString(),
    };

    if (!shouldFail) {
      orders.set(orderId, order);
    }

    const response: CheckoutResponse = {
      success: !shouldFail,
      order: !shouldFail ? order : undefined,
      message: shouldFail ? "Payment failed. Please try again." : "Order placed successfully!",
    };

    res.status(shouldFail ? 400 : 201).json(response);
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};

export const handleGetOrders: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const token = authHeader.slice(7);
    const decoded = Buffer.from(token, "base64").toString("utf-8").split(":");
    const [_username, userId] = decoded;

    const userOrders = Array.from(orders.values()).filter((o) => o.userId === userId);
    res.json({ orders: userOrders });
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};

export const handleGetAllOrders: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // For demo, just return all orders (in production, check if user is ADMIN)
  const allOrders = Array.from(orders.values());
  res.json({ orders: allOrders });
};
