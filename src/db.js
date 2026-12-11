import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
fs.mkdirSync("data",{recursive:true});
export const db=new Database(path.resolve("data/dgh.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
export function initializeDatabase(){
 db.exec(`
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,username TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'admin',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT NOT NULL,category TEXT NOT NULL,price REAL NOT NULL,stock INTEGER NOT NULL DEFAULT 0,engine TEXT,colors TEXT DEFAULT '[]',images TEXT DEFAULT '[]',status TEXT DEFAULT 'active',visibility TEXT DEFAULT 'public',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY,order_code TEXT UNIQUE,customer TEXT,phone TEXT,email TEXT,address TEXT,payment TEXT,note TEXT,items TEXT,total REAL,status TEXT DEFAULT 'new',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS inquiries(id INTEGER PRIMARY KEY,name TEXT,phone TEXT,email TEXT,type TEXT,message TEXT,status TEXT DEFAULT 'new',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY,name TEXT,phone TEXT,rating INTEGER,product_name TEXT,content TEXT,status TEXT DEFAULT 'pending',created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 CREATE TABLE IF NOT EXISTS news(id INTEGER PRIMARY KEY,title TEXT,slug TEXT UNIQUE,category TEXT,summary TEXT,body TEXT,cover_image TEXT,status TEXT DEFAULT 'draft',published_at TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP);
 `);
 const count=db.prepare("SELECT COUNT(*) n FROM products").get().n;
 if(!count){const ins=db.prepare("INSERT INTO products(name,category,price,stock,engine,colors) VALUES(?,?,?,?,?,?)");[
 ["Honda Vision","Tay ga",32000000,12,"110 cc",["Đen","Trắng","Đỏ"]],
 ["Honda Air Blade 125","Tay ga",43000000,8,"125 cc",["Đen","Đỏ"]],
 ["Honda SH Mode","Tay ga",57000000,5,"125 cc",["Trắng","Đen"]],
 ["Honda Wave Alpha","Xe số",18000000,15,"110 cc",["Đỏ","Đen"]],
 ["Honda Future 125 FI","Xe số",32000000,6,"125 cc",["Đen","Đỏ"]],
 ["Honda Winner R","Côn tay",46000000,4,"150 cc",["Đỏ","Đen"]]
 ].forEach(p=>ins.run(p[0],p[1],p[2],p[3],p[4],JSON.stringify(p[5])));}
 const username=process.env.ADMIN_USERNAME,password=process.env.ADMIN_PASSWORD;
 if(username&&password&&!db.prepare("SELECT id FROM users WHERE username=?").get(username)){
   db.prepare("INSERT INTO users(username,password_hash,role) VALUES(?,?,?)").run(username,bcrypt.hashSync(password,12),"admin");
 }
}
