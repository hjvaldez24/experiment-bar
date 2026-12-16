import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HoldableActionBar from '../components/HoldableActionBar';

export default function Index() {
  const [fontSize, setFontSize] = useState(21);
  const insets = useSafeAreaInsets();

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.content}>
        <Text style={styles.badge}>Current size: {fontSize}px</Text>
        <Text
          style={[
            styles.sampleText,
            { fontSize, lineHeight: Math.round(fontSize * 1.55) },
          ]}
        >
          Tap the pill button below to cycle text size right away, or press and
          hold it to pop up the full controls sheet and slide down to close.
        </Text>
      </View>

      <View
        pointerEvents="box-none"
        style={[
          styles.bottomSlot,
          { bottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <HoldableActionBar
          label="Text Size"
          iconName="text"
          theme="dark"
          delayLongPress={250}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
        />
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1A1822',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 110,
  },
  badge: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF5500',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sampleText: {
    color: '#E4E4E7',
  },
  bottomSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
});