import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HoldReaderSheet from '../components/HoldReaderSheet';

export default function Index() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.readerBg}>
        <Text style={styles.sampleText}>
          she let it out that Moses had been dead considerable long time; so then
          didn&apos;t care no more about him, and kept on reading quietly into
          the evening while the room grew dim.
        </Text>
      </View>

      {/* Holdable Bottom Bar */}
      <View
        style={[
          styles.barWrapper,
          { bottom: Math.max(insets.bottom, 16) + 8 },
        ]}
      >
        <Pressable
          onLongPress={() => setSheetOpen(true)}
          delayLongPress={250}
          style={({ pressed }) => [
            styles.holdBar,
            pressed && styles.holdBarPressed,
          ]}
        >
          <Text style={styles.holdBarTitle}>Hold Bar to Open Controls</Text>
          <Text style={styles.holdBarHint}>
            Long-press • Slide sheet down to close
          </Text>
        </Pressable>
      </View>

      <HoldReaderSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  readerBg: {
    flex: 1,
    backgroundColor: '#242329',
    paddingHorizontal: 28,
    paddingTop: 90,
  },
  sampleText: {
    fontSize: 22,
    lineHeight: 34,
    color: '#9A98A0',
  },
  barWrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
  },
  holdBar: {
    backgroundColor: '#141414',
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 10,
  },
  holdBarPressed: {
    transform: [{ scale: 0.97 }],
  },
  holdBarTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  holdBarHint: {
    color: '#A1A1AA',
    fontSize: 12,
    marginTop: 2,
  },
});