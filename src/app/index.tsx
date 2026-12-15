import { View, StyleSheet } from 'react-native';
import FloatingTabBar from '../components/FloatingTabBar';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <FloatingTabBar theme="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 24,
    backgroundColor: '#F5F5F7',
  },
});