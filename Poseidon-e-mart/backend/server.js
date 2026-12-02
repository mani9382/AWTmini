import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || true }));
app.use(express.json());

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["customer", "admin"], default: "customer" }
}, { timestamps: true });
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String, category: { type: String, default: "General" },
  price: { type: Number, required: true, min: 0 },
  image: String, stock: { type: Number, default: 20 }, featured: Boolean
}, { timestamps: true });
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, name: String, price: Number, quantity: Number }],
  total: Number, status: { type: String, default: "Placed" }, shipping: { name: String, address: String, phone: String }
}, { timestamps: true });
const User = mongoose.model("User", userSchema);
const Product = mongoose.model("Product", productSchema);
const Order = mongoose.model("Order", orderSchema);

const tokenFor = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
async function auth(req,res,next) {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ message: "Please sign in first." });
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ message: "Session expired. Please sign in again." }); }
}
function admin(req,res,next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Admin access required." });
  next();
}
app.get("/api/health", (_req,res) => res.json({ status: "ok", service: "Poseidon e mart API" }));

app.post("/api/auth/register", async (req,res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: "Enter your name, email and a password of at least 6 characters." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "An account with this email already exists." });
    const role = email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase() ? "admin" : "customer";
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role });
    res.status(201).json({ token: tokenFor(user), user: { id:user._id, name:user.name, email:user.email, role:user.role } });
  } catch (e) { res.status(500).json({ message: "Could not create account." }); }
});
app.post("/api/auth/login", async (req,res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Invalid email or password." });
  res.json({ token: tokenFor(user), user: { id:user._id, name:user.name, email:user.email, role:user.role } });
});
app.get("/api/products", async (req,res) => {
  const filter = {};
  if (req.query.category && req.query.category !== "All") filter.category = req.query.category;
  if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };
  res.json(await Product.find(filter).sort({ featured: -1, createdAt: -1 }));
});
app.get("/api/products/:id", async (req,res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found." });
  res.json(product);
});
app.post("/api/products", auth, admin, async (req,res) => {
  try { res.status(201).json(await Product.create(req.body)); }
  catch { res.status(400).json({ message: "Invalid product details." }); }
});
app.put("/api/products/:id", auth, admin, async (req,res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new:true, runValidators:true });
  if (!p) return res.status(404).json({ message:"Product not found." });
  res.json(p);
});
app.delete("/api/products/:id", auth, admin, async (req,res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (!p) return res.status(404).json({ message:"Product not found." });
  res.json({ message:"Product deleted." });
});
app.post("/api/orders", auth, async (req,res) => {
  try {
    const { items, shipping } = req.body;
    if (!Array.isArray(items) || !items.length || !shipping?.name || !shipping?.address || !shipping?.phone) return res.status(400).json({ message:"Complete your cart and shipping details." });
    const ids = items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: ids } });
    const orderItems = items.map(i => {
      const p = products.find(p => p._id.toString() === i.productId);
      if (!p || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > p.stock) throw new Error("A product is unavailable or has insufficient stock.");
      return { product:p._id, name:p.name, price:p.price, quantity:i.quantity };
    });
    const total = orderItems.reduce((sum,i) => sum + i.price*i.quantity, 0);
    const order = await Order.create({ user:req.user.id, items:orderItems, total, shipping });
    for (const i of orderItems) await Product.findByIdAndUpdate(i.product, { $inc:{ stock:-i.quantity } });
    res.status(201).json(order);
  } catch (e) { res.status(400).json({ message:e.message || "Could not place order." }); }
});
app.get("/api/orders/mine", auth, async (req,res) => res.json(await Order.find({ user:req.user.id }).sort({ createdAt:-1 })));

app.use((err,_req,res,_next) => { console.error(err); res.status(500).json({ message:"Unexpected server error." }); });
const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI).then(() => {
  app.listen(port, () => console.log(`Poseidon e mart API listening on ${port}`));
}).catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
