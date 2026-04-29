const { Product, Category, Supplier, Review } = require('../models/index');

// GET /api/products — danh sách + filter + sort + pagination
exports.getProducts = async (req, res) => {
  try {
    const { category, search, minPrice, maxPrice, sort, page = 1, limit = 20 } = req.query;
    const filter = { status: 'ACTIVE' };

    if (category) filter.categoryId = category;
    if (search)   filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
    ];

    let sortObj = {};
    if (sort === 'price-asc')  sortObj = { basePrice: 1 };
    if (sort === 'price-desc') sortObj = { basePrice: -1 };
    if (sort === 'rating')     sortObj = { rating: -1 };
    if (sort === 'sold')       sortObj = { sold: -1 };

    const products = await Product.find(filter)
      .populate('categoryId', 'name imageUrl')
      .populate('supplierId', 'name')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Filter theo giá variant
    let result = products;
    if (minPrice || maxPrice) {
      result = products.filter(p => {
        const minV = Math.min(...p.variants.map(v => v.priceOverride));
        if (minPrice && minV < Number(minPrice)) return false;
        if (maxPrice && minV > Number(maxPrice)) return false;
        return true;
      });
    }

    const total = await Product.countDocuments(filter);
    res.json({ products: result, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/products/:id
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('categoryId', 'name imageUrl')
      .populate('supplierId', 'name');
    if (!product) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });

    const reviews = await Review.find({ productId: product._id, approved: true })
      .populate('customerId', 'fullName')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ product, reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/products — admin
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT /api/products/:id — admin
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/products/:id — admin (soft delete)
exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { status: 'DELETED' });
    res.json({ message: 'Đã xóa sản phẩm' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
