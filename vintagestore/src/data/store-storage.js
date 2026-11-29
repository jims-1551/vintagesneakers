import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';

const STORAGE_KEY = 'vintagestore.store-data.v1';
const LEGACY_DATABASE_NAME = 'vintagestore.db';

let storeData = null;
let initializationPromise = null;
let writeQueue = Promise.resolve();

function serializeWrite(operation) {
  const pendingWrite = writeQueue.then(operation);
  writeQueue = pendingWrite.catch(() => {});
  return pendingWrite;
}

function productId(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getUnitPrice(product) {
  const unitPrice = Number(String(product.price).replace(/[^\d.]/g, ''));

  if (!Number.isFinite(unitPrice)) {
    throw new Error(`Invalid price for ${product.name}`);
  }

  return unitPrice;
}

function parseStoredData(serialized) {
  let parsed;

  try {
    parsed = JSON.parse(serialized);
  } catch (error) {
    throw new Error(
      `Could not read saved store data: ${
        error instanceof Error ? error.message : 'Invalid JSON.'
      }`
    );
  }

  if (
    !parsed ||
    !Array.isArray(parsed.cartItems) ||
    !Array.isArray(parsed.orders)
  ) {
    throw new Error('Saved store data has an invalid format.');
  }

  return { cartItems: parsed.cartItems, orders: parsed.orders };
}

async function readLegacyData(seedProducts) {
  const database = await SQLite.openDatabaseAsync(LEGACY_DATABASE_NAME);

  try {
    const tableRows = await database.getAllAsync(
      "SELECT name FROM sqlite_master WHERE type = 'table'"
    );
    const tables = new Set(tableRows.map((row) => row.name));
    const cartItems = [];
    const orders = [];

    if (tables.has('cart_items') && !tables.has('products')) {
      throw new Error('The previous database is missing its products table.');
    }

    if (tables.has('cart_items')) {
      const rows = await database.getAllAsync(
        `SELECT
          cart_items.id,
          cart_items.product_id,
          cart_items.unit_price,
          cart_items.color,
          cart_items.size,
          cart_items.quantity,
          products.name AS product_name,
          products.category
         FROM cart_items
         JOIN products ON products.id = cart_items.product_id
         ORDER BY cart_items.rowid`
      );
      const seedById = new Map(
        seedProducts.map((product) => [productId(product.name), product])
      );

      for (const row of rows) {
        const product = seedById.get(row.product_id);

        if (!product) {
          throw new Error(`Missing bundled product data for ${row.product_id}`);
        }

        cartItems.push({
          id: row.id,
          productId: row.product_id,
          productName: row.product_name,
          category: row.category,
          unitPrice: row.unit_price,
          color: row.color,
          size: row.size,
          quantity: row.quantity,
        });
      }
    }

    if (tables.has('orders')) {
      if (!tables.has('order_items')) {
        throw new Error('The previous database is missing its order items table.');
      }

      const orderRows = await database.getAllAsync(
        'SELECT id, order_number, created_at, payment_method, total FROM orders ORDER BY id'
      );

      for (const order of orderRows) {
        const itemRows = await database.getAllAsync(
          `SELECT id, product_id, product_name, color, size, quantity, unit_price, total
           FROM order_items
           WHERE order_id = ?
           ORDER BY id`,
          order.id
        );

        orders.push({
          orderNumber: order.order_number,
          date: new Date(order.created_at).toLocaleString(),
          paymentMethod: order.payment_method,
          items: itemRows.map((item) => ({
            id: `legacy-${order.id}-${item.id}`,
            productId: item.product_id,
            productName: item.product_name,
            color: item.color,
            size: item.size,
            quantity: item.quantity,
            unitPrice: item.unit_price,
            total: item.total,
          })),
          total: order.total,
        });
      }
    }

    return { cartItems, orders };
  } finally {
    await database.closeAsync();
  }
}

async function ensureStoreInitialized(seedProducts = []) {
  if (storeData) {
    return storeData;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      const savedData = await AsyncStorage.getItem(STORAGE_KEY);

      if (savedData !== null) {
        return parseStoredData(savedData);
      }

      const migratedData = await readLegacyData(seedProducts);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(migratedData));
      return migratedData;
    })()
      .then((data) => {
        storeData = data;
        return data;
      })
      .catch((error) => {
        initializationPromise = null;
        throw error;
      });
  }

  return initializationPromise;
}

async function updateStoreData(update) {
  await ensureStoreInitialized();

  return serializeWrite(async () => {
    const nextData = update(storeData);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    storeData = nextData;
  });
}

export async function initializeStoreStorage(seedProducts) {
  await ensureStoreInitialized(seedProducts);
}

export async function getProducts(seedProducts) {
  await ensureStoreInitialized(seedProducts);

  return seedProducts.map((product) => ({
    ...product,
    id: productId(product.name),
    unitPrice: getUnitPrice(product),
  }));
}

export async function getCartItems(seedProducts) {
  const { cartItems } = await ensureStoreInitialized(seedProducts);
  const seedById = new Map(
    seedProducts.map((product) => [productId(product.name), product])
  );

  return cartItems.map((item) => {
    const product = seedById.get(item.productId);

    if (!product) {
      throw new Error(`Missing bundled image for ${item.productName}`);
    }

    const matchedSize = product.sizes.find(
      (size) => String(size) === String(item.size)
    );

    return {
      ...item,
      image: product.image,
      availableColors: product.colors,
      availableSizes: product.sizes,
      size: matchedSize === undefined ? item.size : matchedSize,
    };
  });
}

export async function addCartItem(item) {
  await updateStoreData((current) => {
    const matchingItem = current.cartItems.find(
      (existingItem) =>
        existingItem.productId === item.productId &&
        existingItem.color === item.color &&
        String(existingItem.size) === String(item.size)
    );

    if (matchingItem) {
      return {
        ...current,
        cartItems: current.cartItems.map((existingItem) =>
          existingItem.id === matchingItem.id
            ? { ...existingItem, quantity: existingItem.quantity + 1 }
            : existingItem
        ),
      };
    }

    return {
      ...current,
      cartItems: [
        ...current.cartItems,
        {
          id: item.id,
          productId: item.productId,
          productName: item.productName,
          category: item.category,
          unitPrice: item.unitPrice,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        },
      ],
    };
  });
}

export async function updateCartQuantity(id, change) {
  await updateStoreData((current) => ({
    ...current,
    cartItems: current.cartItems.map((item) =>
      item.id === id
        ? { ...item, quantity: Math.max(1, item.quantity + change) }
        : item
    ),
  }));
}

export async function editCartVariant(id, color, size) {
  await updateStoreData((current) => {
    const currentItem = current.cartItems.find((item) => item.id === id);

    if (!currentItem) {
      return current;
    }

    const matchingItem = current.cartItems.find(
      (item) =>
        item.id !== id &&
        item.productId === currentItem.productId &&
        item.color === color &&
        String(item.size) === String(size)
    );

    if (matchingItem) {
      return {
        ...current,
        cartItems: current.cartItems
          .filter((item) => item.id !== id)
          .map((item) =>
            item.id === matchingItem.id
              ? { ...item, quantity: item.quantity + currentItem.quantity }
              : item
          ),
      };
    }

    return {
      ...current,
      cartItems: current.cartItems.map((item) =>
        item.id === id ? { ...item, color, size: String(size) } : item
      ),
    };
  });
}

export async function deleteCartItem(id) {
  await updateStoreData((current) => ({
    ...current,
    cartItems: current.cartItems.filter((item) => item.id !== id),
  }));
}

export async function clearCart() {
  await updateStoreData((current) => ({ ...current, cartItems: [] }));
}

export async function saveOrder(cartItems, paymentMethod) {
  const createdAt = new Date().toISOString();
  const orderNumber = `VS-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase()}`;
  const items = cartItems.map((item) => ({
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    color: item.color,
    size: item.size,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    total: item.unitPrice * item.quantity,
  }));
  const order = {
    orderNumber,
    date: new Date(createdAt).toLocaleString(),
    paymentMethod,
    items,
    total: items.reduce((sum, item) => sum + item.total, 0),
  };

  await updateStoreData((current) => ({
    ...current,
    orders: [...current.orders, order],
  }));

  return order;
}
