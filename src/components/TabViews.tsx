import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import type { MediaTabId } from './BlurMediaBar';

interface TabViewsProps {
  activeTab: MediaTabId;
}

export default function TabViews({ activeTab }: TabViewsProps) {
  switch (activeTab) {
    case 'previous':
      return (
        <View style={styles.centerBox}>
          <Text style={styles.title}>Previous Track</Text>
          <Text style={styles.subtitle}>Jump back to the last played item.</Text>
        </View>
      );
    case 'queue':
      return (
        <ScrollView contentContainerStyle={styles.listContent}>
          <Text style={styles.title}>Up Next Queue</Text>
          <Text style={styles.subtitle}>
            Scroll behind the floating blur bar to see the glass effect in action.
          </Text>
          {Array.from({ length: 12 }, (_, index) => (
            <View key={index} style={styles.card}>
              <Text style={styles.cardTitle}>Queue Item #{index + 1}</Text>
              <Text style={styles.cardMeta}>Audio • 03:45</Text>
            </View>
          ))}
        </ScrollView>
      );
    case 'audio':
      return (
        <View style={styles.centerBox}>
          <Text style={styles.title}>Audio Output</Text>
          <Text style={styles.subtitle}>Headphones connected • High quality</Text>
        </View>
      );
    case 'next':
      return (
        <View style={styles.centerBox}>
          <Text style={styles.title}>Next Track</Text>
          <Text style={styles.subtitle}>Skip ahead to the upcoming item.</Text>
        </View>
      );
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 110,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 120,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: '#A1A1AA',
    textAlign: 'center',
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#1E192E',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F4F4F5',
  },
  cardMeta: {
    fontSize: 13,
    color: '#A1A1AA',
    marginTop: 4,
  },
});