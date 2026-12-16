import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import HoldReaderSheet from './HoldReaderSheet';

const ACTIVE_COLOR = '#FF5500';
const FONT_PRESETS = [18, 21, 24] as const;

export interface HoldableActionBarProps {
  label?: string;
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
  theme?: 'light' | 'dark';
  delayLongPress?: number;
  fontSize?: number;
  onFontSizeChange?: (nextSize: number) => void;
}

export default function HoldableActionBar({
  label = 'Text Size',
  iconName = 'text',
  theme = 'dark',
  delayLongPress = 250,
  fontSize = 21,
  onFontSizeChange,
}: HoldableActionBarProps) {
  const [sheetVisible, setSheetVisible] = useState(false);

  const scale = useSharedValue(1);
  const holdProgress = useSharedValue(0);

  const isDark = theme === 'dark';
  const baseIconColor = isDark ? '#FFFFFF' : '#1C1C1E';
  const baseTextColor = isDark ? '#F4F4F5' : '#1C1C1E';

  const animatedBarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedLabelStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      holdProgress.value,
      [0, 1],
      [baseTextColor, ACTIVE_COLOR]
    );
    return { color };
  });

  // Tap cycles through font size presets
  const handlePress = () => {
    if (sheetVisible) return;
    const currentIndex = FONT_PRESETS.indexOf(
      fontSize as (typeof FONT_PRESETS)[number]
    );
    const nextSize =
      FONT_PRESETS[(currentIndex + 1) % FONT_PRESETS.length] ?? 21;
    onFontSizeChange?.(nextSize);
  };

  const handlePressIn = () => {
    scale.value = withSpring(0.94, { damping: 14, stiffness: 260 });
    holdProgress.value = withTiming(1, { duration: delayLongPress });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 14, stiffness: 240 });
    holdProgress.value = withTiming(0, { duration: 160 });
  };

  const handleLongPress = () => {
    scale.value = withSpring(1.04, { damping: 12, stiffness: 220 }, () => {
      scale.value = withSpring(1);
    });
    setSheetVisible(true);
  };

  const handleCloseSheet = () => {
    setSheetVisible(false);
    holdProgress.value = withTiming(0, { duration: 150 });
  };

  return (
    <>
      <Animated.View style={[styles.wrapper, animatedBarStyle]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onLongPress={handleLongPress}
          delayLongPress={delayLongPress}
          style={[
            styles.pillButton,
            isDark ? styles.darkPill : styles.lightPill,
          ]}
        >
          <Ionicons
            name={iconName}
            size={20}
            color={sheetVisible ? ACTIVE_COLOR : baseIconColor}
          />
          <View style={styles.textGroup}>
            <Animated.Text style={[styles.title, animatedLabelStyle]}>
              {label} · {fontSize}px
            </Animated.Text>
            <Text style={styles.hint}>Tap to cycle • Hold for full sheet</Text>
          </View>
        </Pressable>
      </Animated.View>

      <HoldReaderSheet visible={sheetVisible} onClose={handleCloseSheet} />
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 60,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 10,
  },
  lightPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
  },
  darkPill: {
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  textGroup: {
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  hint: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 1,
  },
});