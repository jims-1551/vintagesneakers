import { getSupabaseClient } from '../lib/supabase';
import { createOrderReceipt } from './order-utils';
import { getProductId } from './product-utils';

export function isSupabaseEnabled() {
  const backend = process.env.EXPO_PUBLIC_STORE_BACKEND || 'local';

  if (backend !== 'local' && backend !== 'supabase') {
    throw new Error(
      'EXPO_PUBLIC_STORE_BACKEND must be either "local" or "supabase".'
    );
  }

  return backend === 'supabase';
}

export async function fetchSupabaseProducts(bundledProducts) {
  const { data, error } = await getSupabaseClient()
    .from('products')
    .select('id, name, category, unit_price, image_url, sizes, colors, details')
    .eq('is_active', true)
    .order('name');

  if (error) {
    throw new Error(`Could not fetch products from Supabase: ${error.message}`);
  }

  const bundledById = new Map(
    bundledProducts.map((product) => [getProductId(product.name), product])
  );

  return data.map((row) => {
    const unitPrice = Number(row.unit_price);
    const bundledProduct = bundledById.get(row.id);

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error(`Invalid price returned for product ${row.id}.`);
    }

    if (
      typeof row.name !== 'string' ||
      typeof row.category !== 'string' ||
      !Array.isArray(row.sizes) ||
      !Array.isArray(row.colors) ||
      !Array.isArray(row.details)
    ) {
      throw new Error(`Invalid product data returned for ${row.id}.`);
    }

    if (!row.image_url && !bundledProduct) {
      throw new Error(`Product ${row.id} needs an image_url in Supabase.`);
    }

    return {
      id: row.id,
      name: row.name,
      category: row.category,
      price: `₱${unitPrice}`,
      unitPrice,
      image: row.image_url ? { uri: row.image_url } : bundledProduct.image,
      sizes: row.sizes,
      colors: row.colors,
      details: row.details,
    };
  });
}

export async function submitSupabaseOrder(cartItems, paymentMethod) {
  const order = createOrderReceipt(cartItems, paymentMethod);
  const { error } = await getSupabaseClient().from('orders').insert({
    order_number: order.orderNumber,
    created_at: order.createdAt,
    payment_method: order.paymentMethod,
    total: order.total,
    items: order.items,
  });

  if (error) {
    throw new Error(`Could not submit order to Supabase: ${error.message}`);
  }

  return order;
}
