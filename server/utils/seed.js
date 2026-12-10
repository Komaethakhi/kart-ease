require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");

const img = (text) =>
  `https://placehold.co/600x600/e2e8f0/334155?text=${encodeURIComponent(text)}`;

const categories = [
  { name: "Electronics", description: "Gadgets, audio and accessories" },
  { name: "Clothing", description: "Everyday and casual wear" },
  { name: "Home & Kitchen", description: "Appliances and home essentials" },
  { name: "Books", description: "Tech, fiction and self-growth" },
  { name: "Beauty", description: "Skincare and grooming" },
  { name: "Sports", description: "Fitness and outdoor gear" },
];

// [name, category, brand, price, discountPrice, stock, rating, description]
const rows = [
  ["Wireless Bluetooth Headphones", "Electronics", "boAt", 1999, 1499, 25, 4.3, "Over-ear headphones with 20 hour battery and deep bass."],
  ["Mechanical Keyboard", "Electronics", "Redragon", 2499, null, 15, 4.5, "Blue switch mechanical keyboard with RGB backlight."],
  ["Smart Watch Fit Pro", "Electronics", "Noise", 3499, 2799, 18, 4.1, "Heart rate, SpO2 and 7 day battery life."],
  ["20000mAh Power Bank", "Electronics", "Mi", 1799, 1599, 40, 4.4, "Fast charging power bank with dual USB output."],
  ["Wireless Optical Mouse", "Electronics", "Logitech", 899, null, 0, 4.2, "Compact silent-click wireless mouse."],
  ["Cotton Casual Shirt", "Clothing", "Allen Solly", 999, 799, 40, 4.0, "Regular fit full sleeve cotton shirt."],
  ["Slim Fit Denim Jeans", "Clothing", "Levis", 2199, 1799, 30, 4.4, "Stretch denim jeans with a slim fit."],
  ["Round Neck Cotton T-Shirt", "Clothing", "Puma", 699, null, 60, 4.2, "Soft breathable everyday t-shirt."],
  ["Hooded Sweatshirt", "Clothing", "H&M", 1499, 1199, 22, 4.3, "Fleece hoodie with kangaroo pocket."],
  ["Non-Stick Cookware Set", "Home & Kitchen", "Prestige", 2299, 1899, 14, 4.2, "3 piece non-stick set with induction base."],
  ["Electric Kettle 1.5L", "Home & Kitchen", "Philips", 1199, 999, 35, 4.3, "Stainless steel kettle with auto shut-off."],
  ["Mixer Grinder 750W", "Home & Kitchen", "Bajaj", 3299, 2799, 12, 4.1, "3 jar mixer grinder for daily kitchen use."],
  ["Insulated Water Bottle 1L", "Home & Kitchen", "Milton", 649, null, 70, 4.5, "Keeps drinks hot or cold for 24 hours."],
  ["Programming Fundamentals Book", "Books", "McGraw Hill", 699, null, 20, 4.2, "Beginner friendly guide to programming logic."],
  ["Clean Code", "Books", "Pearson", 1099, 899, 16, 4.7, "A handbook of agile software craftsmanship."],
  ["Atomic Habits", "Books", "Penguin", 599, 499, 50, 4.8, "Build good habits and break bad ones."],
  ["JavaScript: The Good Parts", "Books", "O'Reilly", 749, null, 9, 4.3, "Classic book on the best features of JavaScript."],
  ["Vitamin C Face Serum", "Beauty", "Minimalist", 599, 499, 45, 4.4, "10 percent vitamin C serum for glowing skin."],
  ["Sunscreen SPF 50", "Beauty", "Lakme", 450, null, 55, 4.1, "Lightweight non-greasy sunscreen."],
  ["Beard Trimmer", "Beauty", "Philips", 1399, 1099, 20, 4.3, "Cordless trimmer with 20 length settings."],
  ["Running Shoes", "Sports", "Adidas", 2799, 2299, 30, 4.4, "Lightweight breathable running shoes."],
  ["Yoga Mat 6mm", "Sports", "Decathlon", 799, null, 38, 4.2, "Anti-slip yoga mat with carry strap."],
  ["Cricket Bat English Willow", "Sports", "SG", 3999, 3499, 8, 4.5, "Grade 2 English willow bat."],
  ["Adjustable Dumbbell Set 20kg", "Sports", "Kore", 2999, 2599, 11, 4.0, "Home gym dumbbell set with rods and plates."],
];

const run = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Product.deleteMany();
  await Category.deleteMany();

  const createdCats = await Category.insertMany(categories);
  const catId = Object.fromEntries(createdCats.map((c) => [c.name, c._id]));

  const products = rows.map(([name, cat, brand, price, discountPrice, stock, rating, description]) => ({
    name, brand, price, stock, rating, description,
    ...(discountPrice ? { discountPrice } : {}),
    category: catId[cat],
    image: img(name),
  }));
  await Product.insertMany(products);

  console.log(`Seeded ${createdCats.length} categories and ${products.length} products`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});