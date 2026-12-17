import { StyleSheet, Text, View } from 'react-native';

// Header ng store na may centered title.
export default function StoreHeader() {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>Vintage Store</Text>
      <Text style={styles.headerSubtitle}>Welcome to the Sneakers&Streetwear</Text>
    </View>
  );
}
//header style for dashboard
const styles = StyleSheet.create({
  header: {
    minHeight: 132,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2C221E',
    borderBottomWidth: 1,
    borderBottomColor: '#d6c6be', 
  },
//padding sa header tittle
  headerTitle: {
    color: '#FFFDFB',
    fontSize: 40,
    fontWeight: '800',
    textAlign: 'center',
  },
  //padding para sa sub tittle
  headerSubtitle: {
    marginTop: 4,
    color: '#D8C8B8',
    fontSize: 13,
    textAlign: 'center',
  },
});