import crypto from 'crypto';
import { readDB, updateDB, hashPassword, verifyPassword } from './db.js';
import { supabasePublic, supabaseAdmin, hasSupabaseAdmin } from './supabase.js';

function mapCategoryRow(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    image: row.image || '',
    displayOrder: row.display_order ?? 1,
  };
}

function mapReviewRow(row) {
  return {
    id: row.id,
    userId: row.user_id || undefined,
    userName: row.user_name,
    country: row.country || 'India',
    rating: Number(row.rating),
    title: row.title || '',
    comment: row.comment,
    createdAt: row.created_at,
  };
}

function mapProductRow(row, reviews = []) {
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle || '',
    categoryId: row.category_id,
    categoryName: row.category_name || '',
    sku: row.sku || '',
    priceInr: Number(row.price_inr),
    mrpInr: Number(row.mrp_inr || row.price_inr),
    weight: row.weight || '',
    stock: Number(row.stock ?? 0),
    featured: Boolean(row.featured),
    bestseller: Boolean(row.bestseller),
    badge: row.badge || '',
    images: Array.isArray(row.images) ? row.images : [],
    shortDescription: row.short_description || '',
    description: row.description || '',
    ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
    howToUse: row.how_to_use || '',
    skinType: row.skin_type || 'All Skin Types',
    rating: Number(row.rating ?? 5),
    reviewCount: Number(row.review_count ?? reviews.length),
    reviews,
    createdAt: row.created_at,
  };
}

function mapCouponRow(row) {
  return {
    id: row.id,
    code: row.code,
    description: row.description || '',
    discountType: row.discount_type,
    value: Number(row.value),
    minOrderInr: Number(row.min_order_inr || 0),
    maxDiscountInr: Number(row.max_discount_inr || 1500),
    active: Boolean(row.active),
    expiresAt: row.expires_at,
  };
}

function mapOrderRow(row, items = [], returnReq = null) {
  return {
    id: row.id,
    userId: row.customer_id,
    customerPhone: row.customer_phone,
    customerName: row.customer_name,
    customerEmail: row.customer_email || '',
    shippingAddress: row.shipping_address,
    region: row.region,
    currency: row.currency,
    exchangeRate: Number(row.exchange_rate || 1),
    items: items.map((it) => ({
      productId: it.product_id,
      name: it.name,
      subtitle: it.subtitle,
      image: it.image,
      quantity: Number(it.quantity),
      unitPriceInr: Number(it.unit_price_inr),
      totalInr: Number(it.total_inr),
    })),
    subtotalInr: Number(row.subtotal_inr),
    discountInr: Number(row.discount_inr || 0),
    couponCode: row.coupon_code,
    shippingInr: Number(row.shipping_inr || 0),
    totalInr: Number(row.total_inr),
    totalDisplay: row.total_display,
    paymentGateway: row.payment_gateway,
    paymentMethodId: row.payment_method_id,
    paymentDetailsMeta: row.payment_details_meta || '',
    paymentStatus: row.payment_status,
    transactionId: row.transaction_id,
    orderStatus: row.order_status,
    trackingNumber: row.tracking_number || '',
    courier: row.courier || '',
    statusHistory: Array.isArray(row.status_history) ? row.status_history : [],
    returnRequest: returnReq
      ? {
          id: returnReq.id,
          reason: returnReq.reason,
          resolutionType: returnReq.resolution_type,
          notes: returnReq.notes || '',
          status: returnReq.status,
          adminNote: returnReq.admin_note || '',
          requestedAt: returnReq.requested_at,
          updatedAt: returnReq.updated_at,
        }
      : null,
    createdAt: row.created_at,
  };
}

export const repo = {
  isFullSupabase: () => hasSupabaseAdmin,

  async getMeta() {
    const { data: cats, error: catErr } = await supabasePublic
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });
    const { data: coups, error: coupErr } = await supabasePublic
      .from('coupons')
      .select('code, description, discount_type, value, min_order_inr, active, expires_at')
      .eq('active', true);
    const { data: revRows } = await supabasePublic
      .from('product_reviews')
      .select('*')
      .gte('rating', 4)
      .order('created_at', { ascending: false })
      .limit(4);

    if (!catErr && !coupErr && cats) {
      const now = new Date();
      return {
        currencies: [{ code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 1, region: 'India & Worldwide' }],
        categories: cats.map(mapCategoryRow),
        activeCoupons: (coups || [])
          .filter((c) => !c.expires_at || new Date(c.expires_at) >= now)
          .map((c) => ({
            code: c.code,
            description: c.description,
            discountType: c.discount_type,
            value: Number(c.value),
            minOrderInr: Number(c.min_order_inr || 0),
          })),
        featuredReviews: (revRows || []).map(mapReviewRow),
      };
    }

    const db = readDB();
    return {
      currencies: db.currencies,
      categories: [...db.categories].sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99)),
      activeCoupons: db.coupons.filter((c) => c.active),
      featuredReviews: [],
    };
  },

  async getProducts(filters = {}) {
    const { data, error } = await supabasePublic
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    let items = !error && data ? data.map((row) => mapProductRow(row)) : [...readDB().products];
    const { category, search, featured, bestseller, sort, minPrice, maxPrice } = filters;

    if (category && category !== 'all') {
      items = items.filter(
        (p) => p.categoryId === category || p.categoryName.toLowerCase() === category.toLowerCase()
      );
    }
    if (featured === 'true') items = items.filter((p) => p.featured);
    if (bestseller === 'true') items = items.filter((p) => p.bestseller);
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          (p.ingredients || []).some((ing) => ing.toLowerCase().includes(q))
      );
    }
    if (minPrice) items = items.filter((p) => p.priceInr >= Number(minPrice));
    if (maxPrice) items = items.filter((p) => p.priceInr <= Number(maxPrice));

    switch (sort) {
      case 'price_asc':
        items.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case 'price_desc':
        items.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case 'rating':
        items.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return items;
  },

  async getProductById(id) {
    const { data: prodRow, error } = await supabasePublic
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!error && prodRow) {
      const { data: revRows } = await supabasePublic
        .from('product_reviews')
        .select('*')
        .eq('product_id', id)
        .order('created_at', { ascending: false });
      const { data: relRows } = await supabasePublic
        .from('products')
        .select('*')
        .eq('category_id', prodRow.category_id)
        .neq('id', id)
        .limit(4);

      const product = mapProductRow(prodRow, (revRows || []).map(mapReviewRow));
      const related = (relRows || []).map((r) => mapProductRow(r));
      return { product, related };
    }

    const db = readDB();
    const product = db.products.find((p) => p.id === id);
    if (!product) return null;
    const related = db.products
      .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4);
    return { product, related };
  },

  async addProductReview(productId, user, payload) {
    const { rating, title, comment, country } = payload;
    const reviewId = `rev-${crypto.randomUUID().slice(0, 8)}`;

    if (supabaseAdmin) {
      const { data: prodRow } = await supabaseAdmin
        .from('products')
        .select('*')
        .eq('id', productId)
        .maybeSingle();
      if (!prodRow) return null;

      const { data: customer } = await supabaseAdmin
        .from('customers')
        .select('name')
        .eq('id', user.id)
        .maybeSingle();

      const reviewRow = {
        id: reviewId,
        product_id: productId,
        user_id: user.id,
        user_name: customer?.name || user.name || 'Verified Patron',
        country: country || 'India',
        rating,
        title: (title && title.trim()) || 'Verified Ritual Review',
        comment: comment.trim(),
      };

      const { error: insErr } = await supabaseAdmin.from('product_reviews').insert(reviewRow);
      if (insErr) throw new Error(insErr.message);

      const { data: allRevs } = await supabaseAdmin
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      const reviewCount = allRevs.length;
      const avg = Number(
        (allRevs.reduce((s, r) => s + Number(r.rating), 0) / reviewCount).toFixed(1)
      );

      await supabaseAdmin
        .from('products')
        .update({ rating: avg, review_count: reviewCount })
        .eq('id', productId);

      const { data: updatedProd } = await supabaseAdmin
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      return {
        product: mapProductRow(updatedProd, allRevs.map(mapReviewRow)),
        review: mapReviewRow({ ...reviewRow, created_at: new Date().toISOString() }),
      };
    }

    return updateDB((db) => {
      const product = db.products.find((p) => p.id === productId);
      if (!product) return null;
      const foundUser = db.users.find((u) => u.id === user.id);
      const review = {
        id: reviewId,
        userId: user.id,
        userName: (foundUser && foundUser.name) || user.name || 'Verified Patron',
        country: country || 'India',
        rating,
        title: (title && title.trim()) || 'Verified Ritual Review',
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      };
      product.reviews = [review, ...(product.reviews || [])];
      product.reviewCount = product.reviews.length;
      const sum = product.reviews.reduce((acc, r) => acc + r.rating, 0);
      product.rating = Number((sum / product.reviewCount).toFixed(1));
      return { product, review };
    });
  },

  async evaluateCoupon(code, subtotalInr) {
    if (!code || !code.trim()) {
      return { valid: false, error: 'Please enter a coupon code.' };
    }
    const normalized = code.trim().toUpperCase();

    let coupon = null;
    const { data, error } = await supabasePublic
      .from('coupons')
      .select('*')
      .ilike('code', normalized)
      .maybeSingle();

    if (!error && data) {
      coupon = mapCouponRow(data);
    } else {
      const db = readDB();
      coupon = db.coupons.find((c) => c.code.toUpperCase() === normalized) || null;
    }

    if (!coupon || !coupon.active) {
      return { valid: false, error: 'Invalid or inactive coupon code.' };
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return { valid: false, error: 'This coupon has expired.' };
    }
    if (subtotalInr < (coupon.minOrderInr || 0)) {
      return {
        valid: false,
        error: `Minimum order of ₹${coupon.minOrderInr} required for ${coupon.code}.`,
      };
    }

    let discountInr = 0;
    if (coupon.discountType === 'percent') {
      discountInr = Math.round((subtotalInr * coupon.value) / 100);
      if (coupon.maxDiscountInr) discountInr = Math.min(discountInr, coupon.maxDiscountInr);
    } else {
      discountInr = Math.min(subtotalInr, coupon.value);
    }

    return {
      valid: true,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        value: coupon.value,
      },
      discountInr,
    };
  },

  // Customer Account Auth (User ID + Password)
  async registerCustomer({ userId, password, name, countryCode, localNumber, fullPhone, email, address }) {
    const cleanUserId = userId.trim();
    const passHash = hashPassword(password);
    const savedAddress = {
      id: `addr-${crypto.randomUUID().slice(0, 6)}`,
      label: 'Primary Delivery',
      fullName: name.trim(),
      phone: fullPhone,
      line1: address.line1.trim(),
      city: address.city.trim(),
      state: (address.state || '').trim(),
      postalCode: (address.postalCode || '').trim(),
      country: address.country.trim(),
    };

    if (supabaseAdmin) {
      const { data: existingById } = await supabaseAdmin
        .from('customers')
        .select('id')
        .ilike('user_id', cleanUserId)
        .maybeSingle();
      if (existingById) {
        return { error: 'This User ID is already taken. Please choose another.' };
      }

      const { data: existingByPhone } = await supabaseAdmin
        .from('customers')
        .select('*')
        .eq('phone', fullPhone)
        .maybeSingle();

      if (existingByPhone && existingByPhone.password_hash) {
        return { error: 'An account with this contact number already exists. Please sign in.' };
      }

      if (existingByPhone) {
        const mergedAddresses = [savedAddress, ...(existingByPhone.addresses || [])];
        const { data: updated, error } = await supabaseAdmin
          .from('customers')
          .update({
            user_id: cleanUserId,
            password_hash: passHash,
            name: name.trim(),
            email: (email || existingByPhone.email || '').trim(),
            addresses: mergedAddresses,
          })
          .eq('id', existingByPhone.id)
          .select()
          .single();
        if (error) return { error: error.message };
        return {
          user: {
            id: updated.id,
            userId: updated.user_id,
            phone: updated.phone,
            countryCode: updated.country_code,
            localNumber: updated.local_number,
            name: updated.name,
            email: updated.email || '',
            addresses: updated.addresses || [],
            createdAt: updated.created_at,
          },
        };
      }

      const newRow = {
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        user_id: cleanUserId,
        password_hash: passHash,
        phone: fullPhone,
        country_code: countryCode,
        local_number: localNumber,
        name: name.trim(),
        email: (email || '').trim(),
        addresses: [savedAddress],
      };
      const { data: inserted, error } = await supabaseAdmin
        .from('customers')
        .insert(newRow)
        .select()
        .single();
      if (error) return { error: error.message };
      return {
        user: {
          id: inserted.id,
          userId: inserted.user_id,
          phone: inserted.phone,
          countryCode: inserted.country_code,
          localNumber: inserted.local_number,
          name: inserted.name,
          email: inserted.email || '',
          addresses: inserted.addresses || [],
          createdAt: inserted.created_at,
        },
      };
    }

    return updateDB((draft) => {
      if (draft.users.some((u) => (u.userId || '').toLowerCase() === cleanUserId.toLowerCase())) {
        return { error: 'This User ID is already taken. Please choose another.' };
      }
      if (draft.users.some((u) => u.phone === fullPhone && u.passwordHash)) {
        return { error: 'An account with this contact number already exists. Please sign in.' };
      }
      const user = {
        id: `user-${crypto.randomUUID().slice(0, 8)}`,
        userId: cleanUserId,
        passwordHash: passHash,
        phone: fullPhone,
        countryCode,
        localNumber,
        name: name.trim(),
        email: (email || '').trim(),
        addresses: [savedAddress],
        createdAt: new Date().toISOString(),
      };
      draft.users.push(user);
      const { passwordHash: _omit, ...safeUser } = user;
      return { user: safeUser };
    });
  },

  async loginCustomer(userId, password) {
    const cleanId = String(userId || '').trim();
    if (!cleanId || !password) return null;

    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('customers')
        .select('*')
        .ilike('user_id', cleanId)
        .maybeSingle();
      if (!data || !data.password_hash || !verifyPassword(password, data.password_hash)) {
        return null;
      }
      return {
        id: data.id,
        userId: data.user_id,
        phone: data.phone,
        countryCode: data.country_code,
        localNumber: data.local_number,
        name: data.name,
        email: data.email || '',
        addresses: data.addresses || [],
        createdAt: data.created_at,
      };
    }

    const db = readDB();
    const found = db.users.find(
      (u) => (u.userId || '').toLowerCase() === cleanId.toLowerCase()
    );
    if (!found || !found.passwordHash || !verifyPassword(password, found.passwordHash)) {
      return null;
    }
    const { passwordHash: _omit, ...safeUser } = found;
    return safeUser;
  },

  async getCustomerById(id) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin.from('customers').select('*').eq('id', id).maybeSingle();
      if (!data) return null;
      return {
        id: data.id,
        userId: data.user_id || '',
        phone: data.phone,
        countryCode: data.country_code,
        localNumber: data.local_number,
        name: data.name,
        email: data.email || '',
        addresses: data.addresses || [],
        createdAt: data.created_at,
      };
    }
    const found = readDB().users.find((u) => u.id === id);
    if (!found) return null;
    const { passwordHash: _omit, ...safeUser } = found;
    return safeUser;
  },

  async updateCustomerProfile(id, { name, email, address }) {
    if (supabaseAdmin) {
      const existing = await this.getCustomerById(id);
      if (!existing) return null;
      const patch = {};
      if (typeof name === 'string' && name.trim()) patch.name = name.trim();
      if (typeof email === 'string') patch.email = email.trim();
      if (address && address.line1 && address.city && address.country) {
        const addrId = address.id || `addr-${crypto.randomUUID().slice(0, 6)}`;
        const newAddr = {
          id: addrId,
          label: address.label || 'Saved Address',
          fullName: address.fullName || existing.name,
          phone: address.phone || existing.phone,
          line1: address.line1,
          city: address.city,
          state: address.state || '',
          postalCode: address.postalCode || '',
          country: address.country,
        };
        const list = [...(existing.addresses || [])];
        const idx = list.findIndex((a) => a.id === addrId);
        if (idx >= 0) list[idx] = newAddr;
        else list.unshift(newAddr);
        patch.addresses = list;
      }
      const { data: updated } = await supabaseAdmin
        .from('customers')
        .update(patch)
        .eq('id', id)
        .select()
        .single();
      return {
        id: updated.id,
        phone: updated.phone,
        countryCode: updated.country_code,
        localNumber: updated.local_number,
        name: updated.name,
        email: updated.email || '',
        addresses: updated.addresses || [],
      };
    }

    return updateDB((db) => {
      const user = db.users.find((u) => u.id === id);
      if (!user) return null;
      if (typeof name === 'string' && name.trim()) user.name = name.trim();
      if (typeof email === 'string') user.email = email.trim();
      if (address && address.line1 && address.city && address.country) {
        const addrId = address.id || `addr-${crypto.randomUUID().slice(0, 6)}`;
        const newAddr = {
          id: addrId,
          label: address.label || 'Saved Address',
          fullName: address.fullName || user.name,
          phone: address.phone || user.phone,
          line1: address.line1,
          city: address.city,
          state: address.state || '',
          postalCode: address.postalCode || '',
          country: address.country,
        };
        const idx = user.addresses.findIndex((a) => a.id === addrId);
        if (idx >= 0) user.addresses[idx] = newAddr;
        else user.addresses.unshift(newAddr);
      }
      return user;
    });
  },

  async getCustomerCart(customerId) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('customer_carts')
        .select('items')
        .eq('customer_id', customerId)
        .maybeSingle();
      return Array.isArray(data?.items) ? data.items : [];
    }
    return [];
  },

  async saveCustomerCart(customerId, items) {
    const cleanItems = Array.isArray(items) ? items : [];
    if (supabaseAdmin) {
      const { error } = await supabaseAdmin.from('customer_carts').upsert({
        customer_id: customerId,
        items: cleanItems,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      return cleanItems;
    }
    return cleanItems;
  },

  async resetCustomerPassword({ userId, fullPhone, localDigits, newPassword }) {
    const cleanId = String(userId || '').trim();
    if (!cleanId || !newPassword || newPassword.length < 6) {
      return { error: 'User ID and a new password (min 6 characters) are required.' };
    }
    const newHash = hashPassword(newPassword);

    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('customers')
        .select('*')
        .ilike('user_id', cleanId)
        .maybeSingle();
      if (!data) {
        return { error: 'No account found with that User ID.' };
      }
      const storedDigits = String(data.phone || '').replace(/\D/g, '');
      const enteredDigits = String(localDigits || '').replace(/\D/g, '');
      const matchesPhone =
        data.phone === fullPhone ||
        (enteredDigits.length >= 6 && storedDigits.endsWith(enteredDigits));
      if (!matchesPhone) {
        return { error: 'Contact number does not match the registered User ID.' };
      }

      const { error } = await supabaseAdmin
        .from('customers')
        .update({ password_hash: newHash })
        .eq('id', data.id);
      if (error) return { error: error.message };
      return { success: true };
    }

    return updateDB((db) => {
      const found = db.users.find(
        (u) => (u.userId || '').toLowerCase() === cleanId.toLowerCase()
      );
      if (!found) return { error: 'No account found with that User ID.' };
      const storedDigits = String(found.phone || '').replace(/\D/g, '');
      const enteredDigits = String(localDigits || '').replace(/\D/g, '');
      if (found.phone !== fullPhone && !storedDigits.endsWith(enteredDigits)) {
        return { error: 'Contact number does not match the registered User ID.' };
      }
      found.passwordHash = newHash;
      return { success: true };
    });
  },

  // Orders & Returns
  async previewOrderSummary({ items, shippingAddress, couponCode }) {
    const isIndia = shippingAddress.country.trim().toLowerCase() === 'india';
    const allProducts = await this.getProducts();
    let subtotalInr = 0;
    const lineItems = [];

    for (const item of items) {
      const prod = allProducts.find((p) => p.id === item.productId);
      if (!prod) return { error: `Product no longer available: ${item.productId}` };
      const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      if (prod.stock < qty) {
        return { error: `Insufficient stock for ${prod.name} (${prod.stock} remaining).` };
      }
      const lineTotal = Number(prod.priceInr) * qty;
      subtotalInr += lineTotal;
      lineItems.push({
        productId: prod.id,
        name: prod.name,
        image: prod.images?.[0] || '/images/miracle-oil.jpg',
        quantity: qty,
        unitPriceInr: Number(prod.priceInr),
        totalInr: lineTotal,
      });
    }

    let discountInr = 0;
    let appliedCode = null;
    if (couponCode) {
      const check = await this.evaluateCoupon(couponCode, subtotalInr);
      if (!check.valid) return { error: check.error };
      discountInr = check.discountInr;
      appliedCode = check.coupon.code;
    }

    const netSubtotal = Math.max(0, subtotalInr - discountInr);
    const shippingInr = isIndia ? (netSubtotal >= 999 ? 0 : 79) : netSubtotal >= 8000 ? 0 : 1200;
    const totalInr = netSubtotal + shippingInr;
    return {
      isIndia,
      lineItems,
      subtotalInr,
      discountInr,
      appliedCode,
      shippingInr,
      totalInr,
    };
  },

  async createOrder({ user, items, shippingAddress, couponCode, gateway, paymentDetails, transactionIdOverride }) {
    const isIndia = shippingAddress.country.trim().toLowerCase() === 'india';

    if (supabaseAdmin) {
      let subtotalInr = 0;
      const orderItems = [];

      for (const item of items) {
        const { data: prod } = await supabaseAdmin
          .from('products')
          .select('*')
          .eq('id', item.productId)
          .maybeSingle();
        if (!prod) return { error: `Product no longer available: ${item.productId}` };
        const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
        const { data: remaining, error: stockErr } = await supabaseAdmin.rpc(
          'reserve_product_stock',
          { p_product_id: prod.id, p_qty: qty }
        );
        if (stockErr || remaining === null || remaining === undefined) {
          return { error: `Insufficient stock for ${prod.name} (${prod.stock} remaining).` };
        }

        const lineTotal = Number(prod.price_inr) * qty;
        subtotalInr += lineTotal;
        orderItems.push({
          product_id: prod.id,
          name: prod.name,
          subtitle: prod.subtitle,
          image: (prod.images && prod.images[0]) || '/images/miracle-oil.jpg',
          quantity: qty,
          unit_price_inr: Number(prod.price_inr),
          total_inr: lineTotal,
        });
      }

      let discountInr = 0;
      let appliedCode = null;
      if (couponCode) {
        const check = await this.evaluateCoupon(couponCode, subtotalInr);
        if (!check.valid) return { error: check.error };
        discountInr = check.discountInr;
        appliedCode = check.coupon.code;
      }

      const netSubtotal = Math.max(0, subtotalInr - discountInr);
      const shippingInr = isIndia ? (netSubtotal >= 999 ? 0 : 79) : netSubtotal >= 8000 ? 0 : 1200;
      const totalInr = netSubtotal + shippingInr;
      const formattedTotal = `₹${totalInr.toLocaleString('en-IN')}.00`;

      const customer = await this.getCustomerById(user.id);
      const orderId = `EA-ORD-${crypto.randomInt(10500, 99999)}`;
      const txPrefix =
        gateway.id === 'upi'
          ? 'UPI'
          : gateway.id === 'stripe'
          ? 'pi_stripe'
          : gateway.id === 'paypal'
          ? 'PAYID'
          : gateway.id === 'razorpay'
          ? 'pay_rzp'
          : 'COD';
      const transactionId =
        transactionIdOverride ||
        `${txPrefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const orderRow = {
        id: orderId,
        customer_id: customer ? customer.id : null,
        customer_phone: customer?.phone || user.phone,
        customer_name: shippingAddress.fullName,
        customer_email: customer?.email || shippingAddress.email || '',
        shipping_address: {
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone || user.phone,
          line1: shippingAddress.line1,
          city: shippingAddress.city,
          state: shippingAddress.state || '',
          postalCode: shippingAddress.postalCode || '',
          country: shippingAddress.country,
        },
        region: isIndia ? 'IN' : 'INTL',
        currency: 'INR',
        exchange_rate: 1,
        subtotal_inr: subtotalInr,
        discount_inr: discountInr,
        coupon_code: appliedCode,
        shipping_inr: shippingInr,
        total_inr: totalInr,
        total_display: formattedTotal,
        payment_gateway: gateway.name,
        payment_method_id: gateway.id,
        payment_details_meta: paymentDetails.hint || '',
        payment_status: gateway.id === 'cod' ? 'Pending (COD)' : 'Paid',
        transaction_id: transactionId,
        order_status: 'Placed',
        tracking_number: '',
        courier: isIndia ? 'BlueDart / Delhivery Priority' : 'DHL Express Worldwide',
        status_history: [
          {
            status: 'Placed',
            note:
              gateway.id === 'cod'
                ? 'Order placed with Cash on Delivery'
                : `Payment verified via ${gateway.name} (${transactionId})`,
            timestamp: new Date().toISOString(),
          },
        ],
      };

      const { data: insertedOrder, error: ordErr } = await supabaseAdmin
        .from('orders')
        .insert(orderRow)
        .select()
        .single();
      if (ordErr) return { error: ordErr.message };

      const itemsToInsert = orderItems.map((it) => ({ ...it, order_id: orderId }));
      await supabaseAdmin.from('order_items').insert(itemsToInsert);

      return { order: mapOrderRow(insertedOrder, itemsToInsert, null) };
    }

    // Fallback local DB
    let couponDiscount = 0;
    let appliedCouponCode = null;
    if (couponCode) {
      const prelimDb = readDB();
      let prelimSub = 0;
      for (const item of items) {
        const p = prelimDb.products.find((x) => x.id === item.productId);
        if (p) prelimSub += p.priceInr * (Number(item.quantity) || 1);
      }
      const check = await this.evaluateCoupon(couponCode, prelimSub);
      if (!check.valid) return { error: check.error };
      couponDiscount = check.discountInr;
      appliedCouponCode = check.coupon.code;
    }

    return updateDB((db) => {
      let subtotalInr = 0;
      const orderItems = [];
      for (const item of items) {
        const product = db.products.find((p) => p.id === item.productId);
        if (!product) return { error: `Product no longer available: ${item.productId}` };
        const qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
        if (product.stock < qty) {
          return { error: `Insufficient stock for ${product.name} (${product.stock} remaining).` };
        }
        product.stock -= qty;
        const lineTotal = product.priceInr * qty;
        subtotalInr += lineTotal;
        orderItems.push({
          productId: product.id,
          name: product.name,
          subtitle: product.subtitle,
          image: product.images[0] || '/images/miracle-oil.jpg',
          quantity: qty,
          unitPriceInr: product.priceInr,
          totalInr: lineTotal,
        });
      }

      const netSubtotal = Math.max(0, subtotalInr - couponDiscount);
      const shippingInr = isIndia ? (netSubtotal >= 999 ? 0 : 79) : netSubtotal >= 8000 ? 0 : 1200;
      const totalInr = netSubtotal + shippingInr;
      const formattedTotal = `₹${totalInr.toLocaleString('en-IN')}.00`;
      const foundUser = db.users.find((u) => u.id === user.id);
      const orderId = `EA-ORD-${crypto.randomInt(10500, 99999)}`;
      const txPrefix =
        gateway.id === 'upi'
          ? 'UPI'
          : gateway.id === 'stripe'
          ? 'pi_stripe'
          : gateway.id === 'paypal'
          ? 'PAYID'
          : gateway.id === 'razorpay'
          ? 'pay_rzp'
          : 'COD';
      const transactionId =
        transactionIdOverride ||
        `${txPrefix}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

      const order = {
        id: orderId,
        userId: user.id,
        customerPhone: (foundUser && foundUser.phone) || user.phone,
        customerName: shippingAddress.fullName,
        customerEmail: (foundUser && foundUser.email) || shippingAddress.email || '',
        shippingAddress: {
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone || user.phone,
          line1: shippingAddress.line1,
          city: shippingAddress.city,
          state: shippingAddress.state || '',
          postalCode: shippingAddress.postalCode || '',
          country: shippingAddress.country,
        },
        region: isIndia ? 'IN' : 'INTL',
        currency: 'INR',
        exchangeRate: 1,
        items: orderItems,
        subtotalInr,
        discountInr: couponDiscount,
        couponCode: appliedCouponCode,
        shippingInr,
        totalInr,
        totalDisplay: formattedTotal,
        paymentGateway: gateway.name,
        paymentMethodId: gateway.id,
        paymentDetailsMeta: paymentDetails.hint || '',
        paymentStatus: gateway.id === 'cod' ? 'Pending (COD)' : 'Paid',
        transactionId,
        orderStatus: 'Placed',
        trackingNumber: '',
        courier: isIndia ? 'BlueDart / Delhivery Priority' : 'DHL Express Worldwide',
        statusHistory: [
          {
            status: 'Placed',
            note:
              gateway.id === 'cod'
                ? 'Order placed with Cash on Delivery'
                : `Payment verified via ${gateway.name} (${transactionId})`,
            timestamp: new Date().toISOString(),
          },
        ],
        returnRequest: null,
        createdAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      return { order };
    });
  },

  async hydrateSupabaseOrders(orderRows) {
    if (!orderRows || orderRows.length === 0) return [];
    const ids = orderRows.map((o) => o.id);
    const [{ data: itemsRows }, { data: returnRows }] = await Promise.all([
      supabaseAdmin.from('order_items').select('*').in('order_id', ids),
      supabaseAdmin.from('return_requests').select('*').in('order_id', ids),
    ]);
    return orderRows.map((o) =>
      mapOrderRow(
        o,
        (itemsRows || []).filter((it) => it.order_id === o.id),
        (returnRows || []).find((r) => r.order_id === o.id) || null
      )
    );
  },

  async getOrdersForUser(user) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('orders')
        .select('*')
        .or(`customer_id.eq.${user.id},customer_phone.eq.${user.phone}`)
        .order('created_at', { ascending: false });
      return this.hydrateSupabaseOrders(data || []);
    }
    return readDB().orders.filter(
      (o) => o.userId === user.id || o.customerPhone === user.phone
    );
  },

  async getOrderForUser(orderId, user) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .maybeSingle();
      if (!data) return null;
      if (data.customer_id !== user.id && data.customer_phone !== user.phone) return null;
      const hydrated = await this.hydrateSupabaseOrders([data]);
      return hydrated[0] || null;
    }
    return (
      readDB().orders.find(
        (o) => o.id === orderId && (o.userId === user.id || o.customerPhone === user.phone)
      ) || null
    );
  },

  async requestReturn(orderId, user, { reason, resolutionType, notes }) {
    if (supabaseAdmin) {
      const order = await this.getOrderForUser(orderId, user);
      if (!order) return { error: 'Order not found.', status: 404 };
      if (order.orderStatus === 'Cancelled') {
        return { error: 'Cancelled orders are not eligible for return.', status: 400 };
      }
      if (order.returnRequest) {
        return { error: 'A return request has already been submitted for this order.', status: 400 };
      }

      const retRow = {
        id: `RET-${crypto.randomInt(1000, 9999)}`,
        order_id: orderId,
        reason: reason.trim(),
        resolution_type: resolutionType,
        notes: notes.trim(),
        status: 'Requested',
        admin_note: '',
      };
      const { error } = await supabaseAdmin.from('return_requests').insert(retRow);
      if (error) return { error: error.message, status: 400 };
      const updated = await this.getOrderForUser(orderId, user);
      return { order: updated };
    }

    return updateDB((db) => {
      const order = db.orders.find(
        (o) => o.id === orderId && (o.userId === user.id || o.customerPhone === user.phone)
      );
      if (!order) return { error: 'Order not found.', status: 404 };
      if (order.orderStatus === 'Cancelled') {
        return { error: 'Cancelled orders are not eligible for return.', status: 400 };
      }
      if (order.returnRequest) {
        return { error: 'A return request has already been submitted for this order.', status: 400 };
      }
      order.returnRequest = {
        id: `RET-${crypto.randomInt(1000, 9999)}`,
        reason: reason.trim(),
        resolutionType,
        notes: notes.trim(),
        status: 'Requested',
        adminNote: '',
        requestedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return { order };
    });
  },

  // Contact
  async createContact({ name, email, phone, subject, message }) {
    const entry = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      email: email.trim(),
      phone: (phone || '').trim(),
      subject: (subject || 'General Concierge Inquiry').trim(),
      message: message.trim(),
      status: 'Open',
    };
    if (supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from('contact_inquiries')
        .insert(entry)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return { ...data, createdAt: data.created_at };
    }
    return updateDB((db) => {
      const item = { ...entry, createdAt: new Date().toISOString() };
      db.contacts.unshift(item);
      return item;
    });
  },

  // Admin
  async verifyAdmin(identifier, password) {
    const clean = String(identifier || '').trim();
    if (!clean || !password) return null;

    if (supabaseAdmin) {
      const { data: byEmail } = await supabaseAdmin
        .from('admin_users')
        .select('*')
        .ilike('email', clean)
        .maybeSingle();
      const data =
        byEmail ||
        (
          await supabaseAdmin
            .from('admin_users')
            .select('*')
            .ilike('user_id', clean)
            .maybeSingle()
        ).data;

      if (!data || !verifyPassword(password, data.password_hash)) return null;
      return { email: data.email, userId: data.user_id || 'elixiradmin', name: data.name };
    }

    const db = readDB();
    const matchesEmail = clean.toLowerCase() === db.admin.email.toLowerCase();
    const matchesUserId =
      db.admin.userId && clean.toLowerCase() === db.admin.userId.toLowerCase();
    if ((!matchesEmail && !matchesUserId) || !verifyPassword(password, db.admin.passwordHash)) {
      return null;
    }
    return { email: db.admin.email, userId: db.admin.userId || 'elixiradmin', name: db.admin.name };
  },

  async changeAdminCredentials(currentEmail, { currentPassword, newPassword, newUserId, newName }) {
    if (!currentPassword) {
      return { error: 'Current password is required.' };
    }
    if (newPassword && newPassword.length < 8) {
      return { error: 'New password must be at least 8 characters long.' };
    }
    if (newUserId && !/^[a-zA-Z0-9_-]{3,32}$/.test(newUserId.trim())) {
      return { error: 'User ID must be 3-32 characters (letters, numbers, _ or -).' };
    }

    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('admin_users')
        .select('*')
        .eq('email', currentEmail)
        .maybeSingle();
      if (!data || !verifyPassword(currentPassword, data.password_hash)) {
        return { error: 'Current password is incorrect.' };
      }
      const patch = {};
      if (newPassword) patch.password_hash = hashPassword(newPassword);
      if (newUserId && newUserId.trim()) patch.user_id = newUserId.trim();
      if (newName && newName.trim()) patch.name = newName.trim();

      if (Object.keys(patch).length === 0) {
        return { error: 'No changes provided.' };
      }

      const { data: updated, error } = await supabaseAdmin
        .from('admin_users')
        .update(patch)
        .eq('email', currentEmail)
        .select()
        .single();
      if (error) return { error: error.message };
      return {
        admin: {
          email: updated.email,
          userId: updated.user_id || 'elixiradmin',
          name: updated.name,
        },
      };
    }

    return updateDB((db) => {
      if (!verifyPassword(currentPassword, db.admin.passwordHash)) {
        return { error: 'Current password is incorrect.' };
      }
      if (newPassword) db.admin.passwordHash = hashPassword(newPassword);
      if (newUserId && newUserId.trim()) db.admin.userId = newUserId.trim();
      if (newName && newName.trim()) db.admin.name = newName.trim();
      return {
        admin: {
          email: db.admin.email,
          userId: db.admin.userId || 'elixiradmin',
          name: db.admin.name,
        },
      };
    });
  },

  async getAdminDashboard() {
    if (supabaseAdmin) {
      const [{ data: ordRows }, { data: prodRows }, { data: catRows }, { data: custRows }, { data: contRows }] =
        await Promise.all([
          supabaseAdmin.from('orders').select('*').order('created_at', { ascending: false }),
          supabaseAdmin.from('products').select('*'),
          supabaseAdmin.from('categories').select('id'),
          supabaseAdmin.from('customers').select('id'),
          supabaseAdmin.from('contact_inquiries').select('id, status'),
        ]);
      const orders = await this.hydrateSupabaseOrders(ordRows || []);
      const products = (prodRows || []).map((r) => mapProductRow(r));
      const totalRevenueInr = orders
        .filter((o) => o.orderStatus !== 'Cancelled' && o.paymentStatus !== 'Refunded')
        .reduce((sum, o) => sum + (o.totalInr || 0), 0);
      const pendingReturns = orders.filter(
        (o) =>
          o.returnRequest && ['Requested', 'Approved', 'Pickup Scheduled'].includes(o.returnRequest.status)
      );
      return {
        stats: {
          totalRevenueInr,
          totalOrders: orders.length,
          domesticOrders: orders.filter((o) => o.region === 'IN').length,
          internationalOrders: orders.filter((o) => o.region === 'INTL').length,
          pendingReturnsCount: pendingReturns.length,
          totalProducts: products.length,
          totalCategories: (catRows || []).length,
          totalUsers: (custRows || []).length,
          openInquiries: (contRows || []).filter((c) => c.status === 'Open').length,
        },
        lowStockProducts: products.filter((p) => p.stock <= 10),
        recentOrders: orders.slice(0, 6),
        pendingReturns,
      };
    }

    const db = readDB();
    const totalRevenueInr = db.orders
      .filter((o) => o.orderStatus !== 'Cancelled' && o.paymentStatus !== 'Refunded')
      .reduce((sum, o) => sum + (o.totalInr || 0), 0);
    const pendingReturns = db.orders.filter(
      (o) => o.returnRequest && ['Requested', 'Approved', 'Pickup Scheduled'].includes(o.returnRequest.status)
    );
    return {
      stats: {
        totalRevenueInr,
        totalOrders: db.orders.length,
        domesticOrders: db.orders.filter((o) => o.region === 'IN').length,
        internationalOrders: db.orders.filter((o) => o.region === 'INTL').length,
        pendingReturnsCount: pendingReturns.length,
        totalProducts: db.products.length,
        totalCategories: db.categories.length,
        totalUsers: db.users.length,
        openInquiries: db.contacts.filter((c) => c.status === 'Open').length,
      },
      lowStockProducts: db.products.filter((p) => p.stock <= 10),
      recentOrders: db.orders.slice(0, 6),
      pendingReturns,
    };
  },

  async adminGetProductsAndCategories() {
    const meta = await this.getMeta();
    const products = await this.getProducts();
    return { products, categories: meta.categories };
  },

  async adminCreateProduct(payload) {
    const id = `prod-${payload.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${crypto.randomBytes(2).toString('hex')}`;
    const images =
      Array.isArray(payload.images) && payload.images.length > 0
        ? payload.images.filter(Boolean)
        : ['/images/miracle-oil.jpg'];
    const ingredients = Array.isArray(payload.ingredients)
      ? payload.ingredients.filter(Boolean)
      : String(payload.ingredients || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    if (supabaseAdmin) {
      const { data: cat } = await supabaseAdmin
        .from('categories')
        .select('name')
        .eq('id', payload.categoryId)
        .maybeSingle();
      const row = {
        id,
        name: payload.name.trim(),
        subtitle: (payload.subtitle || `ELIXIR ARCA™ | ${payload.name.trim()}`).trim(),
        category_id: payload.categoryId,
        category_name: cat ? cat.name : payload.categoryName || 'Botanical Rituals',
        sku: (payload.sku || `EA-${crypto.randomInt(100, 999)}`).trim(),
        price_inr: Number(payload.priceInr),
        mrp_inr: Number(payload.mrpInr) || Math.round(Number(payload.priceInr) * 1.25),
        weight: payload.weight || '100g / 3.5 oz',
        stock: Number(payload.stock ?? 25),
        featured: Boolean(payload.featured),
        bestseller: Boolean(payload.bestseller),
        badge: payload.badge || 'New Ritual',
        images,
        short_description: payload.shortDescription || payload.description?.slice(0, 110) || '',
        description: payload.description || '',
        ingredients,
        how_to_use: payload.howToUse || 'Apply gently as part of your daily botanical ritual.',
        skin_type: payload.skinType || 'All Skin Types',
        rating: 5.0,
        review_count: 0,
      };
      const { data, error } = await supabaseAdmin.from('products').insert(row).select().single();
      if (error) throw new Error(error.message);
      return mapProductRow(data);
    }

    return updateDB((db) => {
      const category = db.categories.find((c) => c.id === payload.categoryId);
      const newProduct = {
        id,
        name: payload.name.trim(),
        subtitle: (payload.subtitle || `ELIXIR ARCA™ | ${payload.name.trim()}`).trim(),
        categoryId: payload.categoryId,
        categoryName: category ? category.name : payload.categoryName || 'Botanical Rituals',
        sku: (payload.sku || `EA-${crypto.randomInt(100, 999)}`).trim(),
        priceInr: Number(payload.priceInr),
        mrpInr: Number(payload.mrpInr) || Math.round(Number(payload.priceInr) * 1.25),
        weight: payload.weight || '100g / 3.5 oz',
        stock: Number(payload.stock ?? 25),
        featured: Boolean(payload.featured),
        bestseller: Boolean(payload.bestseller),
        badge: payload.badge || 'New Ritual',
        images,
        shortDescription: payload.shortDescription || payload.description?.slice(0, 110) || '',
        description: payload.description || '',
        ingredients,
        howToUse: payload.howToUse || 'Apply gently as part of your daily botanical ritual.',
        skinType: payload.skinType || 'All Skin Types',
        rating: 5.0,
        reviewCount: 0,
        reviews: [],
        createdAt: new Date().toISOString(),
      };
      db.products.unshift(newProduct);
      return newProduct;
    });
  },

  async adminUpdateProduct(id, payload) {
    if (supabaseAdmin) {
      const { data: existing } = await supabaseAdmin
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (!existing) return null;

      const catId = payload.categoryId || existing.category_id;
      const { data: cat } = await supabaseAdmin
        .from('categories')
        .select('name')
        .eq('id', catId)
        .maybeSingle();

      const patch = {
        name: payload.name !== undefined ? payload.name.trim() : existing.name,
        subtitle: payload.subtitle !== undefined ? payload.subtitle : existing.subtitle,
        category_id: catId,
        category_name: cat ? cat.name : existing.category_name,
        sku: payload.sku !== undefined ? payload.sku : existing.sku,
        price_inr: payload.priceInr !== undefined ? Number(payload.priceInr) : existing.price_inr,
        mrp_inr: payload.mrpInr !== undefined ? Number(payload.mrpInr) : existing.mrp_inr,
        weight: payload.weight !== undefined ? payload.weight : existing.weight,
        stock: payload.stock !== undefined ? Number(payload.stock) : existing.stock,
        featured: payload.featured !== undefined ? Boolean(payload.featured) : existing.featured,
        bestseller: payload.bestseller !== undefined ? Boolean(payload.bestseller) : existing.bestseller,
        badge: payload.badge !== undefined ? payload.badge : existing.badge,
        images:
          Array.isArray(payload.images) && payload.images.length > 0
            ? payload.images.filter(Boolean)
            : existing.images,
        short_description:
          payload.shortDescription !== undefined ? payload.shortDescription : existing.short_description,
        description: payload.description !== undefined ? payload.description : existing.description,
        ingredients: Array.isArray(payload.ingredients)
          ? payload.ingredients.filter(Boolean)
          : typeof payload.ingredients === 'string'
          ? payload.ingredients.split(',').map((s) => s.trim()).filter(Boolean)
          : existing.ingredients,
        how_to_use: payload.howToUse !== undefined ? payload.howToUse : existing.how_to_use,
        skin_type: payload.skinType !== undefined ? payload.skinType : existing.skin_type,
      };
      const { data, error } = await supabaseAdmin
        .from('products')
        .update(patch)
        .eq('id', id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapProductRow(data);
    }

    return updateDB((db) => {
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const existing = db.products[idx];
      const category = db.categories.find((c) => c.id === (payload.categoryId || existing.categoryId));
      db.products[idx] = {
        ...existing,
        ...payload,
        categoryName: category ? category.name : existing.categoryName,
        priceInr: payload.priceInr !== undefined ? Number(payload.priceInr) : existing.priceInr,
        mrpInr: payload.mrpInr !== undefined ? Number(payload.mrpInr) : existing.mrpInr,
        stock: payload.stock !== undefined ? Number(payload.stock) : existing.stock,
        images:
          Array.isArray(payload.images) && payload.images.length > 0
            ? payload.images.filter(Boolean)
            : existing.images,
        ingredients: Array.isArray(payload.ingredients)
          ? payload.ingredients.filter(Boolean)
          : typeof payload.ingredients === 'string'
          ? payload.ingredients.split(',').map((s) => s.trim()).filter(Boolean)
          : existing.ingredients,
      };
      return db.products[idx];
    });
  },

  async adminDeleteProduct(id) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin.from('products').delete().eq('id', id).select('id').maybeSingle();
      return Boolean(data);
    }
    return updateDB((db) => {
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) return false;
      db.products.splice(idx, 1);
      return true;
    });
  },

  async adminCreateCategory({ name, description, image }) {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (supabaseAdmin) {
      const { data: existing } = await supabaseAdmin.from('categories').select('id');
      const id = (existing || []).some((c) => c.id === slug)
        ? `${slug}-${crypto.randomBytes(2).toString('hex')}`
        : slug;
      const { data, error } = await supabaseAdmin
        .from('categories')
        .insert({
          id,
          name: name.trim(),
          slug: id,
          description: (description || '').trim(),
          image: image || '/images/miracle-oil.jpg',
          display_order: (existing || []).length + 1,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapCategoryRow(data);
    }

    return updateDB((db) => {
      const id = db.categories.some((c) => c.id === slug)
        ? `${slug}-${crypto.randomBytes(2).toString('hex')}`
        : slug;
      const newCat = {
        id,
        name: name.trim(),
        slug: id,
        description: (description || '').trim(),
        image: image || '/images/miracle-oil.jpg',
        displayOrder: db.categories.length + 1,
      };
      db.categories.push(newCat);
      return newCat;
    });
  },

  async adminUpdateCategory(id, { name, description, image }) {
    if (supabaseAdmin) {
      const patch = {};
      if (name && name.trim()) patch.name = name.trim();
      if (description !== undefined) patch.description = description;
      if (image) patch.image = image;
      const { data } = await supabaseAdmin
        .from('categories')
        .update(patch)
        .eq('id', id)
        .select()
        .maybeSingle();
      if (!data) return null;
      if (name && name.trim()) {
        await supabaseAdmin.from('products').update({ category_name: name.trim() }).eq('category_id', id);
      }
      return mapCategoryRow(data);
    }
    return updateDB((db) => {
      const cat = db.categories.find((c) => c.id === id);
      if (!cat) return null;
      if (name && name.trim()) {
        cat.name = name.trim();
        db.products.forEach((p) => {
          if (p.categoryId === cat.id) p.categoryName = cat.name;
        });
      }
      if (description !== undefined) cat.description = description;
      if (image) cat.image = image;
      return cat;
    });
  },

  async adminDeleteCategory(id) {
    if (supabaseAdmin) {
      const { data, error } = await supabaseAdmin
        .from('categories')
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (error) throw new Error('Cannot delete category while products still belong to it.');
      return Boolean(data);
    }
    return updateDB((db) => {
      const idx = db.categories.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      db.categories.splice(idx, 1);
      return true;
    });
  },

  async adminGetOrders({ status, returnOnly }) {
    let orders;
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      orders = await this.hydrateSupabaseOrders(data || []);
    } else {
      orders = [...readDB().orders];
    }
    if (status && status !== 'all') orders = orders.filter((o) => o.orderStatus === status);
    if (returnOnly === 'true') orders = orders.filter((o) => Boolean(o.returnRequest));
    return orders;
  },

  async adminUpdateOrderStatus(id, { orderStatus, trackingNumber, courier, note }) {
    if (supabaseAdmin) {
      const { data: existing } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (!existing) return null;
      const history = [...(existing.status_history || [])];
      history.push({
        status: orderStatus,
        note: (note && note.trim()) || `Status updated to ${orderStatus}`,
        timestamp: new Date().toISOString(),
      });
      const patch = {
        order_status: orderStatus,
        status_history: history,
      };
      if (trackingNumber !== undefined) patch.tracking_number = trackingNumber.trim();
      if (courier !== undefined && courier.trim()) patch.courier = courier.trim();
      const { data: updated } = await supabaseAdmin
        .from('orders')
        .update(patch)
        .eq('id', id)
        .select()
        .single();
      const [hydrated] = await this.hydrateSupabaseOrders([updated]);
      return hydrated;
    }

    return updateDB((db) => {
      const found = db.orders.find((o) => o.id === id);
      if (!found) return null;
      found.orderStatus = orderStatus;
      if (trackingNumber !== undefined) found.trackingNumber = trackingNumber.trim();
      if (courier !== undefined && courier.trim()) found.courier = courier.trim();
      found.statusHistory = found.statusHistory || [];
      found.statusHistory.push({
        status: orderStatus,
        note: (note && note.trim()) || `Status updated to ${orderStatus}`,
        timestamp: new Date().toISOString(),
      });
      return found;
    });
  },

  async adminUpdateReturnStatus(orderId, { status, adminNote }) {
    if (supabaseAdmin) {
      const { data: ret } = await supabaseAdmin
        .from('return_requests')
        .select('*')
        .eq('order_id', orderId)
        .maybeSingle();
      if (!ret) return null;
      await supabaseAdmin
        .from('return_requests')
        .update({
          status,
          admin_note: adminNote !== undefined ? adminNote.trim() : ret.admin_note,
          updated_at: new Date().toISOString(),
        })
        .eq('order_id', orderId);
      if (status === 'Refunded') {
        await supabaseAdmin
          .from('orders')
          .update({ payment_status: 'Refunded' })
          .eq('id', orderId);
      }
      const { data: ord } = await supabaseAdmin.from('orders').select('*').eq('id', orderId).single();
      const [hydrated] = await this.hydrateSupabaseOrders([ord]);
      return hydrated;
    }

    return updateDB((db) => {
      const found = db.orders.find((o) => o.id === orderId);
      if (!found || !found.returnRequest) return null;
      found.returnRequest.status = status;
      if (adminNote !== undefined) found.returnRequest.adminNote = adminNote.trim();
      found.returnRequest.updatedAt = new Date().toISOString();
      if (status === 'Refunded') found.paymentStatus = 'Refunded';
      return found;
    });
  },

  async adminGetCoupons() {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      return (data || []).map(mapCouponRow);
    }
    return readDB().coupons;
  },

  async adminCreateCoupon(payload) {
    const upper = payload.code.trim().toUpperCase();
    const coupon = {
      id: `coup-${crypto.randomBytes(3).toString('hex')}`,
      code: upper,
      description: (
        payload.description ||
        `${payload.value}${payload.discountType === 'percent' ? '%' : ' INR'} off`
      ).trim(),
      discountType: payload.discountType || 'percent',
      value: Number(payload.value),
      minOrderInr: Number(payload.minOrderInr) || 0,
      maxDiscountInr: Number(payload.maxDiscountInr) || 1500,
      active: true,
      expiresAt: payload.expiresAt || '2027-12-31',
    };

    if (supabaseAdmin) {
      const { data: exists } = await supabaseAdmin
        .from('coupons')
        .select('id')
        .ilike('code', upper)
        .maybeSingle();
      if (exists) return { error: 'Coupon code already exists.' };
      const { data, error } = await supabaseAdmin
        .from('coupons')
        .insert({
          id: coupon.id,
          code: coupon.code,
          description: coupon.description,
          discount_type: coupon.discountType,
          value: coupon.value,
          min_order_inr: coupon.minOrderInr,
          max_discount_inr: coupon.maxDiscountInr,
          active: true,
          expires_at: coupon.expiresAt,
        })
        .select()
        .single();
      if (error) return { error: error.message };
      return { coupon: mapCouponRow(data) };
    }

    return updateDB((db) => {
      if (db.coupons.some((c) => c.code.toUpperCase() === upper)) {
        return { error: 'Coupon code already exists.' };
      }
      db.coupons.unshift(coupon);
      return { coupon };
    });
  },

  async adminUpdateCoupon(id, body) {
    if (supabaseAdmin) {
      const patch = {};
      if (body.active !== undefined) patch.active = Boolean(body.active);
      if (body.value !== undefined) patch.value = Number(body.value);
      if (body.description !== undefined) patch.description = body.description;
      const { data } = await supabaseAdmin
        .from('coupons')
        .update(patch)
        .eq('id', id)
        .select()
        .maybeSingle();
      return data ? mapCouponRow(data) : null;
    }
    return updateDB((db) => {
      const found = db.coupons.find((c) => c.id === id);
      if (!found) return null;
      if (body.active !== undefined) found.active = Boolean(body.active);
      if (body.value !== undefined) found.value = Number(body.value);
      if (body.description !== undefined) found.description = body.description;
      return found;
    });
  },

  async adminDeleteCoupon(id) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin.from('coupons').delete().eq('id', id).select('id').maybeSingle();
      return Boolean(data);
    }
    return updateDB((db) => {
      const idx = db.coupons.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      db.coupons.splice(idx, 1);
      return true;
    });
  },

  async adminGetContacts() {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('contact_inquiries')
        .select('*')
        .order('created_at', { ascending: false });
      return (data || []).map((c) => ({ ...c, createdAt: c.created_at }));
    }
    return readDB().contacts;
  },

  async adminUpdateContact(id, status) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('contact_inquiries')
        .update({ status })
        .eq('id', id)
        .select()
        .maybeSingle();
      return data ? { ...data, createdAt: data.created_at } : null;
    }
    return updateDB((db) => {
      const found = db.contacts.find((c) => c.id === id);
      if (!found) return null;
      if (status) found.status = status;
      return found;
    });
  },

  async adminDeleteContact(id) {
    if (supabaseAdmin) {
      const { data } = await supabaseAdmin
        .from('contact_inquiries')
        .delete()
        .eq('id', id)
        .select('id')
        .maybeSingle();
      return Boolean(data);
    }
    return updateDB((db) => {
      const idx = db.contacts.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      db.contacts.splice(idx, 1);
      return true;
    });
  },
};
