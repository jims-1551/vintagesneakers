import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { initialProducts } from '../components/home-screen';
import {
  addCartItem as addStoredCartItem,
  clearCart as clearStoredCart,
  deleteCartItem as deleteStoredCartItem,
  editCartVariant as editStoredCartVariant,
  getCartItems,
  getProducts,
  initializeStoreStorage,
  updateCartQuantity as updateStoredCartQuantity,
} from '../data/store-storage';

const productCategories = ['All', 'Sneakers', 'Clothing', 'Accessories'];
const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [defaultCategory, setDefaultCategory] = useState('All');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const loadStore = useCallback(async () => {
    setStatus('loading');
    setError('');

    try {
      await initializeStoreStorage(initialProducts);
      const [storedProducts, storedCartItems] = await Promise.all([
        getProducts(initialProducts),
        getCartItems(initialProducts),
      ]);
      setProducts(storedProducts);
      setCartItems(storedCartItems);
      setStatus('ready');
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Could not open local storage.'
      );
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadStore);
  }, [loadStore]);

  const runCartMutation = useCallback(async (operation) => {
    try {
      await operation();
      setCartItems(await getCartItems(initialProducts));
      setError('');
      return true;
    } catch (mutationError) {
      setError(
        mutationError instanceof Error ? mutationError.message : 'Could not save your cart.'
      );
      return false;
    }
  }, []);

  const addToCart = useCallback((product, size, color) => {
    const cartItem = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      unitPrice: product.unitPrice,
      image: product.image,
      availableColors: product.colors,
      availableSizes: product.sizes,
      color,
      size,
      quantity: 1,
    };

    return runCartMutation(() => addStoredCartItem(cartItem));
  }, [runCartMutation]);

  const updateCartQuantity = useCallback(
    (id, change) => runCartMutation(() => updateStoredCartQuantity(id, change)),
    [runCartMutation]
  );

  const editCartVariant = useCallback(
    (id, color, size) =>
      runCartMutation(() => editStoredCartVariant(id, color, size)),
    [runCartMutation]
  );

  const deleteCartItem = useCallback(
    (id) => runCartMutation(() => deleteStoredCartItem(id)),
    [runCartMutation]
  );

  const clearCart = useCallback(
    () => runCartMutation(clearStoredCart),
    [runCartMutation]
  );

  const value = useMemo(
    () => ({
      cartItems,
      products,
      defaultCategory,
      productCategories,
      status,
      error,
      retry: loadStore,
      setDefaultCategory,
      addToCart,
      updateCartQuantity,
      editCartVariant,
      deleteCartItem,
      clearCart,
    }),
    [
      cartItems,
      products,
      defaultCategory,
      status,
      error,
      loadStore,
      addToCart,
      updateCartQuantity,
      editCartVariant,
      deleteCartItem,
      clearCart,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);

  if (!store) {
    throw new Error('useStore must be used inside StoreProvider.');
  }

  return store;
}
