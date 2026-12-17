import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SettingsScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>About the Vintage Store</Text>
      <Text style={styles.subtitle}>Sneakers and streetwear with timeless style.</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>OUR STORE</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>Vintage Store</Text>
          <Text style={styles.aboutDescription}>
            Vintage Store is a curated destination for vintage sneakers and streetwear.
            We bring together standout pieces that blend classic culture with modern style.
          </Text>
          <Text style={styles.aboutDescription}>
            Explore Sneakers, Clothing, and Accessories from a collection made for
            collectors and everyday wear.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
//container san settings screen
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  //padding sa content box
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  //padding sa tittle
  title: {
    color: '#2C221E',
    fontSize: 24,
    fontWeight: '800',
  },
  //for sub
  subtitle: {
    marginTop: 5,
    color: '#6F5944',
    fontSize: 14,
  },
  //margin sa section
  section: {
    marginTop: 28,
  },
  //section tittle padding
  sectionTitle: {
    marginBottom: 10,
    color: '#8A6F58',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  //padding sa about card section san settings
  aboutCard: {
    padding: 16,
    backgroundColor: '#FFFDFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9DECF',
  },
  //padding sa about tittle
  aboutTitle: {
    color: '#2C221E',
    fontSize: 18,
    fontWeight: '700',
  },
  //padding sa about discription
  aboutDescription: {
    marginTop: 10,
    color: '#746355',
    fontSize: 13,
    lineHeight: 19,
  },
});
