import { StyleSheet, View } from 'react-native';

import SettingsScreen from '../components/settings-screen';
import { useStore } from '../context/store-context';

export default function SettingsRoute() {
  const { productCategories, defaultCategory, setDefaultCategory } = useStore();

  return (
    <View style={styles.container}>
    <SettingsScreen
      categories={productCategories}
      selectedCategory={defaultCategory}
      onSelectCategory={setDefaultCategory}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4EBDD' },
});
