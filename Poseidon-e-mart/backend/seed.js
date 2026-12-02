import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
const schema = new mongoose.Schema({ name:String, description:String, category:String, price:Number, image:String, stock:Number, featured:Boolean }, { timestamps:true });
const Product = mongoose.model("Product", schema);
const products = [
["Aero Wireless Headphones","Immersive sound, soft ear cushions and long-lasting battery.","Electronics",2499,"https://images.unsplash.com/photo-150.5740420928-5e560c06d30e?w=900",18,true],
["Everyday Backpack","A versatile carry-all with a clean, durable design.","Fashion",1599,"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",24,true],
["Minimal Desk Lamp","Warm adjustable lighting for focused work and calm evenings.","Home",1199,"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900",12,false],
["Smart Fitness Watch","Track your activity, daily goals and notifications.","Electronics",3299,"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",15,true],
["Classic Sneakers","Comfort-first everyday sneakers with a timeless silhouette.","Fashion",2199,"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",20,false],
["Ceramic Coffee Set","A simple ceramic set for your daily coffee ritual.","Home",899,"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900",30,false],
["Portable Speaker","Compact wireless speaker for music on the move.","Electronics",1899,"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900",14,false],
["Canvas Tote Bag","Reusable everyday tote with a roomy interior.","Fashion",499,"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900",35,false]
].map(([name,description,category,price,image,stock,featured])=>({name,description,category,price,image,stock,featured}));
await mongoose.connect(process.env.MONGODB_URI);
await Product.deleteMany({});
await Product.insertMany(products);
console.log(`Seeded ${products.length} products.`);
await mongoose.disconnect();
