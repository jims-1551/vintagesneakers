import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import CartScreen from '../components/cart-screen';
import { useStore } from '../context/store-context';

export default function CartRoute() {
  const router = useRouter();
  const {
    cartItems,
    updateCartQuantity,
    editCartVariant,
    deleteCartItem,
    clearCart,
    placeOrder,
  } = useStore();
//return function sa cart screen
  return (
    <View style={styles.container}>
    <CartScreen
      cartItems={cartItems}
      onUpdateQuantity={updateCartQuantity}
      onEditVariant={editCartVariant}
      onContinueShopping={() => router.navigate('/')}
      onDeleteItem={deleteCartItem}
      onClearCart={clearCart}
      onSaveOrder={placeOrder}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4EBDD' },
});
