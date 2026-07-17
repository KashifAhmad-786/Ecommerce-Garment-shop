var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_config = require("dotenv/config");
var import_express5 = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_cors = __toESM(require("cors"), 1);

// src/backend/db.ts
var import_mongoose = __toESM(require("mongoose"), 1);
var connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.error("\u274C MONGODB_URI environment variable is not set");
      console.error("   Set it in your .env.local file or environment");
      console.error("   Example: mongodb+srv://user:password@cluster.mongodb.net/aura");
      throw new Error("MONGODB_URI not configured");
    }
    if (!process.env.MONGODB_URI.startsWith("mongodb")) {
      console.error('\u274C MONGODB_URI must start with "mongodb" or "mongodb+srv"');
      throw new Error("Invalid MongoDB URI format");
    }
    console.log("\u{1F504} Connecting to MongoDB...");
    const conn = await import_mongoose.default.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 1e4,
      socketTimeoutMS: 1e4,
      maxPoolSize: 10,
      minPoolSize: 5
    });
    console.log(`\u2705 MongoDB Connected Successfully`);
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error("\u274C MongoDB Connection Failed");
    console.error(`   Error: ${error.message}`);
    if (error.message.includes("ECONNREFUSED")) {
      console.error("   Hint: MongoDB server might not be running locally");
    } else if (error.message.includes("ENOTFOUND") || error.message.includes("getaddrinfo")) {
      console.error("   Hint: Check your network connection or MongoDB URI");
    } else if (error.message.includes("authentication failed")) {
      console.error("   Hint: Check your MongoDB credentials in the URI");
    }
    console.error("\n\u{1F4CB} To fix this:");
    console.error("   1. Set MONGODB_URI in .env.local");
    console.error("   2. Ensure MongoDB is running and accessible");
    console.error("   3. Check credentials in connection string");
    process.exit(1);
  }
};
var db_default = connectDB;

// src/backend/routes/auth.ts
var import_express = __toESM(require("express"), 1);
var import_jsonwebtoken2 = __toESM(require("jsonwebtoken"), 1);
var import_mongoose4 = __toESM(require("mongoose"), 1);

// src/backend/models/User.ts
var import_mongoose2 = __toESM(require("mongoose"), 1);
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var userSchema = new import_mongoose2.default.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, required: true, default: false }
}, { timestamps: true });
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await import_bcryptjs.default.compare(enteredPassword, this.password);
};
userSchema.pre("save", async function() {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await import_bcryptjs.default.genSalt(10);
  this.password = await import_bcryptjs.default.hash(this.password, salt);
});
var User = import_mongoose2.default.model("User", userSchema);
var User_default = User;

// src/backend/middleware/auth.ts
var import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
var import_mongoose3 = __toESM(require("mongoose"), 1);

// src/backend/mockData.ts
var mockUsers = [
  { _id: "mock_admin", name: "Mock Admin", email: "admin@admin.com", isAdmin: true, password: "admin" },
  { _id: "mock_user", name: "Mock User", email: "user@example.com", isAdmin: false, password: "password" }
];

// src/backend/middleware/auth.ts
var hasMongo = () => process.env.MONGODB_URI && process.env.MONGODB_URI.startsWith("mongodb") && import_mongoose3.default.connection.readyState === 1;
var protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = import_jsonwebtoken.default.verify(token, process.env.JWT_SECRET || "fallback_secret");
      if (!hasMongo()) {
        const mockUser = mockUsers.find((u) => u._id === decoded.id);
        if (mockUser) {
          req.user = { _id: mockUser._id, name: mockUser.name, email: mockUser.email, isAdmin: mockUser.isAdmin };
          return next();
        }
        res.status(401).json({ message: "Not authorized, user not found" });
        return;
      }
      const user = await User_default.findById(decoded.id).select("-password");
      if (!user) {
        res.status(401).json({ message: "Not authorized, user not found" });
        return;
      }
      req.user = user;
      next();
    } catch (error) {
      res.status(401).json({ message: "Not authorized, token failed" });
      return;
    }
  }
  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
    return;
  }
};
var admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).json({ message: "Not authorized as an admin" });
  }
};

// src/backend/routes/auth.ts
var router = import_express.default.Router();
var hasMongo2 = () => process.env.MONGODB_URI && process.env.MONGODB_URI.startsWith("mongodb") && import_mongoose4.default.connection.readyState === 1;
var generateToken = (id) => {
  return import_jsonwebtoken2.default.sign({ id }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "30d"
  });
};
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!hasMongo2()) {
    const mockUser = mockUsers.find((u) => u.email === email);
    if (mockUser) {
      return res.json({ _id: mockUser._id, name: mockUser.name, email: mockUser.email, isAdmin: mockUser.isAdmin, token: generateToken(mockUser._id) });
    }
    return res.status(401).json({ message: "Invalid email or password" });
  }
  const user = await User_default.findOne({ email });
  if (user && await user.matchPassword(password)) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id.toString())
    });
  } else {
    res.status(401).json({ message: "Invalid email or password" });
  }
});
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!hasMongo2()) {
    const exists = mockUsers.find((u) => u.email === email);
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }
    const newUser = { _id: email, name, email, isAdmin: false, password };
    mockUsers.push(newUser);
    return res.status(201).json({ _id: newUser._id, name: newUser.name, email: newUser.email, isAdmin: newUser.isAdmin, token: generateToken(newUser._id) });
  }
  const userExists = await User_default.findOne({ email });
  if (userExists) {
    return res.status(400).json({ message: "User already exists" });
  }
  const user = await User_default.create({
    name,
    email,
    password
  });
  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id.toString())
    });
  } else {
    res.status(400).json({ message: "Invalid user data" });
  }
});
router.get("/profile", protect, async (req, res) => {
  if (!hasMongo2()) {
    return res.json({ _id: req.user._id, name: req.user.name, email: req.user.email, isAdmin: req.user.isAdmin });
  }
  const user = await User_default.findById(req.user._id);
  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
});
router.get("/", protect, async (req, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Not authorized as admin" });
  }
  if (!hasMongo2()) {
    return res.json(mockUsers.map((u) => ({ _id: u._id, name: u.name, email: u.email, isAdmin: u.isAdmin })));
  }
  const users = await User_default.find({});
  res.json(users);
});
router.delete("/:id", protect, async (req, res) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Not authorized as admin" });
  }
  if (!hasMongo2()) {
    const idx = mockUsers.findIndex((u) => u._id === req.params.id);
    if (idx !== -1) {
      mockUsers.splice(idx, 1);
      return res.json({ message: "User removed" });
    }
    return res.status(404).json({ message: "User not found" });
  }
  const user = await User_default.findById(req.params.id);
  if (user) {
    await User_default.findByIdAndDelete(req.params.id);
    res.json({ message: "User removed" });
  } else {
    res.status(404).json({ message: "User not found" });
  }
});
var auth_default = router;

// src/backend/routes/products.ts
var import_express2 = __toESM(require("express"), 1);

// src/backend/models/Product.ts
var import_mongoose5 = __toESM(require("mongoose"), 1);
var productSchema = new import_mongoose5.default.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  images: [{ type: String }],
  // Array of base64 strings or URLs
  sizes: [{ type: String }],
  colors: [{ type: String }],
  stock: { type: Number, required: true, default: 0 },
  rating: { type: Number, required: true, default: 0 },
  numReviews: { type: Number, required: true, default: 0 }
}, { timestamps: true });
var Product = import_mongoose5.default.model("Product", productSchema);
var Product_default = Product;

// src/backend/routes/products.ts
var router2 = import_express2.default.Router();
var validateProductData = (data) => {
  const errors = [];
  if (!data.title || typeof data.title !== "string" || data.title.trim().length === 0) {
    errors.push("Title is required and must be a non-empty string");
  }
  if (!data.price || typeof data.price !== "number" || data.price <= 0) {
    errors.push("Price is required and must be a positive number");
  }
  if (!data.category || typeof data.category !== "string") {
    errors.push("Category is required");
  }
  if (data.stock === void 0 || typeof data.stock !== "number" || data.stock < 0) {
    errors.push("Stock must be a non-negative number");
  }
  if (!Array.isArray(data.sizes)) {
    errors.push("Sizes must be an array");
  }
  if (!Array.isArray(data.colors)) {
    errors.push("Colors must be an array");
  }
  return { valid: errors.length === 0, errors };
};
router2.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } }
      ];
    }
    const total = await Product_default.countDocuments(filter);
    const products = await Product_default.find(filter).limit(limit).skip(skip).lean();
    res.json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});
router2.get("/:id", async (req, res) => {
  try {
    const product = await Product_default.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, error: "Invalid product ID" });
    }
    console.error("Error fetching product:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});
router2.post("/", protect, admin, async (req, res) => {
  try {
    const { valid, errors } = validateProductData(req.body);
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }
    const product = new Product_default({
      title: req.body.title.trim(),
      price: req.body.price,
      description: req.body.description || "",
      images: req.body.images || [],
      category: req.body.category,
      stock: req.body.stock || 0,
      sizes: req.body.sizes || [],
      colors: req.body.colors || []
    });
    const createdProduct = await product.save();
    res.status(201).json({ success: true, data: createdProduct });
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ success: false, error: "Error creating product" });
  }
});
router2.put("/:id", protect, admin, async (req, res) => {
  try {
    let product = await Product_default.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    if (Object.keys(req.body).length > 0) {
      const { valid, errors } = validateProductData({ ...product.toObject(), ...req.body });
      if (!valid) {
        return res.status(400).json({ success: false, errors });
      }
    }
    if (req.body.title !== void 0) product.title = req.body.title;
    if (req.body.price !== void 0) product.price = req.body.price;
    if (req.body.description !== void 0) product.description = req.body.description;
    if (req.body.images !== void 0) product.images = req.body.images;
    if (req.body.category !== void 0) product.category = req.body.category;
    if (req.body.stock !== void 0) product.stock = req.body.stock;
    if (req.body.sizes !== void 0) product.sizes = req.body.sizes;
    if (req.body.colors !== void 0) product.colors = req.body.colors;
    const updatedProduct = await product.save();
    res.json({ success: true, data: updatedProduct });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, error: "Invalid product ID" });
    }
    console.error("Error updating product:", error);
    res.status(500).json({ success: false, error: "Error updating product" });
  }
});
router2.delete("/:id", protect, admin, async (req, res) => {
  try {
    const product = await Product_default.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    await Product_default.deleteOne({ _id: product._id });
    res.json({ success: true, message: "Product removed successfully" });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, error: "Invalid product ID" });
    }
    console.error("Error deleting product:", error);
    res.status(500).json({ success: false, error: "Error deleting product" });
  }
});
var products_default = router2;

// src/backend/routes/orders.ts
var import_express3 = __toESM(require("express"), 1);

// src/backend/models/Order.ts
var import_mongoose6 = __toESM(require("mongoose"), 1);
var orderSchema = new import_mongoose6.default.Schema({
  user: {
    type: import_mongoose6.default.Schema.Types.ObjectId,
    required: true,
    ref: "User"
  },
  orderItems: [
    {
      name: { type: String, required: true },
      qty: { type: Number, required: true },
      image: { type: String },
      price: { type: Number, required: true },
      product: {
        type: import_mongoose6.default.Schema.Types.ObjectId,
        required: true,
        ref: "Product"
      },
      size: { type: String },
      color: { type: String }
    }
  ],
  shippingAddress: {
    fullName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true }
  },
  paymentMethod: {
    type: String,
    required: true,
    default: "Cash on Delivery"
  },
  itemsPrice: {
    type: Number,
    required: true,
    default: 0
  },
  shippingPrice: {
    type: Number,
    required: true,
    default: 0
  },
  totalPrice: {
    type: Number,
    required: true,
    default: 0
  },
  orderStatus: {
    type: String,
    required: true,
    default: "Pending",
    enum: ["Pending", "Shipped", "Delivered", "Cancelled"]
  },
  deliveredAt: {
    type: Date
  },
  notes: {
    type: String
  }
}, { timestamps: true });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
var Order = import_mongoose6.default.model("Order", orderSchema);
var Order_default = Order;

// src/backend/routes/orders.ts
var router3 = import_express3.default.Router();
var validateOrderData = (data) => {
  const errors = [];
  if (!Array.isArray(data.orderItems) || data.orderItems.length === 0) {
    errors.push("Order items must be a non-empty array");
  }
  if (!data.shippingAddress || typeof data.shippingAddress !== "object") {
    errors.push("Shipping address is required");
  } else {
    const { fullName, phoneNumber, address, city, postalCode } = data.shippingAddress;
    if (!fullName) errors.push("Full name is required");
    if (!phoneNumber) errors.push("Phone number is required");
    if (!address) errors.push("Address is required");
    if (!city) errors.push("City is required");
    if (!postalCode) errors.push("Postal code is required");
  }
  if (!data.totalPrice || typeof data.totalPrice !== "number" || data.totalPrice <= 0) {
    errors.push("Total price must be a positive number");
  }
  return { valid: errors.length === 0, errors };
};
router3.post("/", protect, async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice
    } = req.body;
    const { valid, errors } = validateOrderData(req.body);
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }
    const order = new Order_default({
      orderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod: paymentMethod || "Cash on Delivery",
      itemsPrice,
      shippingPrice,
      totalPrice,
      orderStatus: "Pending"
    });
    const createdOrder = await order.save();
    const populatedOrder = await createdOrder.populate("user", "name email");
    res.status(201).json({ success: true, data: populatedOrder });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ success: false, error: "Error creating order" });
  }
});
router3.get("/myorders", protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const total = await Order_default.countDocuments({ user: req.user._id });
    const orders = await Order_default.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(limit).skip(skip).lean();
    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ success: false, error: "Error fetching orders" });
  }
});
router3.get("/", protect, admin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const total = await Order_default.countDocuments();
    const orders = await Order_default.find({}).populate("user", "name email").sort({ createdAt: -1 }).limit(limit).skip(skip).lean();
    res.json({
      success: true,
      data: orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({ success: false, error: "Error fetching orders" });
  }
});
router3.put("/:id/status", protect, admin, async (req, res) => {
  try {
    const { orderStatus } = req.body;
    if (!orderStatus || !["Pending", "Shipped", "Delivered", "Cancelled"].includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        error: "Invalid order status. Must be: Pending, Shipped, Delivered, or Cancelled"
      });
    }
    let order = await Order_default.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: "Order not found" });
    }
    order.orderStatus = orderStatus;
    if (orderStatus === "Delivered") {
      order.isDelivered = true;
      order.deliveredAt = /* @__PURE__ */ new Date();
    } else if (orderStatus === "Cancelled") {
      order.isDelivered = false;
      order.deliveredAt = void 0;
    }
    const updatedOrder = await order.save();
    const populatedOrder = await updatedOrder.populate("user", "name email");
    res.json({ success: true, data: populatedOrder });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, error: "Invalid order ID" });
    }
    console.error("Error updating order status:", error);
    res.status(500).json({ success: false, error: "Error updating order status" });
  }
});
router3.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order_default.findById(req.params.id).populate("user", "name email");
    if (!order) {
      return res.status(404).json({ success: false, error: "Order not found" });
    }
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      return res.status(403).json({ success: false, error: "Not authorized to view this order" });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    if (error.kind === "ObjectId") {
      return res.status(400).json({ success: false, error: "Invalid order ID" });
    }
    console.error("Error fetching order:", error);
    res.status(500).json({ success: false, error: "Error fetching order" });
  }
});
var orders_default = router3;

// src/backend/routes/chat.ts
var import_express4 = __toESM(require("express"), 1);
var import_genai = require("@google/genai");
var router4 = import_express4.default.Router();
var apiKey = process.env.GEMINI_API_KEY;
var ai = null;
if (apiKey) {
  ai = new import_genai.GoogleGenAI({ apiKey });
} else {
  console.warn("GEMINI_API_KEY is not set in environment variables.");
}
router4.post("/", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: "Message is required" });
    }
    if (!ai) {
      const activeKey = process.env.GEMINI_API_KEY || apiKey;
      if (activeKey) {
        ai = new import_genai.GoogleGenAI({ apiKey: activeKey });
      }
    }
    if (!ai) {
      return res.status(500).json({
        success: false,
        error: "Gemini API key is not configured. Please add it to your .env file."
      });
    }
    const systemInstruction = "You are the Aura Garments Virtual Assistant, a friendly, professional AI designed to help users with sizing, product recommendations, style tips, and order queries. Keep your responses concise, stylish, and polite (max 2-3 sentences unless explaining steps). Feel free to use appropriate emojis. If the user talks in Urdu, Hindi, or Roman Urdu/Hindi (e.g. 'ye product kitne ka h', 'kese ho', 'salam'), respond in friendly Roman Urdu or Urdu/Hindi as appropriate. Guide them politely. Keep in mind we sell premium organic apparel like T-Shirts, Jackets, and Accessories. Do not make up fake promotions. If asked about prices or specifics, tell them to check the 'Products' section or browse the collection.";
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      history: history || [],
      config: {
        systemInstruction,
        temperature: 0.7
      }
    });
    const response = await chat.sendMessage({ message });
    const updatedHistory = await chat.getHistory();
    res.json({
      success: true,
      text: response.text,
      history: updatedHistory
    });
  } catch (error) {
    console.error("Error in chat API:", error);
    res.status(500).json({
      success: false,
      error: "An error occurred while communicating with the AI. Please try again.",
      details: error.message
    });
  }
});
var chat_default = router4;

// server.ts
var app = (0, import_express5.default)();
var PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3e3;
app.use((0, import_cors.default)());
app.use(import_express5.default.json({ limit: "50mb" }));
app.use(import_express5.default.urlencoded({ limit: "50mb", extended: true }));
app.use("/api/users", auth_default);
app.use("/api/products", products_default);
app.use("/api/orders", orders_default);
app.use("/api/chat", chat_default);
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", environment: process.env.NODE_ENV, mongoConfigured: !!process.env.MONGODB_URI });
});
async function startServer() {
  await db_default();
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express5.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
