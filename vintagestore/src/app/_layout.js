import { DarkTheme, DefaultTheme, Tabs, ThemeProvider, useRouter } from 'expo-router';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';

import StoreBottomNavigation from '../components/store-bottom-navigation';
import StoreHeader from '../components/store-header';
import { StoreProvider, useStore } from '../context/store-context';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StoreProvider>
        <StoreNavigation />
      </StoreProvider>
    </ThemeProvider>
  );
}

function StoreNavigation() {
  const router = useRouter();
  const { cartItems, status, error, retry } = useStore();

  if (status === 'loading') {
    return (
      <SafeAreaView style={styles.statusContainer}>
        <View style={styles.statusContent}>
          <ActivityIndicator color="#5A3825" />
          <Text style={styles.statusText}>Loading your local store data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (status === 'error') {
    return (
      <SafeAreaView style={styles.statusContainer}>
        <View style={styles.statusContent}>
          <Text style={styles.errorTitle}>Could not load store data</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={retry}
            accessibilityRole="button">
            <Text style={styles.retryButtonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StoreHeader
        cartCount={cartItems.reduce((total, item) => total + item.quantity, 0)}
        onOpenCart={() => router.navigate('/cart')}
      />
      {error ? (
        <Text style={styles.inlineError} accessibilityRole="alert">
          Could not save cart changes: {error}
        </Text>
      ) : null}
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={({ state }) => (
          <StoreBottomNavigation
            activeTab={state.routes[state.index].name}
            onChangeTab={(routeName) =>
              router.navigate(routeName === 'index' ? '/' : `/${routeName}`)
            }
          />
        )}>
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="cart" options={{ title: 'Cart' }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
        <Tabs.Screen name="explore" options={{ href: null }} />
      </Tabs>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4EBDD' },
  statusContainer: { flex: 1, backgroundColor: '#F4EBDD' },
  statusContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  statusText: { marginTop: 12, color: '#6F5944', fontSize: 14 },
  errorTitle: { color: '#2C221E', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  errorText: { marginTop: 10, color: '#A12A24', fontSize: 13, textAlign: 'center' },
  retryButton: {
    marginTop: 18,
    paddingHorizontal: 20,
    paddingVertical: 11,
    backgroundColor: '#5A3825',
    borderRadius: 8,
  },
  retryButtonText: { color: '#FFFDFB', fontWeight: '700' },
  inlineError: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: '#A12A24',
    backgroundColor: '#FBE9E7',
    fontSize: 12,
  },
});
