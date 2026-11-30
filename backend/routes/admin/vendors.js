const db = require('../../db');
const { generateId } = require('../../lib/misc');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');

function registerAdminVendorRoutes(app) {
app.get('/api/admin/vendors/load', async (req, res) => {
  const { region_id } = req.query;
  if (!region_id) return res.status(400).json({ error: 'region_id is required' });

  const vendors = await db.getTable('vendors');
  const stockists = await db.getTable('stockists');
  const stockistVendors = await db.getTable('stockist_vendors');

  const activeVendors = vendors.filter(v => v.region_id === region_id && v.is_active !== false);

  const loadData = activeVendors.map(v => {
    const approved_stockists = stockistVendors
      .filter(sv => sv.vendor_id === v.id)
      .map(sv => stockists.find(st => st.id === sv.stockist_id))
      .filter(s => s && s.is_active !== false)
      .filter((s, i, arr) => arr.findIndex(x => x.id === s.id) === i);

    return {
      id: v.id,
      name: v.name,
      stockist_count: approved_stockists.length
    };
  });

  return res.json(loadData);
});

app.get('/api/admin/vendors', async (req, res) => {
  const vendors = await db.getTable('vendors');
  const includeInactive = req.query.include_inactive === 'true';
  const visible = vendors.filter(v => includeInactive || v.is_active !== false);

  const stockists = await db.getTable('stockists');
  const stockistVendors = await db.getTable('stockist_vendors');

  const enriched = visible.map(v => {
    const approved_stockists = stockistVendors
      .filter(sv => sv.vendor_id === v.id)
      .map(sv => stockists.find(st => st.id === sv.stockist_id))
      .filter(s => s && s.is_active !== false)
      // dedupe in case of duplicate join rows:
      .filter((s, i, arr) => arr.findIndex(x => x.id === s.id) === i)
      .map(s => ({
        id: s.id,
        name: s.name,
        shop_name: s.shop_name,
        is_main: s.vendor_id === v.id
      }));

    return { 
      ...v, 
      approved_stockists, 
      approved_count: approved_stockists.length 
    };
  });

  res.json(enriched);
});

app.post('/api/admin/vendors', async (req, res) => {
  const { name, regionId } = req.body;
  if (!name || !regionId) return res.status(400).json({ error: 'Name and regionId required' });
  const vendors = await db.getTable('vendors');
  const newVendor = { id: 'v-' + generateId(), tenant_id: 't1', region_id: regionId, name, created_at: new Date().toISOString() };
  vendors.push(newVendor);
  await db.saveTable('vendors', vendors);
  return res.json({ success: true, vendor: newVendor });
});

app.patch('/api/admin/vendors/:id', async (req, res) => {
  const vendors = await db.getTable('vendors');
  const vendor = vendors.find(v => v.id === req.params.id);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

  const { name, region_id, is_active } = req.body;
  if (name === undefined && region_id === undefined && is_active === undefined) {
    return res.status(400).json({ error: 'no_fields', message: 'No fields to update.' });
  }

  const before = { ...vendor };

  if (name !== undefined) {
    const clean = String(name).trim();
    if (clean.length < 2) {
      return res.status(400).json({ error: 'invalid_name', message: 'Wholesaler name must be at least 2 characters.' });
    }
    vendor.name = clean;
  }

  if (region_id !== undefined) {
    const regions = await db.getTable('regions');
    if (!regions.find(r => r.id === region_id)) {
      return res.status(400).json({ error: 'invalid_region', message: 'Region does not exist.' });
    }
    vendor.region_id = region_id;
  }

  if (is_active !== undefined) {
    vendor.is_active = Boolean(is_active);
    vendor.deactivated_at = vendor.is_active ? null : new Date().toISOString();
  }

  await db.saveTable('vendors', vendors);
  await appendAudit(req, 'UPDATE_VENDOR', 'vendor', vendor.id, before, { ...vendor });
  return res.json({ success: true, vendor });
});

app.delete('/api/admin/vendors/:id', async (req, res) => {
  const vendors = await db.getTable('vendors');
  const vendor = vendors.find(v => v.id === req.params.id);
  if (!vendor) return res.status(404).json({ error: 'Vendor not found' });

  const stockists = await db.getTable('stockists');
  const links = await db.getTable('stockist_vendors');
  const refCount = stockists.filter(s => s.vendor_id === vendor.id).length
                 + links.filter(l => l.vendor_id === vendor.id).length;

  const before = { ...vendor };

  if (refCount === 0) {
    const next = vendors.filter(v => v.id !== vendor.id);
    await db.saveTable('vendors', next);
    await appendAudit(req, 'DELETE_VENDOR', 'vendor', vendor.id, before, { reference_count: 0 });
    return res.json({ success: true, action: 'DELETED', reference_count: 0 });
  }

  return res.status(409).json({ error: 'vendor_in_use', reference_count: refCount });
});

app.get('/api/admin/vendors/:id/references', async (req, res) => {
  const stockists = await db.getTable('stockists');
  const links = await db.getTable('stockist_vendors');
  const refCount = stockists.filter(s => s.vendor_id === req.params.id).length
                 + links.filter(l => l.vendor_id === req.params.id).length;
  return res.json({ reference_count: refCount });
});
}

module.exports = { registerAdminVendorRoutes };
