import { RequestHandler } from "express";
import { LoginRequest, RegisterRequest, AuthResponse } from "@shared/api";

// In-memory storage for demo (replace with DB in production)
const users: Map<string, { id: string; username: string; password: string; role: string }> = new Map();

// Seed default admin user
users.set("admin", {
  id: "1",
  username: "admin",
  password: "admin123",
  role: "ADMIN",
});

export const handleLogin: RequestHandler = (req, res) => {
  const { username, password } = req.body as LoginRequest;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const user = users.get(username);
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = Buffer.from(`${username}:${user.id}`).toString("base64");
  const response: AuthResponse = {
    user: {
      id: user.id,
      username: user.username,
      role: user.role as "CUSTOMER" | "ADMIN",
    },
    token,
  };

  res.json(response);
};

export const handleRegister: RequestHandler = (req, res) => {
  const { username, password } = req.body as RegisterRequest;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  if (username.length < 3 || password.length < 6) {
    return res.status(400).json({ error: "Username must be 3+ chars, password 6+" });
  }

  if (users.has(username)) {
    return res.status(400).json({ error: "Username already exists" });
  }

  const id = Math.random().toString(36).substr(2, 9);
  users.set(username, {
    id,
    username,
    password,
    role: "CUSTOMER",
  });

  const token = Buffer.from(`${username}:${id}`).toString("base64");
  const response: AuthResponse = {
    user: {
      id,
      username,
      role: "CUSTOMER",
    },
    token,
  };

  res.json(response);
};

export const handleGetMe: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const token = authHeader.slice(7);
    const decoded = Buffer.from(token, "base64").toString("utf-8").split(":");
    const [username, userId] = decoded;

    const user = users.get(username);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(401).json({ error: "Invalid token" });
  }
};
