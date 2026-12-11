import "dotenv/config";
import express from "express";
import session from "express-session";
import connectSqlite3 from "connect-sqlite3";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { db, initializeDatabase } from "./src/db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const SQLiteStore = connectSqlite3(session);
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === "production";
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  if (isProd) throw new Error("SESSION_SECRET must be at least 32 characters in production.");
  console.warn("WARNING: Set a random SESSION_SECRET in .env before deployment.");
}
initializeDatabase();
fs.mkdirSync(path.join(__dirname, "uploads"), { recursive: true });

app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "same-site" } }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(session({
  store: new SQLiteStore({ db: "sessions.sqlite", dir: path.join(__dirname, "data") }),
  name: "dgh.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret-please",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: isProd, maxAge: 8 * 60 * 60 * 1000 }
}));
app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }));
app.use("/uploads", express.static(path.join(__dirname, "uploads"), { fallthrough: false, maxAge: "7d" }));
app.use(express.static(path.join(__dirname, "public")));

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, "uploads")),
  filename: (_req, file, cb) => cb(null, randomUUID() + path.extname(file.originalname).toLowerCase())
});
const upload = multer({
  storage: imageStorage, limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype))
});
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const requireAdmin = (req, res, next) => req.session?.user?.role === "admin" ? next() : res.status(401).json({ error: "Vui lòng đăng nhập quản trị." });
const clean = value => String(value ?? "").trim();
const companySettings = () => ({
  phone: process.env.COMPANY_PHONE || "",
  address: process.env.COMPANY_ADDRESS || "",
  mapsUrl: process.env.GOOGLE_MAPS_URL || ""
});

app.get("/api/health", (_req, res) => res.json({ status: "ok", database: "sqlite" }));
app.get("/api/settings/public", (_req, res) => res.json(companySettings()));
app.get("/api/products", (_req, res) => {
  const rows = db.prepare("SELECT * FROM products WHERE visibility = 'public' ORDER BY created_at DESC").all();
  res.json(rows.map(p => ({ ...p, colors: JSON.parse(p.colors || "[]"), images: JSON.parse(p.images || "[]") })));
});
app.get("/api/news", (_req, res) => res.json(db.prepare("SELECT id,title,slug,category,summary,body,cover_image,created_at FROM news WHERE status='published' ORDER BY published_at DESC").all()));
app.post("/api/inquiries", (req, res) => {
  const { name, phone, email, type, message } = req.body || {};
  if (!clean(name) || !/^[0-9+ .()-]{9,16}$/.test(clean(phone)) || !clean(type) || !clean(message)) return res.status(400).json({ error: "Vui lòng kiểm tra các trường bắt buộc." });
  const result = db.prepare("INSERT INTO inquiries(name,phone,email,type,message) VALUES(?,?,?,?,?)").run(clean(name), clean(phone), clean(email), clean(type), clean(message));
  res.status(201).json({ id: result.lastInsertRowid, message: "Đã tiếp nhận yêu cầu. Nhân viên sẽ liên hệ khi thông tin liên hệ được xác minh." });
});
app.post("/api/reviews", (req, res) => {
  const { name, phone, rating, content, product_name } = req.body || {};
  if (!clean(name) || !/^[0-9+ .()-]{9,16}$/.test(clean(phone)) || !Number.isInteger(Number(rating)) || Number(rating)<1 || Number(rating)>5 || clean(content).length<8) return res.status(400).json({ error: "Thông tin đánh giá chưa hợp lệ." });
  const result = db.prepare("INSERT INTO reviews(name,phone,rating,product_name,content,status) VALUES(?,?,?,?,?,'pending')").run(clean(name), clean(phone), Number(rating), clean(product_name), clean(content));
  res.status(201).json({ id: result.lastInsertRowid, message: "Đánh giá đã được gửi và đang chờ quản trị viên duyệt." });
});

app.post("/api/auth/login", asyncRoute(async (req,res) => {
  const { username, password } = req.body || {};
  const user = db.prepare("SELECT id,username,password_hash,role FROM users WHERE username=?").get(clean(username));
  const bcrypt = await import("bcryptjs");
  if (!user || !(await bcrypt.default.compare(String(password || ""), user.password_hash))) return res.status(401).json({ error: "Tên đăng nhập hoặc mật khẩu không đúng." });
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: "Không thể tạo phiên đăng nhập." });
    req.session.user = { id: user.id, username: user.username, role: user.role };
    res.json({ user: req.session.user });
  });
}));
app.post("/api/auth/logout", requireAdmin, (req,res) => req.session.destroy(() => res.json({ ok: true })));
app.get("/api/auth/me", (req,res) => res.json({ user: req.session?.user || null }));

app.get("/api/admin/summary", requireAdmin, (_req,res) => {
  res.json({
    products: db.prepare("SELECT COUNT(*) n FROM products").get().n,
    orders: db.prepare("SELECT COUNT(*) n FROM orders").get().n,
    inquiries: db.prepare("SELECT COUNT(*) n FROM inquiries WHERE status='new'").get().n,
    reviews: db.prepare("SELECT COUNT(*) n FROM reviews WHERE status='pending'").get().n,
    stock: db.prepare("SELECT COALESCE(SUM(stock),0) n FROM products").get().n
  });
});
app.get("/api/admin/products", requireAdmin, (_req,res) => res.json(db.prepare("SELECT * FROM products ORDER BY created_at DESC").all().map(p=>({...p,colors:JSON.parse(p.colors||"[]"),images:JSON.parse(p.images||"[]")}))));
app.post("/api/admin/products", requireAdmin, upload.array("images",8), (req,res) => {
  const b=req.body, name=clean(b.name), price=Number(b.price), stock=Number(b.stock);
  if(!name || !Number.isFinite(price) || price<0 || !Number.isInteger(stock) || stock<0) return res.status(400).json({error:"Tên, giá hoặc tồn kho không hợp lệ."});
  const images=(req.files||[]).map(f=>"/uploads/"+f.filename);
  const result=db.prepare("INSERT INTO products(name,category,price,stock,engine,colors,images,status,visibility) VALUES(?,?,?,?,?,?,?,?,?)").run(name,clean(b.category)||"Xe máy",price,stock,clean(b.engine),JSON.stringify(clean(b.colors).split(",").map(x=>x.trim()).filter(Boolean)),JSON.stringify(images),stock===0?"sold_out":"active",b.visibility==="hidden"?"hidden":"public");
  res.status(201).json({id:result.lastInsertRowid});
});
app.patch("/api/admin/products/:id", requireAdmin, upload.array("images",8), (req,res) => {
  const old=db.prepare("SELECT * FROM products WHERE id=?").get(Number(req.params.id)); if(!old) return res.status(404).json({error:"Không tìm thấy sản phẩm."});
  const b=req.body, stock=b.stock===undefined?old.stock:Number(b.stock), price=b.price===undefined?old.price:Number(b.price);
  if(!Number.isInteger(stock)||stock<0||!Number.isFinite(price)||price<0) return res.status(400).json({error:"Giá hoặc tồn kho không hợp lệ."});
  const images=[...JSON.parse(old.images||"[]"),...(req.files||[]).map(f=>"/uploads/"+f.filename)];
  const status=stock===0?"sold_out":(b.status==="inactive"?"inactive":"active");
  db.prepare("UPDATE products SET name=?,category=?,price=?,stock=?,engine=?,colors=?,images=?,status=?,visibility=? WHERE id=?")
    .run(clean(b.name)||old.name,clean(b.category)||old.category,price,stock,clean(b.engine)||old.engine,JSON.stringify(b.colors===undefined?JSON.parse(old.colors||"[]"):clean(b.colors).split(",").map(x=>x.trim()).filter(Boolean)),JSON.stringify(images),status,b.visibility==="hidden"?"hidden":"public",old.id);
  res.json({ok:true});
});
app.delete("/api/admin/products/:id", requireAdmin, (req,res) => { db.prepare("UPDATE products SET visibility='hidden' WHERE id=?").run(Number(req.params.id)); res.json({ok:true}); });

app.get("/api/admin/orders", requireAdmin, (_req,res)=>res.json(db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all()));
app.get("/api/admin/inquiries", requireAdmin, (_req,res)=>res.json(db.prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all()));
app.patch("/api/admin/inquiries/:id", requireAdmin, (req,res)=>{db.prepare("UPDATE inquiries SET status=? WHERE id=?").run(clean(req.body.status)||"in_progress",Number(req.params.id));res.json({ok:true});});
app.get("/api/admin/reviews", requireAdmin, (_req,res)=>res.json(db.prepare("SELECT * FROM reviews ORDER BY created_at DESC").all()));
app.patch("/api/admin/reviews/:id", requireAdmin, (req,res)=>{const status=["approved","rejected"].includes(req.body.status)?req.body.status:"pending";db.prepare("UPDATE reviews SET status=? WHERE id=?").run(status,Number(req.params.id));res.json({ok:true});});
app.get("/api/admin/news", requireAdmin, (_req,res)=>res.json(db.prepare("SELECT * FROM news ORDER BY created_at DESC").all()));
app.post("/api/admin/news", requireAdmin, upload.single("cover"), (req,res)=>{
  const b=req.body;if(!clean(b.title)||!clean(b.body))return res.status(400).json({error:"Cần nhập tiêu đề và nội dung."});
  const slug=clean(b.title).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now();
  db.prepare("INSERT INTO news(title,slug,category,summary,body,cover_image,status,published_at) VALUES(?,?,?,?,?,?,?,?)").run(clean(b.title),slug,clean(b.category),clean(b.summary),clean(b.body),req.file?"/uploads/"+req.file.filename:"",b.status==="published"?"published":"draft",b.status==="published"?new Date().toISOString():null);
  res.status(201).json({ok:true});
});
app.patch("/api/admin/news/:id", requireAdmin, (req,res)=>{const s=req.body.status==="published"?"published":"draft";db.prepare("UPDATE news SET status=?,published_at=CASE WHEN ?='published' THEN COALESCE(published_at,datetime('now')) ELSE NULL END WHERE id=?").run(s,s,Number(req.params.id));res.json({ok:true});});

app.use((err,_req,res,_next)=>{ console.error(err); if(err instanceof multer.MulterError) return res.status(400).json({error:"Ảnh không hợp lệ hoặc vượt giới hạn 5MB."}); res.status(500).json({error:"Lỗi máy chủ. Vui lòng thử lại."}); });
app.get("/admin", (_req,res)=>res.sendFile(path.join(__dirname,"public/admin/index.html")));
app.get("*", (req,res,next)=>req.path.startsWith("/api/")?res.status(404).json({error:"API không tồn tại."}):res.sendFile(path.join(__dirname,"public/customer/index.html")));
app.listen(PORT,()=>console.log("HEAD HONDA DGH running on http://localhost:"+PORT));
