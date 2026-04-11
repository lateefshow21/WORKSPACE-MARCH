const router = require('express').Router();
const { protect } = require('../middlewares/auth');

router.use(protect);

const items = [
  { _id: 'i1', category: 'seed', name: 'Rice Seeds (FARO 44)', sku: 'SEED-RC-001', unit: 'kg', quantity: 120, minStock: 50, reorderPoint: 60, cost: 8.50, supplier: 'NASC Abuja', location: 'Warehouse A', expiryDate: '2024-06-30', lastRestocked: '2023-09-01', batchNumber: 'BN-2023-RC-04' },
  { _id: 'i2', category: 'fertilizer', name: 'NPK 20-20-20', sku: 'FERT-NPK-001', unit: 'bags', quantity: 24, minStock: 10, reorderPoint: 15, cost: 32.00, supplier: 'AgriChem Lagos', location: 'Chemical Store', expiryDate: '2025-01-01', lastRestocked: '2023-10-01' },
  { _id: 'i3', category: 'pesticide', name: 'Lambda-cyhalothrin 5% EC', sku: 'PEST-LCY-001', unit: 'litres', quantity: 8, minStock: 5, reorderPoint: 8, cost: 18.50, supplier: 'FarmChem Abuja', location: 'Chemical Store', expiryDate: '2024-08-15', lastRestocked: '2023-08-20' },
  { _id: 'i4', category: 'tool', name: 'Motorized Knapsack Sprayer', sku: 'TOOL-SPR-002', unit: 'units', quantity: 3, minStock: 2, reorderPoint: 2, cost: 120.00, supplier: 'AgroEquip Ltd', location: 'Equipment Shed', lastRestocked: '2023-05-10' },
  { _id: 'i5', category: 'fuel', name: 'Diesel (AGO)', sku: 'FUEL-AGO-001', unit: 'litres', quantity: 340, minStock: 100, reorderPoint: 150, cost: 0.95, supplier: 'NNPC Station', location: 'Fuel Tank', lastRestocked: '2023-10-10' },
  { _id: 'i6', category: 'seed', name: 'Tomato (UC 82B)', sku: 'SEED-TM-003', unit: 'grams', quantity: 250, minStock: 100, reorderPoint: 120, cost: 0.45, supplier: 'HarvestPlus', location: 'Seed Store', expiryDate: '2024-03-01', lastRestocked: '2023-09-15' },
];

router.get('/', (req, res) => {
  const { category, lowStock, search } = req.query;
  let data = [...items];
  if (category) data = data.filter(i => i.category === category);
  if (lowStock === 'true') data = data.filter(i => i.quantity <= i.reorderPoint);
  if (search) data = data.filter(i => i.name.toLowerCase().includes(search.toLowerCase()) || i.sku?.toLowerCase().includes(search.toLowerCase()));
  const low = items.filter(i => i.quantity <= i.reorderPoint).length;
  const critical = items.filter(i => i.quantity <= i.minStock).length;
  res.json({ success: true, data, stats: { total: items.length, lowStock: low, critical, totalValue: items.reduce((s, i) => s + i.quantity * i.cost, 0) } });
});

router.post('/', (req, res) => {
  const item = { ...req.body, _id: String(Date.now()), createdAt: new Date().toISOString() };
  items.push(item);
  res.status(201).json({ success: true, data: item });
});

router.patch('/:id', (req, res) => {
  const idx = items.findIndex(i => i._id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Item not found' });
  items[idx] = { ...items[idx], ...req.body };
  res.json({ success: true, data: items[idx] });
});

router.post('/:id/restock', (req, res) => {
  const item = items.find(i => i._id === req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Not found' });
  const { quantity, cost, supplier, batchNumber } = req.body;
  item.quantity += parseFloat(quantity || 0);
  if (cost) item.cost = parseFloat(cost);
  if (supplier) item.supplier = supplier;
  if (batchNumber) item.batchNumber = batchNumber;
  item.lastRestocked = new Date().toISOString();
  res.json({ success: true, data: item, message: `Restocked ${quantity} units` });
});

router.post('/:id/dispense', (req, res) => {
  const item = items.find(i => i._id === req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Not found' });
  const { quantity, purpose, fieldName } = req.body;
  if (parseFloat(quantity) > item.quantity) return res.status(400).json({ success: false, message: 'Insufficient stock' });
  item.quantity -= parseFloat(quantity);
  res.json({ success: true, data: item, message: `Dispensed ${quantity} ${item.unit}` });
});

router.delete('/:id', (req, res) => {
  const idx = items.findIndex(i => i._id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Not found' });
  items.splice(idx, 1);
  res.json({ success: true, message: 'Item deleted' });
});

module.exports = router;
