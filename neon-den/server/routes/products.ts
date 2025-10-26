import { RequestHandler } from "express";
import { Product, CreateProductRequest } from "@shared/api";

// In-memory storage for products
const products: Map<string, Product> = new Map();

// Seed products
const seedProducts = [
  {
    id: "1",
    name: "Wireless Headphones",
    category: "Electronics",
    price: 99.99,
    stock: 50,
    discountType: "PERCENT" as const,
    discountValue: 10,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
  },
  {
    id: "2",
    name: "Smartwatch Pro",
    category: "Electronics",
    price: 299.99,
    stock: 30,
    discountType: "FLAT" as const,
    discountValue: 50,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop",
  },
  {
    id: "3",
    name: "Premium T-Shirt",
    category: "Clothing",
    price: 29.99,
    stock: 100,
    discountType: "NONE" as const,
    discountValue: 0,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop",
  },
  {
    id: "4",
    name: "Denim Jeans",
    category: "Clothing",
    price: 79.99,
    stock: 75,
    discountType: "PERCENT" as const,
    discountValue: 15,
    image: "https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500&h=500&fit=crop",
  },
  {
    id: "5",
    name: "JavaScript Handbook",
    category: "Books",
    price: 39.99,
    stock: 200,
    discountType: "NONE" as const,
    discountValue: 0,
    image: "https://images.unsplash.com/photo-1507842217343-583f7270bfba?w=500&h=500&fit=crop",
  },
  {
    id: "6",
    name: "React in Action",
    category: "Books",
    price: 49.99,
    stock: 150,
    discountType: "FLAT" as const,
    discountValue: 10,
    image: "https://images.unsplash.com/photo-1495446815901-a7297e3ffe02?w=500&h=500&fit=crop",
  },
];

seedProducts.forEach((p) => products.set(p.id, p));

export const handleGetProducts: RequestHandler = (_req, res) => {
  res.json({ products: Array.from(products.values()) });
};

export const handleGetProduct: RequestHandler = (req, res) => {
  const product = products.get(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json(product);
};

export const handleCreateProduct: RequestHandler = (req, res) => {
  const { name, category, price, stock, discountType, discountValue, image } =
    req.body as CreateProductRequest;

  if (!name || !category || price === undefined || stock === undefined) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const id = Math.random().toString(36).substr(2, 9);
  const product: Product = {
    id,
    name,
    category,
    price,
    stock,
    discountType: discountType || "NONE",
    discountValue: discountValue || 0,
    image: image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop",
  };

  products.set(id, product);
  res.status(201).json(product);
};

export const handleUpdateProduct: RequestHandler = (req, res) => {
  const product = products.get(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  const { name, category, price, stock, discountType, discountValue, image } =
    req.body as Partial<CreateProductRequest>;

  const updated: Product = {
    ...product,
    name: name ?? product.name,
    category: category ?? product.category,
    price: price ?? product.price,
    stock: stock ?? product.stock,
    discountType: discountType ?? product.discountType,
    discountValue: discountValue ?? product.discountValue,
    image: image ?? product.image,
  };

  products.set(req.params.id, updated);
  res.json(updated);
};

export const handleDeleteProduct: RequestHandler = (req, res) => {
  if (!products.has(req.params.id)) {
    return res.status(404).json({ error: "Product not found" });
  }

  products.delete(req.params.id);
  res.json({ success: true });
};
