const db = require('../../db');
const { generateId, sanitizeUser, ALLOWED_SERVICE_TYPES } = require('../../lib/misc');
const {
  checkPhone, checkEmail
} = require('../../lib/validation');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const bcrypt = require('bcrypt');

function registerAdminPartnerRoutes(app) {
app.post('/api/admin/partners', async (req, res) => {
  let { legal_name, display_name, contact_phone, contact_email, address, service_types, gst_number } = req.body;
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request
  if (!legal_name || !display_name || !contact_phone || !service_types || !Array.isArray(service_types) || service_types.length === 0) {
    return res.status(400).json({ error: 'Missing required partner fields' });
  }
  const validPhone = checkPhone(contact_phone, res);
  if (!validPhone) return;
  contact_phone = validPhone;
  if (!service_types.every(st => ALLOWED_SERVICE_TYPES.includes(st))) {
    return res.status(400).json({ error: 'Invalid service_types enum' });
  }

  const validEmail = await checkEmail(contact_email, res);
  if (!validEmail) return;
  contact_email = validEmail;

  const users = await db.getTable('users');
  if (users.some(u => u.phone === contact_phone)) {
    return res.status(409).json({ error: 'Phone number already registered' });
  }

  const now = new Date().toISOString();
  const userId = 'u-' + generateId();
  const partnerId = 'ptr-' + generateId();
  const partnerUserId = 'pu-' + generateId();

  const newUser = {
    id: userId,
    tenant_id: 't1',
    region_id: null,
    phone: contact_phone,
    email: contact_email || null,
    password_hash: req.body.password ? bcrypt.hashSync(req.body.password, 10) : null,
    name: display_name,
    role: 'PARTNER_ADMIN',
    kyc_status: 'PENDING',
    no_show_count: 0,
    address: address || '',
    created_at: now
  };
  users.push(newUser);
  await db.saveTable('users', users);

  const partners = await db.getTable('partners');
  const newPartner = {
    id: partnerId,
    tenant_id: 't1',
    legal_name,
    display_name,
    contact_phone,
    contact_email: contact_email || null,
    address: address || '',
    gst_number: gst_number || null,
    service_types,
    is_active: true,
    onboarded_at: now,
    onboarded_by_admin_id: admin_id,
    promoted_from_lead_id: null,
    created_at: now,
    updated_at: now
  };
  partners.push(newPartner);
  await db.saveTable('partners', partners);

  const partnerUsers = await db.getTable('partner_users');
  const newPU = {
    id: partnerUserId,
    partner_id: partnerId,
    user_id: userId,
    role: 'OWNER',
    created_at: now
  };
  partnerUsers.push(newPU);
  await db.saveTable('partner_users', partnerUsers);

  await appendAudit(req, 'PARTNER_CREATE', 'partner', partnerId, null, newPartner);
  return res.json({ partner: newPartner, user: sanitizeUser(newUser) });
});

app.get('/api/admin/partners', async (req, res) => {
  const { is_active, region_id, service_type } = req.query;
  let partners = await db.getTable('partners');
  const partnerRegions = await db.getTable('partner_regions');
  const partnerPackages = await db.getTable('partner_packages');
  const customerBindings = await db.getTable('customer_partner_bindings');

  if (is_active !== undefined) {
    const activeBool = is_active === 'true';
    partners = partners.filter(p => p.is_active === activeBool);
  }

  if (region_id) {
    partners = partners.filter(p => partnerRegions.some(pr => pr.partner_id === p.id && pr.region_id === region_id && pr.is_active !== false));
  }

  if (service_type) {
    partners = partners.filter(p => Array.isArray(p.service_types) && p.service_types.includes(service_type));
  }

  const result = partners.map(p => {
    const prRows = partnerRegions.filter(pr => pr.partner_id === p.id && pr.is_active !== false);
    const distinctRegionIds = [...new Set(prRows.map(pr => pr.region_id))];
    const active_package_count = partnerPackages.filter(pp => pp.partner_id === p.id && pp.is_active !== false).length;
    const bound_customer_count = customerBindings.filter(cb => cb.cable_partner_id === p.id || cb.broadband_partner_id === p.id).length;
    return {
      ...p,
      regions: prRows,
      region_count: distinctRegionIds.length,
      region_ids: distinctRegionIds,
      active_package_count,
      bound_customer_count
    };
  });

  return res.json(result);
});

app.get('/api/admin/partners/:id', async (req, res) => {
  const { id } = req.params;
  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  const partnerRegions = (await db.getTable('partner_regions')).filter(pr => pr.partner_id === id);
  const partnerPackages = (await db.getTable('partner_packages')).filter(pp => pp.partner_id === id);
  const partnerUsers = (await db.getTable('partner_users')).filter(pu => pu.partner_id === id);
  const users = await db.getTable('users');

  const joinedUsers = partnerUsers.map(pu => {
    const u = users.find(usr => usr.id === pu.user_id);
    return {
      ...pu,
      user: sanitizeUser(u)
    };
  });

  const customerBindings = await db.getTable('customer_partner_bindings');
  const bound_customer_count = customerBindings.filter(cb => cb.cable_partner_id === id || cb.broadband_partner_id === id).length;

  return res.json({
    ...partner,
    partner,
    regions: partnerRegions,
    service_regions: partnerRegions.map(r => ({
      region_id: r.region_id,
      service_type: r.service_type,
      is_active: r.is_active !== false
    })),
    packages: partnerPackages,
    users: joinedUsers,
    bound_customer_count
  });
});

app.patch('/api/admin/partners/:id', async (req, res) => {
  const { id } = req.params;
  if (req.body.service_types !== undefined || req.body.promoted_from_lead_id !== undefined || req.body.id !== undefined) {
    return res.status(400).json({ error: 'Cannot update service_types or system fields directly via this endpoint' });
  }

  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  let validPhone = partner.contact_phone;
  if (req.body.contact_phone && req.body.contact_phone !== partner.contact_phone) {
    validPhone = checkPhone(req.body.contact_phone, res);
    if (!validPhone) return;
    const users = await db.getTable('users');
    const partnerUsers = (await db.getTable('partner_users')).filter(pu => pu.partner_id === id);
    const partnerUserIds = partnerUsers.map(pu => pu.user_id);
    const existing = users.find(u => u.phone === validPhone && !partnerUserIds.includes(u.id));
    if (existing) {
      return res.status(400).json({ error: 'Phone already registered' });
    }
  }

  let validEmail = partner.contact_email;
  if (req.body.contact_email !== undefined && req.body.contact_email !== partner.contact_email) {
    if (req.body.contact_email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(req.body.contact_email)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }
      validEmail = req.body.contact_email.trim().toLowerCase();
    } else {
      validEmail = '';
    }
  }

  const mutableFields = ['legal_name', 'display_name', 'address', 'gst_number'];
  const before = { ...partner };

  mutableFields.forEach(field => {
    if (req.body[field] !== undefined) {
      partner[field] = req.body[field];
    }
  });
  if (req.body.contact_phone) partner.contact_phone = validPhone;
  if (req.body.contact_email !== undefined) partner.contact_email = validEmail;

  partner.updated_at = new Date().toISOString();

  const partnerUsers = (await db.getTable('partner_users')).filter(pu => pu.partner_id === id);
  const users = await db.getTable('users');
  partnerUsers.forEach(pu => {
    const u = users.find(usr => usr.id === pu.user_id);
    if (u) {
      if (req.body.contact_phone) u.phone = validPhone;
      if (req.body.contact_email !== undefined) u.email = validEmail;
      if (req.body.display_name) u.name = req.body.display_name;
    }
  });

  await db.saveTable('partners', partners);
  await db.saveTable('users', users);

  await appendAudit(req, 'EDIT_PARTNER', 'partner', id, before, partner);
  return res.json(partner);
});

app.post('/api/admin/partners/:id/deactivate', async (req, res) => {
  const { id } = req.params;
  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  const before = { is_active: partner.is_active };
  partner.is_active = false;
  partner.updated_at = new Date().toISOString();
  await db.saveTable('partners', partners);

  const packages = await db.getTable('partner_packages');
  packages.forEach(pkg => {
    if (pkg.partner_id === id) {
      pkg.is_active = false;
      pkg.updated_at = new Date().toISOString();
    }
  });
  await db.saveTable('partner_packages', packages);

  await appendAudit(req, 'DEACTIVATE_PARTNER', 'partner', id, before, { is_active: false });
  return res.json(partner);
});

app.post('/api/admin/partners/:id/reactivate', async (req, res) => {
  const { id } = req.params;
  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  const before = { is_active: partner.is_active };
  partner.is_active = true;
  partner.updated_at = new Date().toISOString();
  await db.saveTable('partners', partners);

  await appendAudit(req, 'REACTIVATE_PARTNER', 'partner', id, before, { is_active: true });
  return res.json(partner);
});

app.post('/api/admin/partners/:id/service-types', async (req, res) => {
  const { id } = req.params;
  const { service_types, confirm } = req.body;

  if (!service_types || !Array.isArray(service_types) || !service_types.every(st => ALLOWED_SERVICE_TYPES.includes(st))) {
    return res.status(400).json({ error: 'Invalid service_types enum' });
  }

  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  const currentTypes = partner.service_types || [];
  const removedTypes = currentTypes.filter(st => !service_types.includes(st));

  if (removedTypes.length > 0) {
    const regions = (await db.getTable('partner_regions')).filter(pr => pr.partner_id === id && removedTypes.includes(pr.service_type));
    const packages = (await db.getTable('partner_packages')).filter(pp => pp.partner_id === id && removedTypes.includes(pp.service_type));

    if ((regions.length > 0 || packages.length > 0) && confirm !== true) {
      return res.json({
        requires_confirmation: true,
        warning: 'Removing service types will affect existing regions or packages.',
        affected_regions: regions,
        affected_packages: packages
      });
    }
  }

  const before = { service_types: partner.service_types };
  partner.service_types = service_types;
  partner.updated_at = new Date().toISOString();
  await db.saveTable('partners', partners);

  await appendAudit(req, 'UPDATE_PARTNER_SERVICE_TYPES', 'partner', id, before, { service_types });
  return res.json(partner);
});

app.post('/api/admin/partners/:id/regions', async (req, res) => {
  const { id } = req.params;
  const { region_id, service_type } = req.body;

  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  const regions = await db.getTable('regions');
  if (!regions.some(r => r.id === region_id)) {
    return res.status(400).json({ error: 'Region does not exist' });
  }

  if (!partner.service_types || !partner.service_types.includes(service_type)) {
    return res.status(400).json({ error: 'Partner does not support this service_type' });
  }

  const partnerRegions = await db.getTable('partner_regions');
  if (partnerRegions.some(pr => pr.partner_id === id && pr.region_id === region_id && pr.service_type === service_type)) {
    return res.status(409).json({ error: 'Duplicate region mapping for this partner and service_type' });
  }

  const newPR = {
    id: 'prg-' + generateId(),
    partner_id: id,
    region_id,
    service_type,
    is_active: true,
    created_at: new Date().toISOString()
  };
  partnerRegions.push(newPR);
  await db.saveTable('partner_regions', partnerRegions);

  await appendAudit(req, 'ADD_PARTNER_REGION', 'partner_region', newPR.id, null, newPR);
  return res.json(newPR);
});

app.post('/api/admin/partners/:id/regions/:regionRowId/deactivate', async (req, res) => {
  const { id, regionRowId } = req.params;
  const partnerRegions = await db.getTable('partner_regions');
  const pr = partnerRegions.find(p => p.id === regionRowId && p.partner_id === id);
  if (!pr) return res.status(404).json({ error: 'Partner region mapping not found' });

  const before = { is_active: pr.is_active };
  pr.is_active = false;
  await db.saveTable('partner_regions', partnerRegions);

  await appendAudit(req, 'DEACTIVATE_PARTNER_REGION', 'partner_region', pr.id, before, { is_active: false });
  return res.json(pr);
});

app.post('/api/admin/partners/:id/regions/:regionRowId/reactivate', async (req, res) => {
  const { id, regionRowId } = req.params;
  const partnerRegions = await db.getTable('partner_regions');
  const pr = partnerRegions.find(p => p.id === regionRowId && p.partner_id === id);
  if (!pr) return res.status(404).json({ error: 'Partner region mapping not found' });

  const before = { is_active: pr.is_active };
  pr.is_active = true;
  await db.saveTable('partner_regions', partnerRegions);

  await appendAudit(req, 'REACTIVATE_PARTNER_REGION', 'partner_region', pr.id, before, { is_active: true });
  return res.json(pr);
});

app.delete('/api/admin/partners/:id/regions/:regionRowId', async (req, res) => {
  const { id, regionRowId } = req.params;
  const partnerRegions = await db.getTable('partner_regions');
  const idx = partnerRegions.findIndex(p => p.id === regionRowId && p.partner_id === id);
  if (idx === -1) return res.status(404).json({ error: 'Partner region mapping not found' });

  const targetPR = partnerRegions[idx];
  const packages = (await db.getTable('partner_packages')).filter(pp => pp.partner_id === id && pp.service_type === targetPR.service_type);
  if (packages.some(pkg => pkg.active_regions && pkg.active_regions.includes(targetPR.region_id))) {
    return res.status(400).json({ error: 'Cannot delete region referenced by active packages' });
  }

  partnerRegions.splice(idx, 1);
  await db.saveTable('partner_regions', partnerRegions);

  await appendAudit(req, 'DELETE_PARTNER_REGION', 'partner_region', regionRowId, targetPR, null);
  return res.json({ success: true, message: 'Partner region mapping deleted.' });
});

app.post('/api/admin/partners/:id/packages', async (req, res) => {
  const { id } = req.params;
  const { service_type, name, description, face_value_rupees, cost_to_partner_rupees, point_cost, active_regions } = req.body;

  const partners = await db.getTable('partners');
  const partner = partners.find(p => p.id === id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });

  if (!service_type || !partner.service_types || !partner.service_types.includes(service_type)) {
    return res.status(400).json({ error: 'Service type must match one of partner service_types' });
  }

  if (!name || face_value_rupees === undefined || !active_regions || !Array.isArray(active_regions) || active_regions.length === 0) {
    return res.status(400).json({ error: 'At least one active region is required for this package' });
  }

  const partnerRegions = (await db.getTable('partner_regions')).filter(pr => pr.partner_id === id && pr.service_type === service_type && pr.is_active !== false);
  const partnerRegionIds = partnerRegions.map(pr => pr.region_id);

  if (!active_regions.every(rId => partnerRegionIds.includes(rId))) {
    return res.status(400).json({ error: 'Every active_region must be an active region served by partner for this service_type' });
  }

  const face = Number(face_value_rupees);
  const cost = Number(cost_to_partner_rupees !== undefined ? cost_to_partner_rupees : face_value_rupees);
  if (cost >= face) {
    return res.status(400).json({ 
      error: 'Cost to Partner must be less than Face Value',
      received: { cost_to_partner_rupees: cost, face_value_rupees: face }
    });
  }

  const pType = req.body.package_type || (req.body.is_timed ? 'PAID' : (req.body.duration_days ? 'PAID' : 'FREE'));
  let durDays = req.body.duration_days !== undefined && req.body.duration_days !== null ? Number(req.body.duration_days) : null;
  if (pType !== 'FREE' && (!durDays || durDays <= 0)) {
    return res.status(400).json({ error: 'Duration required for paid/promotional packages' });
  }
  if (pType === 'FREE') {
    durDays = null;
  }

  const now = new Date().toISOString();
  const packages = await db.getTable('partner_packages');
  const newPkg = {
    id: 'ppk-' + generateId(),
    partner_id: id,
    service_type,
    name,
    description: description || '',
    face_value_rupees: face,
    cost_to_partner_rupees: cost,
    point_cost: Number(point_cost !== undefined ? point_cost : face_value_rupees),
    active_regions,
    duration_days: durDays,
    is_timed: (pType !== 'FREE'),
    is_active: true,
    created_at: now,
    updated_at: now
  };
  packages.push(newPkg);
  await db.saveTable('partner_packages', packages);

  await appendAudit(req, 'CREATE_PARTNER_PACKAGE', 'partner_package', newPkg.id, null, newPkg);
  return res.json(newPkg);
});

app.patch('/api/admin/partners/:id/packages/:packageId', async (req, res) => {
  const { id, packageId } = req.params;
  const packages = await db.getTable('partner_packages');
  const pkg = packages.find(p => p.id === packageId && p.partner_id === id);
  if (!pkg) return res.status(404).json({ error: 'Package not found' });

  const before = { ...pkg };
  const targetFace = req.body.face_value_rupees !== undefined ? Number(req.body.face_value_rupees) : pkg.face_value_rupees;
  const targetCost = req.body.cost_to_partner_rupees !== undefined ? Number(req.body.cost_to_partner_rupees) : pkg.cost_to_partner_rupees;
  if (targetCost !== undefined && targetFace !== undefined && targetCost >= targetFace) {
    return res.status(400).json({ 
      error: 'Cost to Partner must be less than Face Value',
      received: { cost_to_partner_rupees: targetCost, face_value_rupees: targetFace }
    });
  }

  const mutableFields = ['name', 'description', 'face_value_rupees', 'cost_to_partner_rupees', 'point_cost', 'active_regions', 'duration_days', 'is_timed'];
  mutableFields.forEach(f => {
    if (req.body[f] !== undefined) {
      if (f === 'face_value_rupees' || f === 'cost_to_partner_rupees' || f === 'point_cost' || f === 'duration_days') {
        pkg[f] = req.body[f] !== null ? Number(req.body[f]) : null;
      } else {
        pkg[f] = req.body[f];
      }
    }
  });
  if (req.body.package_type !== undefined) {
    pkg.is_timed = (req.body.package_type !== 'FREE');
    if (req.body.package_type === 'FREE') pkg.duration_days = null;
  }
  pkg.updated_at = new Date().toISOString();
  await db.saveTable('partner_packages', packages);

  await appendAudit(req, 'EDIT_PARTNER_PACKAGE', 'partner_package', packageId, before, pkg);
  return res.json(pkg);
});

app.post('/api/admin/partners/:id/packages/:packageId/deactivate', async (req, res) => {
  const { id, packageId } = req.params;
  const packages = await db.getTable('partner_packages');
  const pkg = packages.find(p => p.id === packageId && p.partner_id === id);
  if (!pkg) return res.status(404).json({ error: 'Package not found' });

  const before = { is_active: pkg.is_active };
  pkg.is_active = false;
  pkg.updated_at = new Date().toISOString();
  await db.saveTable('partner_packages', packages);

  await appendAudit(req, 'DEACTIVATE_PARTNER_PACKAGE', 'partner_package', packageId, before, { is_active: false });
  return res.json(pkg);
});

app.post('/api/admin/partners/:id/packages/:packageId/reactivate', async (req, res) => {
  const { id, packageId } = req.params;
  const packages = await db.getTable('partner_packages');
  const pkg = packages.find(p => p.id === packageId && p.partner_id === id);
  if (!pkg) return res.status(404).json({ error: 'Package not found' });

  const before = { is_active: pkg.is_active };
  pkg.is_active = true;
  pkg.updated_at = new Date().toISOString();
  await db.saveTable('partner_packages', packages);

  await appendAudit(req, 'REACTIVATE_PARTNER_PACKAGE', 'partner_package', packageId, before, { is_active: true });
  return res.json(pkg);
});
}

module.exports = { registerAdminPartnerRoutes };
