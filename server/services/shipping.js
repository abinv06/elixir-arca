let shiprocketTokenCache = { token: '', expiresAt: 0 };

export function getConfiguredIndiaPartner() {
  if (process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD) {
    return 'shiprocket';
  }
  if (process.env.DELHIVERY_API_TOKEN) {
    return 'delhivery';
  }
  return null;
}

async function getShiprocketToken() {
  if (shiprocketTokenCache.token && Date.now() < shiprocketTokenCache.expiresAt) {
    return shiprocketTokenCache.token;
  }
  const resp = await fetch('https://apiv2.shiprocket.in/v1/external/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD,
    }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.token) {
    throw new Error(data.message || 'Shiprocket authentication failed.');
  }
  // Token is valid for 10 days; cache for 9 days
  shiprocketTokenCache = {
    token: data.token,
    expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000,
  };
  return data.token;
}

function getDelhiveryBaseUrl() {
  return process.env.DELHIVERY_ENV === 'staging'
    ? 'https://staging-express.delhivery.com'
    : 'https://track.delhivery.com';
}

export async function checkIndiaPincodeServiceability(pincode, cod = false) {
  const cleanPin = String(pincode || '').trim();
  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return { serviceable: false, error: 'Please enter a valid 6-digit Indian PIN code.' };
  }

  const partner = getConfiguredIndiaPartner();
  const pickupPin = process.env.PICKUP_PINCODE || '400052';

  if (partner === 'shiprocket') {
    const token = await getShiprocketToken();
    const qs = new URLSearchParams({
      pickup_postcode: pickupPin,
      delivery_postcode: cleanPin,
      weight: '0.5',
      cod: cod ? '1' : '0',
    });
    const resp = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?${qs.toString()}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await resp.json();
    const companies = data?.data?.available_courier_companies || [];
    if (!resp.ok || companies.length === 0) {
      return {
        serviceable: false,
        partner: 'Shiprocket',
        pincode: cleanPin,
        error: 'No courier currently available for this PIN code.',
      };
    }
    const sorted = [...companies].sort((a, b) => Number(a.rate) - Number(b.rate));
    const best = sorted[0];
    return {
      serviceable: true,
      mode: 'live',
      partner: 'Shiprocket',
      pincode: cleanPin,
      courierName: best.courier_name,
      courierId: best.courier_company_id,
      estimatedDays: best.estimated_delivery_days || '3-5',
      codAvailable: true,
      rateInr: Number(best.rate || 0),
    };
  }

  if (partner === 'delhivery') {
    const resp = await fetch(
      `${getDelhiveryBaseUrl()}/c/api/pin-codes/json/?filter_codes=${cleanPin}`,
      { headers: { Authorization: `Token ${process.env.DELHIVERY_API_TOKEN}` } }
    );
    const data = await resp.json();
    const info = data?.delivery_codes?.[0]?.postal_code;
    if (!info || info.pre_paid !== 'Y') {
      return {
        serviceable: false,
        partner: 'Delhivery',
        pincode: cleanPin,
        error: 'PIN code is currently non-serviceable on Delhivery.',
      };
    }
    return {
      serviceable: true,
      mode: 'live',
      partner: 'Delhivery',
      pincode: cleanPin,
      courierName: 'Delhivery Express',
      estimatedDays: cleanPin.startsWith('40') ? '2-3' : '3-5',
      codAvailable: info.cash === 'Y',
      city: info.city || '',
      state: info.state_code || '',
    };
  }

  // Standard India PIN zone check before live courier credentials are added
  const isMumbaiMetro = cleanPin.startsWith('400') || cleanPin.startsWith('401');
  return {
    serviceable: true,
    mode: 'standard',
    partner: 'BlueDart / Delhivery Priority',
    pincode: cleanPin,
    courierName: 'BlueDart / Delhivery Priority',
    estimatedDays: isMumbaiMetro ? '1-2' : '3-5',
    codAvailable: true,
  };
}

export async function bookIndiaShipment(order) {
  if (!order) throw new Error('Order not found.');
  const country = (order.shippingAddress?.country || '').trim().toLowerCase();
  if (country !== 'india') {
    throw new Error('Automated India courier booking applies only to Indian delivery addresses.');
  }

  const partner = getConfiguredIndiaPartner();
  if (!partner) {
    throw new Error(
      'No India courier API configured yet. Add SHIPROCKET_EMAIL + SHIPROCKET_PASSWORD (or DELHIVERY_API_TOKEN) in server/.env to auto-book AWB shipments.'
    );
  }

  const addr = order.shippingAddress;
  const localPhone = String(addr.phone || order.customerPhone || '').replace(/\D/g, '').slice(-10);
  const nameParts = String(addr.fullName || order.customerName || 'Patron').trim().split(/\s+/);
  const firstName = nameParts[0] || 'Patron';
  const lastName = nameParts.slice(1).join(' ') || '.';
  const isCod = order.paymentMethodId === 'cod';

  if (partner === 'shiprocket') {
    const token = await getShiprocketToken();
    const orderPayload = {
      order_id: order.id,
      order_date: new Date(order.createdAt || Date.now()).toISOString().slice(0, 19).replace('T', ' '),
      pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || 'Primary',
      billing_customer_name: firstName,
      billing_last_name: lastName,
      billing_address: addr.line1,
      billing_city: addr.city,
      billing_pincode: addr.postalCode,
      billing_state: addr.state || addr.city,
      billing_country: 'India',
      billing_email: order.customerEmail || 'concierge@elixirarca.com',
      billing_phone: localPhone,
      shipping_is_billing: true,
      order_items: (order.items || []).map((it, idx) => ({
        name: it.name,
        sku: it.productId || `EA-${idx + 1}`,
        units: it.quantity,
        selling_price: it.unitPriceInr,
      })),
      payment_method: isCod ? 'COD' : 'Prepaid',
      sub_total: order.totalInr,
      length: 16,
      breadth: 12,
      height: 8,
      weight: 0.5,
    };

    const createResp = await fetch(
      'https://apiv2.shiprocket.in/v1/external/orders/create/adhoc',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      }
    );
    const created = await createResp.json();
    if (!createResp.ok || !created.shipment_id) {
      throw new Error(created.message || 'Shiprocket order creation failed.');
    }

    const awbResp = await fetch(
      'https://apiv2.shiprocket.in/v1/external/courier/assign/awb',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ shipment_id: created.shipment_id }),
      }
    );
    const awbData = await awbResp.json();
    const assigned = awbData?.response?.data || {};
    return {
      partner: 'Shiprocket',
      courier: assigned.courier_name || 'Shiprocket Priority Courier',
      trackingNumber: assigned.awb_code || `SR-${created.shipment_id}`,
      shipmentId: String(created.shipment_id),
      note: `Booked via Shiprocket (Shipment #${created.shipment_id})`,
    };
  }

  // Delhivery One Direct
  const manifestData = {
    shipments: [
      {
        name: addr.fullName,
        add: addr.line1,
        pin: addr.postalCode,
        city: addr.city,
        state: addr.state || '',
        country: 'India',
        phone: localPhone,
        order: order.id,
        payment_mode: isCod ? 'COD' : 'Pre-paid',
        products_desc: (order.items || []).map((i) => `${i.name} x${i.quantity}`).join(', '),
        cod_amount: isCod ? String(order.totalInr) : '0',
        total_amount: String(order.totalInr),
        weight: '500',
        pieces: String((order.items || []).reduce((s, i) => s + i.quantity, 0)),
        seller_name: 'Elixir Arca Botanical Rituals',
      },
    ],
    pickup_location: {
      name: process.env.DELHIVERY_WAREHOUSE_NAME || 'Elixir Arca Mumbai',
    },
  };

  const formBody = new URLSearchParams({
    format: 'json',
    data: JSON.stringify(manifestData),
  });

  const delhiveryResp = await fetch(`${getDelhiveryBaseUrl()}/api/cmu/create.json`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${process.env.DELHIVERY_API_TOKEN}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formBody.toString(),
  });
  const delhiveryJson = await delhiveryResp.json();
  const pkg = delhiveryJson?.packages?.[0];
  if (!delhiveryResp.ok || !pkg?.waybill) {
    throw new Error(delhiveryJson?.rmk || 'Delhivery shipment manifestation failed.');
  }

  return {
    partner: 'Delhivery',
    courier: 'Delhivery Express',
    trackingNumber: pkg.waybill,
    note: `Manifested via Delhivery Express (Waybill ${pkg.waybill})`,
  };
}
