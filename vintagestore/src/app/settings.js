import { StyleSheet, View } from 'react-native';

import SettingsScreen from '../components/settings-screen';

export default function SettingsRoute() {
  return (
    <View style={styles.container}>
      <SettingsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4EBDD' },
});
