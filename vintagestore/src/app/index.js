import { StyleSheet, View } from 'react-native';

import HomeScreen from '../components/home-screen';
import { useStore } from '../context/store-context';

export default function HomeRoute() {
  const { products, defaultCategory, addToCart } = useStore();

  return (
    <View style={styles.container}>
      <HomeScreen
        onAddToCart={addToCart}
        initialCategory={defaultCategory}
        products={products}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4EBDD' },
});
