const db = require('../../db');
const { generateId, sanitizeUser, ALLOWED_SERVICE_TYPES } = require('../../lib/misc');
const { appendAudit } = require('../../lib/audit');
const {
  _creditPointsOnDelivery, _sendOrderConfirmedSms
} = require('../../services/orders');
const smsHelper = require('../../lib/sms');

function registerAdminPartnerLeadRoutes(app) {
app.get('/api/admin/partner-leads', async (req, res) => {
  let leads = await db.getTable('partner_leads');
  const { status, region_id } = req.query;
  if (status) leads = leads.filter(l => l.status === status);
  if (region_id) leads = leads.filter(l => l.region_id === region_id);
  const enriched = leads.map(l => {
    let stArray = l.service_types;
    if (!stArray || !Array.isArray(stArray) || stArray.length === 0) {
      if (l.service_type === 'BOTH') stArray = ['CABLE', 'BROADBAND'];
      else if (l.service_type) stArray = [l.service_type];
      else stArray = ['CABLE'];
    }
    return {
      ...l,
      service_types: stArray,
      notes: l.notes || [],
      status: l.status || 'NEW'
    };
  }).reverse();
  return res.json(enriched);
});

app.post('/api/admin/partner-leads/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, reason } = req.body;
  const validStatuses = ['NEW', 'CONTACTED', 'NEGOTIATING', 'ONBOARDED', 'REJECTED'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  
  if (status === 'REJECTED') {
    if (!reason || reason.trim().length < 5) {
      return res.status(400).json({ error: 'Rejection reason must be at least 5 characters' });
    }
  }

  const leads = await db.getTable('partner_leads');
  const lead = leads.find(l => l.id === id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const oldStatus = lead.status || 'NEW';
  
  lead.status = status;
  if (status === 'REJECTED') {
    lead.reason = reason.trim();
  } else if (status === 'NEW' && reason === 'Reconsidered') {
    lead.reason = null;
  }
  
  await db.saveTable('partner_leads', leads);
  
  const auditDetails = { status };
  if (status === 'REJECTED') {
    auditDetails.reason = reason.trim();
  }
  
  await appendAudit(req, 'UPDATE_LEAD_STATUS', 'partner_lead', id, { status: oldStatus }, auditDetails);
  return res.json({ success: true, lead });
});

app.post('/api/admin/partner-leads/:id/notes', async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ error: 'Note text is required' });
  const leads = await db.getTable('partner_leads');
  const lead = leads.find(l => l.id === id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (!lead.notes) lead.notes = [];
  const noteObj = {
    id: 'n-' + generateId(),
    text: text.trim(),
    admin_id: req.user.userId,
    created_at: new Date().toISOString()
  };
  lead.notes.push(noteObj);
  await db.saveTable('partner_leads', leads);
  await appendAudit(req, 'ADD_LEAD_NOTE', 'partner_lead', id, null, { note: text.trim() });
  return res.json({ success: true, lead });
});

app.delete('/api/admin/partner-leads/:id', async (req, res) => {
  const { id } = req.params;
  const leads = await db.getTable('partner_leads');
  const idx = leads.findIndex(l => l.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Lead not found' });
  const oldLead = leads[idx];
  leads.splice(idx, 1);
  await db.saveTable('partner_leads', leads);
  await appendAudit(req, 'DELETE_LEAD', 'partner_lead', id, oldLead, null);
  return res.json({ success: true, message: 'Partner lead deleted' });
});

app.post('/api/admin/partner-leads/:id/promote', async (req, res) => {
  const { id } = req.params;
  const { legal_name, display_name, service_types, region_id } = req.body;
  if (!req.user || !req.user.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const admin_id = req.user.userId; // the signed-in admin, never a value from the request

  const leads = await db.getTable('partner_leads');
  const lead = leads.find(l => l.id === id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  if (lead.promoted_partner_id || lead.status === 'ONBOARDED') {
    return res.status(409).json({ error: 'Lead has already been promoted' });
  }

  let effectiveServiceTypes = service_types;
  if (!effectiveServiceTypes || !Array.isArray(effectiveServiceTypes) || effectiveServiceTypes.length === 0) {
    if (Array.isArray(lead.service_types) && lead.service_types.length > 0) {
      effectiveServiceTypes = lead.service_types;
    } else if (lead.service_type === 'BOTH') {
      effectiveServiceTypes = ['CABLE', 'BROADBAND'];
    } else if (lead.service_type === 'BROADBAND') {
      effectiveServiceTypes = ['BROADBAND'];
    } else if (lead.service_type === 'CABLE') {
      effectiveServiceTypes = ['CABLE'];
    } else if (Array.isArray(lead.service_type)) {
      effectiveServiceTypes = lead.service_type;
    } else if (typeof lead.service_type === 'string') {
      effectiveServiceTypes = [lead.service_type];
    } else {
      effectiveServiceTypes = ['CABLE'];
    }
  }

  if (!effectiveServiceTypes.every(st => ALLOWED_SERVICE_TYPES.includes(st))) {
    return res.status(400).json({ error: 'Valid service_types array is required' });
  }

  const contact_phone = lead.phone;
  const contact_email = lead.email || null;
  const address = lead.address || '';
  const finalLegalName = legal_name || lead.business_name || lead.name;
  const finalDisplayName = display_name || lead.business_name || lead.name;

  const users = await db.getTable('users');
  if (contact_phone && users.some(u => u.phone === contact_phone)) {
    return res.status(409).json({ error: 'Phone number already registered' });
  }
  if (contact_email && users.some(u => u.email && u.email.trim().toLowerCase() === contact_email.trim().toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered' });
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
    email: contact_email,
    password_hash: null,
    name: finalDisplayName,
    role: 'PARTNER_ADMIN',
    kyc_status: 'PENDING',
    no_show_count: 0,
    address: address,
    created_at: now
  };
  users.push(newUser);
  await db.saveTable('users', users);

  const partners = await db.getTable('partners');
  const newPartner = {
    id: partnerId,
    tenant_id: 't1',
    legal_name: finalLegalName,
    display_name: finalDisplayName,
    contact_phone,
    contact_email,
    address,
    gst_number: null,
    service_types: effectiveServiceTypes,
    is_active: true,
    onboarded_at: now,
    onboarded_by_admin_id: admin_id,
    promoted_from_lead_id: lead.id,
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

  const targetRegionId = region_id || lead.region_id;
  if (targetRegionId) {
    const partnerRegions = await db.getTable('partner_regions');
    for (const st of effectiveServiceTypes) {
      if (!partnerRegions.some(pr => pr.partner_id === partnerId && pr.region_id === targetRegionId && pr.service_type === st)) {
        partnerRegions.push({
          id: 'prg-' + generateId(),
          partner_id: partnerId,
          region_id: targetRegionId,
          service_type: st,
          is_active: true,
          created_at: now
        });
      }
    }
    await db.saveTable('partner_regions', partnerRegions);
  }

  const beforeLead = { status: lead.status, promoted_partner_id: lead.promoted_partner_id };
  lead.status = 'ONBOARDED';
  lead.promoted_partner_id = partnerId;
  lead.promoted_by_admin_id = admin_id;
  lead.promoted_at = now;
  await db.saveTable('partner_leads', leads);

  await appendAudit(req, 'LEAD_PROMOTED', 'partner_lead', lead.id, beforeLead, lead);
  await appendAudit(req, 'PARTNER_CREATE', 'partner', partnerId, null, newPartner);

  return res.json({ partner: newPartner, user: sanitizeUser(newUser), lead });
});

app.post('/api/admin/partner-leads/:id/disapprove', async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason) {
    return res.status(400).json({ error: 'Reason is required' });
  }

  const partnerLeads = await db.getTable('partner_leads');
  const lead = partnerLeads.find(l => l.id === id);
  if (!lead) {
    return res.status(404).json({ error: 'Partner lead not found' });
  }

  const oldStatus = lead.status;
  lead.status = 'REJECTED';
  lead.rejection_reason = reason;
  lead.rejected_at = new Date().toISOString();

  await db.saveTable('partner_leads', partnerLeads);

  if (lead.phone && smsHelper.isSmsConfigured()) {
    try {
      await smsHelper.sendSms(lead.phone, `Partner Lead Application Disapproved: ${reason}`);
    } catch (e) {
      console.error('Failed to send lead rejection SMS:', e);
    }
  }

  await appendAudit(req, 'DISAPPROVE_PARTNER_LEAD', 'partner_lead', id,
    { status: oldStatus },
    { status: 'REJECTED', rejection_reason: reason }
  );

  return res.json({ success: true, message: 'Partner lead rejected', lead });
});
}

module.exports = { registerAdminPartnerLeadRoutes };
