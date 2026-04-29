const mongoose = require('mongoose');
const { Schema } = mongoose;

// ── AddressUser ───────────────────────────────────────────────
const addressUserSchema = new Schema({
  userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
  shipName:    { type: String, required: true },
  shipAddress: { type: String, required: true },
  shipEmail:   { type: String },
  shipPhone:   { type: String, required: true },
  isDefault:   { type: Boolean, default: false },
}, { timestamps: true });
exports.AddressUser = mongoose.model('AddressUser', addressUserSchema);

// ── Category ─────────────────────────────────────────────────
const categorySchema = new Schema({
  name:     { type: String, required: true },
  imageUrl: { type: String, default: '' },
  parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  active:   { type: Boolean, default: true },
}, { timestamps: true });
exports.Category = mongoose.model('Category', categorySchema);

// ── Supplier ─────────────────────────────────────────────────
const supplierSchema = new Schema({
  name:          { type: String, required: true },
  contactPerson: { type: String },
  phone:         { type: String },
  email:         { type: String },
  address:       { type: String },
  contractInfo:  { type: String },
  active:        { type: Boolean, default: true },
}, { timestamps: true });
exports.Supplier = mongoose.model('Supplier', supplierSchema);

// ── Product + Variants + Images ───────────────────────────────
const productVariantSchema = new Schema({
  color:         { type: String, required: true },
  size:          { type: String, required: true },
  priceOverride: { type: Number, required: true },
  stockQuantity: { type: Number, default: 0 },
  active:        { type: Boolean, default: true },
}, { timestamps: true });

const productImageSchema = new Schema({
  imageUrl:  { type: String, required: true },
  thumbnail: { type: Boolean, default: false },
}, { timestamps: true });

const productSchema = new Schema({
  name:        { type: String, required: true },
  description: { type: String },
  brand:       { type: String },
  material:    { type: String },
  basePrice:   { type: Number, required: true },
  status:      { type: String, enum: ['ACTIVE','INACTIVE','DELETED'], default: 'ACTIVE' },
  categoryId:  { type: Schema.Types.ObjectId, ref: 'Category' },
  supplierId:  { type: Schema.Types.ObjectId, ref: 'Supplier' },
  variants:    [productVariantSchema],
  images:      [productImageSchema],
  // Computed / cached
  rating:      { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  sold:        { type: Number, default: 0 },
}, { timestamps: true });
exports.Product = mongoose.model('Product', productSchema);

// ── Cart + CartItems ─────────────────────────────────────────
const cartItemSchema = new Schema({
  variantId:    { type: Schema.Types.ObjectId, required: true },
  productId:    { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  productName:  { type: String },
  color:        { type: String },
  size:         { type: String },
  unitPrice:    { type: Number },
  imageUrl:     { type: String },
  quantity:     { type: Number, default: 1 },
});

const cartSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items:      [cartItemSchema],
}, { timestamps: true });
exports.Cart = mongoose.model('Cart', cartSchema);

// ── TypeVoucher + Voucher + VoucherUsed ─────────────────────
const typeVoucherSchema = new Schema({
  typeVoucher: { type: String, enum: ['PERCENT','FIXED'], required: true },
  value:       { type: Number, required: true },
  maxValue:    { type: Number },
  minValue:    { type: Number, default: 0 },
}, { timestamps: true });
exports.TypeVoucher = mongoose.model('TypeVoucher', typeVoucherSchema);

const voucherSchema = new Schema({
  typeVoucherId: { type: Schema.Types.ObjectId, ref: 'TypeVoucher' },
  fromDate:      { type: Date },
  toDate:        { type: Date },
  quantity:      { type: Number, default: 0 },
  codeVoucher:   { type: String, unique: true, uppercase: true },
}, { timestamps: true });
exports.Voucher = mongoose.model('Voucher', voucherSchema);

const voucherUsedSchema = new Schema({
  userId:    { type: Schema.Types.ObjectId, ref: 'User' },
  voucherId: { type: Schema.Types.ObjectId, ref: 'Voucher' },
  status:    { type: String, default: 'USED' },
}, { timestamps: true });
exports.VoucherUsed = mongoose.model('VoucherUsed', voucherUsedSchema);

// ── Order + OrderItems ────────────────────────────────────────
const orderItemSchema = new Schema({
  variantId:           { type: Schema.Types.ObjectId },
  productNameSnapshot: { type: String },
  colorSnapshot:       { type: String },
  sizeSnapshot:        { type: String },
  unitPrice:           { type: Number },
  quantity:            { type: Number },
  lineTotal:           { type: Number },
  imageUrl:            { type: String },
}, { timestamps: true });

const orderSchema = new Schema({
  orderCode:       { type: String, unique: true },
  customerId:      { type: Schema.Types.ObjectId, ref: 'User' },
  voucherId:       { type: Schema.Types.ObjectId, ref: 'Voucher', default: null },
  shippingName:    { type: String },
  shippingAddress: { type: String },
  shippingPhone:   { type: String },
  orderStatus:     { type: String, enum: ['PENDING','CONFIRMED','PACKING','SHIPPING','DELIVERED','CANCELLED'], default: 'PENDING' },
  paymentStatus:   { type: String, enum: ['UNPAID','PAID','REFUNDED'], default: 'UNPAID' },
  shippingStatus:  { type: String, enum: ['NOT_SHIPPED','SHIPPING','DELIVERED','FAILED'], default: 'NOT_SHIPPED' },
  subtotal:        { type: Number },
  discountAmount:  { type: Number, default: 0 },
  shippingFee:     { type: Number, default: 0 },
  totalAmount:     { type: Number },
  cancelReason:    { type: String, default: null },
  items:           [orderItemSchema],
}, { timestamps: true });

orderSchema.pre('save', function(next) {
  if (!this.orderCode) {
    this.orderCode = 'DH' + Date.now().toString().slice(-8);
  }
  next();
});
exports.Order = mongoose.model('Order', orderSchema);

// ── Payment ──────────────────────────────────────────────────
const paymentSchema = new Schema({
  orderId:               { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  paymentMethod:         { type: String, enum: ['COD','BANKING','MOMO','VNPAY'] },
  paymentStatus:         { type: String, enum: ['UNPAID','PAID','FAILED'], default: 'UNPAID' },
  amount:                { type: Number },
  providerTransactionId: { type: String },
  providerName:          { type: String },
  paidAt:                { type: Date },
  failureReason:         { type: String },
}, { timestamps: true });
exports.Payment = mongoose.model('Payment', paymentSchema);

// ── Shipment ─────────────────────────────────────────────────
const shipmentSchema = new Schema({
  orderId:         { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  deliveryStaffId: { type: Schema.Types.ObjectId, ref: 'User' },
  shipmentStatus:  { type: String, enum: ['NOT_SHIPPED','SHIPPING','DELIVERED','FAILED'], default: 'NOT_SHIPPED' },
  assignedAt:      { type: Date },
  shippedAt:       { type: Date },
  deliveredAt:     { type: Date },
  failureReason:   { type: String },
}, { timestamps: true });
exports.Shipment = mongoose.model('Shipment', shipmentSchema);

// ── Review ───────────────────────────────────────────────────
const reviewSchema = new Schema({
  productId:   { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  customerId:  { type: Schema.Types.ObjectId, ref: 'User', required: true },
  orderItemId: { type: Schema.Types.ObjectId, default: null },
  rating:      { type: Number, min: 1, max: 5, required: true },
  comment:     { type: String },
  approved:    { type: Boolean, default: false },
}, { timestamps: true });
exports.Review = mongoose.model('Review', reviewSchema);

// ── LoyaltyPolicy ────────────────────────────────────────────
const loyaltyPolicySchema = new Schema({
  amountPerPoint: { type: Number, default: 10000 },
  pointValue:     { type: Number, default: 100 },
  enabled:        { type: Boolean, default: true },
}, { timestamps: true });
exports.LoyaltyPolicy = mongoose.model('LoyaltyPolicy', loyaltyPolicySchema);

// ── LoyaltyAccount ───────────────────────────────────────────
const loyaltyAccountSchema = new Schema({
  userId:               { type: Schema.Types.ObjectId, ref: 'User', unique: true },
  currentPoints:        { type: Number, default: 0 },
  lifetimeEarnedPoints: { type: Number, default: 0 },
  lifetimeSpentPoints:  { type: Number, default: 0 },
}, { timestamps: true });
exports.LoyaltyAccount = mongoose.model('LoyaltyAccount', loyaltyAccountSchema);

// ── LoyaltyTransaction ───────────────────────────────────────
const loyaltyTransactionSchema = new Schema({
  userId:       { type: Schema.Types.ObjectId, ref: 'User' },
  orderId:      { type: Schema.Types.ObjectId, ref: 'Order', default: null },
  pointsChange: { type: Number },
  balanceAfter: { type: Number },
  type:         { type: String, enum: ['EARN','SPEND','EXPIRE','ADJUST'] },
  note:         { type: String },
}, { timestamps: true });
exports.LoyaltyTransaction = mongoose.model('LoyaltyTransaction', loyaltyTransactionSchema);
