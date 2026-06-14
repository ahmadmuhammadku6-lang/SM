const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cors());
app.use(express.static('public'));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ MongoDB connected successfully');
  initializeDefaultData();
}).catch(err => console.error('MongoDB connection error:', err));

// Import Models
const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');
const Setting = require('./models/Setting');
const Coupon = require('./models/Coupon');
const Review = require('./models/Review');

// Initialize default data
async function initializeDefaultData() {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
      await User.create({
        name: 'Admin User',
        email: 'admin@smcollections.com',
        password: hashedPassword,
        role: 'admin',
        isBanned: false
      });
      console.log('✅ Admin user created');
    }

    const settings = await Setting.findOne();
    if (!settings) {
      await Setting.create({
        storeName: 'SM Collections',
        storePhone: '0305-4838736',
        storeEmail: 'ahmadmuhammadku6@gmail.com',
        storeAddress: 'Khudian Khas, Kasur, Punjab, Pakistan',
        logoUrl: '/images/logo.png',
        faviconUrl: '/images/favicon.ico',
        flatShippingRate: 150,
        freeShippingThreshold: 2000,
        codEnabled: true,
        maintenanceMode: false,
        socialLinks: {
          facebook: 'https://www.facebook.com/smbrands1/',
          instagram: '',
          twitter: '',
          whatsapp: 'https://wa.me/923054838736'
        },
        homepageBanners: [
          '/images/banner1.jpg',
          '/images/banner2.jpg'
        ],
        announcementBar: 'Free Shipping on orders over PKR 2000!',
        promoPopupEnabled: false
      });
      console.log('✅ Default settings created');
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany([
        {
          name: 'Premium Cotton Kurta',
          price: 2500,
          discountPrice: 1999,
          description: 'High-quality cotton kurta with embroidery work, perfect for festive occasions.',
          category: 'Kurtas',
          subCategory: 'Men Kurtas',
          stock: 25,
          images: ['/images/product1.jpg'],
          isPublished: true,
          isFeatured: true,
          variants: [
            { size: 'M', color: 'Blue', stock: 10 },
            { size: 'L', color: 'Blue', stock: 8 },
            { size: 'XL', color: 'Blue', stock: 7 }
          ]
        },
        {
          name: 'Designer Shawl',
          price: 1800,
          discountPrice: 1499,
          description: 'Warm and stylish shawl for winter season.',
          category: 'Accessories',
          subCategory: 'Shawls',
          stock: 15,
          images: ['/images/product2.jpg'],
          isPublished: true,
          isFeatured: true,
          variants: [
            { size: 'One Size', color: 'Black', stock: 8 },
            { size: 'One Size', color: 'Maroon', stock: 7 }
          ]
        },
        {
          name: 'Casual Sneakers',
          price: 3500,
          discountPrice: 2999,
          description: 'Comfortable casual sneakers for daily wear.',
          category: 'Footwear',
          subCategory: 'Sneakers',
          stock: 3,
          images: ['/images/product3.jpg'],
          isPublished: true,
          isFeatured: false,
          variants: []
        },
        {
          name: 'Wrist Watch',
          price: 4500,
          discountPrice: 3999,
          description: 'Elegant analog watch for men and women.',
          category: 'Accessories',
          subCategory: 'Watches',
          stock: 8,
          images: ['/images/product4.jpg'],
          isPublished: true,
          isFeatured: false,
          variants: [
            { size: 'One Size', color: 'Silver', stock: 5 },
            { size: 'One Size', color: 'Gold', stock: 3 }
          ]
        }
      ]);
      console.log('✅ Sample products created');
    }
  } catch (error) {
    console.error('Initialization error:', error);
  }
}

// Import Routes
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const settingRoutes = require('./routes/settings');
const couponRoutes = require('./routes/coupons');
const adminRoutes = require('./routes/admin');
const storeRoutes = require('./routes/store');

// Use Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/store', storeRoutes);

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-login.html'));
});

app.get('/admin/dashboard', (req, res) => {
  if (!req.session.adminLoggedIn) {
    return res.redirect('/admin/login');
  }
  res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📱 Customer Store: http://localhost:${PORT}`);
  console.log(`🔐 Admin Login: http://localhost:${PORT}/admin/login`);
});