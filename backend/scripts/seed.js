require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('../models/User');
const { Category, Supplier, Product, LoyaltyAccount, LoyaltyPolicy } = require('../models/index');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected. Seeding...');

  await Promise.all([User.deleteMany(), Category.deleteMany(), Supplier.deleteMany(), Product.deleteMany(), LoyaltyAccount.deleteMany(), LoyaltyPolicy.deleteMany()]);

  // Admin user
  const admin = await User.create({ fullName: 'Admin ToyWorld', userName: 'admin', email: 'admin@toyworld.vn', phone: '0900000001', passwordHash: 'admin123', role: 'ADMIN' });
  // Customer
  const customer = await User.create({ fullName: 'Nguyễn Văn An', userName: 'nguyenvanan', email: 'user@toyworld.vn', phone: '0901234567', passwordHash: 'user123', role: 'CUSTOMER' });
  await LoyaltyAccount.create({ userId: customer._id, currentPoints: 1200, lifetimeEarnedPoints: 1300, lifetimeSpentPoints: 100 });

  const cats = await Category.insertMany([
    { name: 'Đồ chơi LEGO',            imageUrl: '🧱', active: true },
    { name: 'Xe & Phương tiện',         imageUrl: '🚗', active: true },
    { name: 'Búp bê & Thú nhồi bông',  imageUrl: '🧸', active: true },
    { name: 'Đồ chơi giáo dục',        imageUrl: '📚', active: true },
    { name: 'Trò chơi board game',      imageUrl: '🎲', active: true },
    { name: 'Robot & Công nghệ',        imageUrl: '🤖', active: true },
    { name: 'Nghệ thuật & Thủ công',    imageUrl: '🎨', active: true },
  ]);

  const sups = await Supplier.insertMany([
    { name: 'LEGO Group',     contactPerson: 'John', phone: '0901000001', active: true },
    { name: 'Dickie Toys VN', contactPerson: 'Trần', phone: '0901000002', active: true },
    { name: 'Mattel VN',      contactPerson: 'Bình', phone: '0901000003', active: true },
    { name: 'EduToy Corp',    contactPerson: 'Hùng', phone: '0901000004', active: true },
    { name: 'Makeblock VN',   contactPerson: 'Lan',  phone: '0901000005', active: true },
    { name: 'TeddyLand VN',   contactPerson: 'Mai',  phone: '0901000006', active: true },
  ]);

  await Product.insertMany([
    {
      name: 'LEGO City Xe Cứu Hỏa 60280', brand: 'LEGO', material: 'Nhựa ABS cao cấp',
      description: 'Bộ LEGO City Xe Cứu Hỏa với 316 mảnh ghép, gồm xe cứu hỏa, thang mở rộng và 3 nhân vật.',
      basePrice: 850000, status: 'ACTIVE', categoryId: cats[0]._id, supplierId: sups[0]._id,
      rating: 4.8, reviewCount: 124, sold: 342,
      images: [{ imageUrl: '🧱', thumbnail: true }],
      variants: [
        { color: 'Đỏ-Vàng', size: '316 mảnh', priceOverride: 650000, stockQuantity: 15 },
        { color: 'Đỏ-Vàng', size: '500 mảnh', priceOverride: 850000, stockQuantity: 8 },
      ],
    },
    {
      name: 'Xe Điều Khiển Từ Xa Địa Hình', brand: 'Dickie Toys', material: 'Nhựa ABS + Kim loại',
      description: 'Xe địa hình điều khiển từ xa tốc độ cao, pin sạc USB, tốc độ max 15km/h.',
      basePrice: 480000, status: 'ACTIVE', categoryId: cats[1]._id, supplierId: sups[1]._id,
      rating: 4.6, reviewCount: 87, sold: 210,
      images: [{ imageUrl: '🚗', thumbnail: true }],
      variants: [
        { color: 'Đỏ',  size: '1:16', priceOverride: 480000, stockQuantity: 8 },
        { color: 'Xanh', size: '1:16', priceOverride: 480000, stockQuantity: 5 },
        { color: 'Đen', size: '1:12', priceOverride: 620000, stockQuantity: 3 },
      ],
    },
    {
      name: 'Búp Bê Barbie Thời Trang 2024', brand: 'Barbie', material: 'Nhựa ABS an toàn',
      description: 'Búp bê Barbie thời trang, trang phục thay được, tóc dài tạo kiểu. Bộ búp bê + 3 bộ quần áo.',
      basePrice: 400000, status: 'ACTIVE', categoryId: cats[2]._id, supplierId: sups[2]._id,
      rating: 4.9, reviewCount: 256, sold: 891,
      images: [{ imageUrl: '👗', thumbnail: true }],
      variants: [
        { color: 'Hồng',  size: '30cm', priceOverride: 320000, stockQuantity: 30 },
        { color: 'Trắng', size: '30cm', priceOverride: 320000, stockQuantity: 20 },
      ],
    },
    {
      name: 'Robot Thông Minh Coding Bot', brand: 'Makeblock', material: 'Nhựa ABS + Điện tử',
      description: 'Robot lập trình trẻ em, kết nối Bluetooth, điều khiển qua app, 50+ thử thách.',
      basePrice: 1100000, status: 'ACTIVE', categoryId: cats[5]._id, supplierId: sups[4]._id,
      rating: 4.5, reviewCount: 61, sold: 128,
      images: [{ imageUrl: '🤖', thumbnail: true }],
      variants: [{ color: 'Trắng-Xanh', size: 'Standard', priceOverride: 890000, stockQuantity: 5 }],
    },
    {
      name: 'Thú Nhồi Bông Gấu Teddy', brand: 'TeddyLand', material: 'Bông PP + Cotton nhung',
      description: 'Gấu Teddy nhồi bông siêu mềm 80cm, chất liệu bông PP an toàn cho trẻ sơ sinh.',
      basePrice: 550000, status: 'ACTIVE', categoryId: cats[2]._id, supplierId: sups[5]._id,
      rating: 4.9, reviewCount: 312, sold: 1024,
      images: [{ imageUrl: '🧸', thumbnail: true }],
      variants: [
        { color: 'Nâu Caramel', size: '80cm',  priceOverride: 550000, stockQuantity: 20 },
        { color: 'Trắng',       size: '80cm',  priceOverride: 550000, stockQuantity: 12 },
        { color: 'Nâu Caramel', size: '120cm', priceOverride: 890000, stockQuantity: 8 },
      ],
    },
  ]);

  await LoyaltyPolicy.create({ amountPerPoint: 10000, pointValue: 100, enabled: true });

  console.log('✅ Seed xong!');
  console.log('   Admin:    admin@toyworld.vn / admin123');
  console.log('   Customer: user@toyworld.vn  / user123');
  mongoose.disconnect();
};

seed().catch(err => { console.error(err); process.exit(1); });
