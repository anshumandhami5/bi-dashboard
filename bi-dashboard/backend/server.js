import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import csv from 'csv-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Setup multer for temporary CSV file storage
const upload = multer({ dest: path.join(__dirname, 'uploads/') });

// Sample raw data generator for initial seed
function generateSampleData() {
  const categories = {
    Electronics: ['Wireless Headphones', 'Mechanical Keyboard', 'Smart Watch', 'USB-C Hub', 'Gaming Mouse'],
    Clothing: ['Classic Denim Jacket', 'Cotton T-Shirt', 'Runner Sneakers', 'Woolen Scarf', 'Leather Belt'],
    Home: ['Air Purifier', 'Espresso Machine', 'LED Desk Lamp', 'Memory Foam Pillow', 'Ceramic Mug Set'],
    Books: ['Fiction Novel', 'Self-Development Guide', 'History Anthology', 'Sci-Fi Trilogy', 'Healthy Cookbook'],
    Sports: ['Yoga Mat', 'Stainless Water Bottle', 'Dumbbells Set', 'Resistance Bands', 'Running Backpack']
  };

  const prices = {
    'Wireless Headphones': 99.99,
    'Mechanical Keyboard': 79.99,
    'Smart Watch': 149.99,
    'USB-C Hub': 29.99,
    'Gaming Mouse': 49.99,
    'Classic Denim Jacket': 59.99,
    'Cotton T-Shirt': 19.99,
    'Runner Sneakers': 89.99,
    'Woolen Scarf': 24.99,
    'Leather Belt': 34.99,
    'Air Purifier': 129.99,
    'Espresso Machine': 199.99,
    'LED Desk Lamp': 39.99,
    'Memory Foam Pillow': 44.99,
    'Ceramic Mug Set': 21.99,
    'Fiction Novel': 14.99,
    'Self-Development Guide': 17.99,
    'History Anthology': 24.99,
    'Sci-Fi Trilogy': 29.99,
    'Healthy Cookbook': 19.99,
    'Yoga Mat': 22.99,
    'Stainless Water Bottle': 18.99,
    'Dumbbells Set': 45.00,
    'Resistance Bands': 15.99,
    'Running Backpack': 55.00
  };

  const emails = [
    'alice@gmail.com', 'bob@yahoo.com', 'charlie@outlook.com', 'david@gmail.com',
    'emma@hotmail.com', 'frank@gmail.com', 'grace@icloud.com', 'henry@live.com',
    'isabella@gmail.com', 'jack@yahoo.com'
  ];

  const data = [];
  const now = new Date();
  
  // Create orders spread over the last 30 days
  for (let i = 0; i < 120; i++) {
    const orderDate = new Date();
    // Spread randomly across 30 days
    orderDate.setDate(now.getDate() - Math.floor(Math.random() * 30));
    
    // Choose random category and product
    const categoryKeys = Object.keys(categories);
    const category = categoryKeys[Math.floor(Math.random() * categoryKeys.length)];
    const productsList = categories[category];
    const productName = productsList[Math.floor(Math.random() * productsList.length)];
    const price = prices[productName];
    const quantity = Math.floor(Math.random() * 3) + 1; // 1 to 3
    const customerEmail = emails[Math.floor(Math.random() * emails.length)];
    
    data.push({
      orderId: `ORD-${1000 + i}`,
      date: orderDate.toISOString().split('T')[0],
      customerEmail,
      productName,
      category,
      price,
      quantity,
      totalAmount: parseFloat((price * quantity).toFixed(2))
    });
  }

  // Sort by date ascending
  data.sort((a, b) => new Date(a.date) - new Date(b.date));
  return data;
}

// Ensure database file exists
function loadDatabase() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const sample = generateSampleData();
      fs.writeFileSync(DATA_FILE, JSON.stringify(sample, null, 2));
      return sample;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error loading database, resetting to sample data:', error);
    const sample = generateSampleData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(sample, null, 2));
    return sample;
  }
}

function saveDatabase(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 1. KPI Endpoint
app.get('/api/dashboard/kpis', (req, res) => {
  const data = loadDatabase();
  if (!data || data.length === 0) {
    return res.json({
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      activeCustomers: 0,
      growthPercentage: 0
    });
  }

  const totalRevenue = data.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalOrders = data.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  
  const uniqueCustomers = new Set(data.map(item => item.customerEmail));
  const activeCustomers = uniqueCustomers.size;

  // Growth calculation: split data by midpoint date
  const sortedDates = data.map(d => new Date(d.date).getTime()).sort((a, b) => a - b);
  const minTime = sortedDates[0];
  const maxTime = sortedDates[sortedDates.length - 1];
  const midTime = minTime + (maxTime - minTime) / 2;

  let firstHalfRevenue = 0;
  let secondHalfRevenue = 0;

  data.forEach(item => {
    const itemTime = new Date(item.date).getTime();
    if (itemTime < midTime) {
      firstHalfRevenue += item.totalAmount;
    } else {
      secondHalfRevenue += item.totalAmount;
    }
  });

  const growthPercentage = firstHalfRevenue > 0 
    ? ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100 
    : 0;

  res.json({
    totalRevenue: parseFloat(totalRevenue.toFixed(2)),
    totalOrders,
    averageOrderValue: parseFloat(averageOrderValue.toFixed(2)),
    activeCustomers,
    growthPercentage: parseFloat(growthPercentage.toFixed(1))
  });
});

// 2. Charts Endpoint
app.get('/api/dashboard/charts', (req, res) => {
  const data = loadDatabase();
  
  // Dynamic aggregates
  // Revenue over time (line chart, grouped by date)
  const revenueOverTimeMap = {};
  // Sales by category
  const salesByCategoryMap = {};
  // Top products (bar chart)
  const topProductsMap = {};

  data.forEach(item => {
    // 1. Line Chart
    revenueOverTimeMap[item.date] = (revenueOverTimeMap[item.date] || 0) + item.totalAmount;

    // 2. Category Pie
    salesByCategoryMap[item.category] = (salesByCategoryMap[item.category] || 0) + item.totalAmount;

    // 3. Products Bar
    topProductsMap[item.productName] = (topProductsMap[item.productName] || 0) + item.totalAmount;
  });

  const revenueOverTime = Object.keys(revenueOverTimeMap)
    .sort((a, b) => new Date(a) - new Date(b))
    .map(date => ({
      date,
      revenue: parseFloat(revenueOverTimeMap[date].toFixed(2))
    }));

  const salesByCategory = Object.keys(salesByCategoryMap).map(category => ({
    name: category,
    value: parseFloat(salesByCategoryMap[category].toFixed(2))
  }));

  const topProducts = Object.keys(topProductsMap)
    .map(product => ({
      name: product,
      revenue: parseFloat(topProductsMap[product].toFixed(2))
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5); // top 5 products

  res.json({
    revenueOverTime,
    salesByCategory,
    topProducts
  });
});

// 3. CSV Import Endpoint
app.post('/api/dashboard/import', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', (row) => {
      // Find standard headers mapping case-insensitively
      const findKey = (candidates) => {
        const found = Object.keys(row).find(key => 
          candidates.includes(key.toLowerCase().trim().replace(/[\s_-]+/g, ''))
        );
        return found ? row[found] : null;
      };

      const date = findKey(['date', 'orderdate', 'dateadded']);
      const customerEmail = findKey(['customeremail', 'email', 'customer']);
      const productName = findKey(['productname', 'product', 'item']);
      const category = findKey(['category', 'type', 'dept']);
      const price = parseFloat(findKey(['price', 'unitprice', 'cost']) || 0);
      const quantity = parseInt(findKey(['quantity', 'qty', 'units']) || 1, 10);
      const orderId = findKey(['orderid', 'id', 'orderno']) || `ORD-${1000 + results.length}`;

      if (date && customerEmail && productName && category) {
        results.push({
          orderId,
          date,
          customerEmail,
          productName,
          category,
          price,
          quantity,
          totalAmount: parseFloat((price * quantity).toFixed(2))
        });
      }
    })
    .on('end', () => {
      // Clean up uploaded file
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Error removing temporary file:', err);
      }

      if (results.length === 0) {
        return res.status(400).json({ 
          error: 'No valid data parsed. Ensure headers match columns like: Date, Email, Product, Category, Price, Quantity' 
        });
      }

      // Overwrite database
      results.sort((a, b) => new Date(a.date) - new Date(b.date));
      saveDatabase(results);
      res.json({ success: true, count: results.length });
    })
    .on('error', (error) => {
      res.status(500).json({ error: `CSV Parsing error: ${error.message}` });
    });
});

// 4. CSV Export Endpoint
app.get('/api/dashboard/export', (req, res) => {
  const data = loadDatabase();
  
  let csvContent = 'OrderID,Date,CustomerEmail,ProductName,Category,Price,Quantity,TotalAmount\n';
  
  data.forEach(item => {
    // Escape values that might have commas
    const escapedProduct = item.productName.includes(',') ? `"${item.productName}"` : item.productName;
    const escapedCategory = item.category.includes(',') ? `"${item.category}"` : item.category;
    csvContent += `${item.orderId},${item.date},${item.customerEmail},${escapedProduct},${escapedCategory},${item.price},${item.quantity},${item.totalAmount}\n`;
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=dashboard_export.csv');
  res.status(200).send(csvContent);
});

// 5. Seed Reset Endpoint
app.post('/api/dashboard/seed', (req, res) => {
  const sample = generateSampleData();
  saveDatabase(sample);
  res.json({ success: true, count: sample.length });
});

// Create uploads directory if not exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Initial DB validation
loadDatabase();

app.listen(PORT, () => {
  console.log(`Backend server listening at http://localhost:${PORT}`);
});
