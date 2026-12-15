import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Switch,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * 0.68, 540);
const DISMISS_THRESHOLD = 110;

const THEMES = [
  { id: 'paper', fill: '#FAF9F6', ring: '#F48C5A' },
  { id: 'cool', fill: '#E8EAF2', ring: '#F48C5A' },
  { id: 'mist', fill: '#ECEEF2', ring: '#F48C5A' },
  { id: 'charcoal', fill: '#3A3D45', ring: '#F48C5A' },
] as const;

const FONTS = ['New York', 'Georgia', 'SF Pro', 'Literata'] as const;

export interface HoldReaderSheetProps {
  visible: boolean;
  onClose: () => void;
}

export default function HoldReaderSheet({ visible, onClose }: HoldReaderSheetProps) {
  const translateY = useSharedValue(SHEET_HEIGHT);
  const backdropOpacity = useSharedValue(0);
  const startY = useSharedValue(0);

  // Interactive controls matching the reference sheet
  const [brightness, setBrightness] = useState(0.62);
  const [selectedTheme, setSelectedTheme] = useState<string>('cool');
  const [fontIndex, setFontIndex] = useState(0);
  const [fontScale, setFontScale] = useState(1);
  const [align, setAlign] = useState<'left' | 'center' | 'right'>('center');
  const [focusMode, setFocusMode] = useState(false);
  const [doNotDisturb, setDoNotDisturb] = useState(true);

  React.useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(1, { duration: 220 });
      translateY.value = withSpring(0, {
        damping: 22,
        stiffness: 240,
        mass: 0.85,
      });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 180 });
      translateY.value = withTiming(SHEET_HEIGHT, { duration: 220 });
    }
  }, [visible, backdropOpacity, translateY]);

  const handleCloseComplete = () => {
    onClose();
  };

  // Drag downward to slide & close smoothly at 60fps
  const panGesture = Gesture.Pan()
    .onBegin(() => {
      startY.value = translateY.value;
    })
    .onUpdate((event) => {
      const nextY = startY.value + event.translationY;
      // Allow free downward pull, slight resistance if pulled upward
      translateY.value = nextY > 0 ? nextY : nextY * 0.15;
      const progress = Math.max(0, 1 - Math.max(0, translateY.value) / SHEET_HEIGHT);
      backdropOpacity.value = progress;
    })
    .onEnd((event) => {
      const shouldClose =
        event.translationY > DISMISS_THRESHOLD || event.velocityY > 900;

      if (shouldClose) {
        backdropOpacity.value = withTiming(0, { duration: 180 });
        translateY.value = withTiming(
          SHEET_HEIGHT,
          { duration: 200 },
          (finished) => {
            if (finished) {
              runOnJS(handleCloseComplete)();
            }
          }
        );
      } else {
        backdropOpacity.value = withTiming(1, { duration: 160 });
        translateY.value = withSpring(0, { damping: 22, stiffness: 260 });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Dimmed Backdrop */}
      <Animated.View style={[styles.backdrop, backdropStyle]}>
      <Pressable style={styles.flexFill} onPress={onClose} />
      </Animated.View>

      {/* Draggable Bottom Sheet */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.sheet, sheetStyle]}>
          {/* Drag Handle */}
          <View style={styles.handleRow}>
            <View style={styles.handle} />
          </View>

          {/* 1. Brightness Slider Bar */}
          <View style={styles.brightnessRow}>
            <Ionicons name="sunny-outline" size={20} color="#2C2C2E" />
            <Pressable
              style={styles.trackContainer}
              onPress={(e) => {
                const { locationX } = e.nativeEvent;
                // Approximate track width inside sheet
                setBrightness(Math.max(0.1, Math.min(1, locationX / 230)));
              }}
            >
              <View style={styles.trackBg} />
              <View
                style={[styles.trackFill, { width: `${brightness * 100}%` }]}
              />
              <View
                style={[
                  styles.thumb,
                  { left: `${Math.min(Math.max(brightness * 100, 6), 94)}%` },
                ]}
              />
            </Pressable>
            <Ionicons name="sunny" size={22} color="#2C2C2E" />
          </View>

          {/* 2. Theme Color Swatches */}
          <View style={styles.swatchRow}>
            {THEMES.map((item) => {
              const active = selectedTheme === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedTheme(item.id)}
                  style={[
                    styles.swatchOuter,
                    active && { borderColor: item.ring, borderWidth: 2 },
                  ]}
                >
                  <View
                    style={[styles.swatchInner, { backgroundColor: item.fill }]}
                  />
                </Pressable>
              );
            })}
          </View>

          {/* 3. Font Name + Dots & A / A Controls */}
          <View style={styles.fontSection}>
            <Pressable
              style={styles.fontLeft}
              onPress={() => setFontIndex((prev) => (prev + 1) % FONTS.length)}
            >
              <Text style={styles.fontName}>{FONTS[fontIndex]}</Text>
              <View style={styles.dotsRow}>
                {FONTS.map((f, idx) => (
                  <View
                    key={f}
                    style={[
                      styles.dot,
                      idx === fontIndex ? styles.dotActive : styles.dotInactive,
                    ]}
                  />
                ))}
              </View>
            </Pressable>

            <View style={styles.verticalDivider} />

            <View style={styles.fontRight}>
              <Pressable
                onPress={() => setFontScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))}
                hitSlop={10}
              >
                <Text style={styles.smallA}>A</Text>
              </Pressable>
              <Pressable
                onPress={() => setFontScale((s) => Math.min(1.35, +(s + 0.1).toFixed(2)))}
                hitSlop={10}
              >
                <Text style={[styles.largeA, { transform: [{ scale: fontScale }] }]}>
                  A
                </Text>
              </Pressable>
            </View>
          </View>

          {/* 4. Text Alignment Row */}
          <View style={styles.alignRow}>
            {(['left', 'center', 'right'] as const).map((mode) => {
              const isSelected = align === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setAlign(mode)}
                  style={styles.alignBtn}
                  hitSlop={10}
                >
                  <Ionicons
                    name={
                      mode === 'left'
                        ? 'menu-outline'
                        : mode === 'center'
                        ? 'reorder-three-outline'
                        : 'menu-outline'
                    }
                    size={26}
                    color={isSelected ? '#1C1C1E' : '#C7C7CC'}
                  />
                </Pressable>
              );
            })}
          </View>

          {/* 5. Focus & Do Not Disrupt Toggles */}
          <View style={styles.togglesBox}>
            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Focus</Text>
              <Switch
                value={focusMode}
                onValueChange={setFocusMode}
                trackColor={{ false: '#E5E5EA', true: '#5AC88A' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.horizontalDivider} />

            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>Do not disrupt</Text>
              <Switch
                value={doNotDisturb}
                onValueChange={setDoNotDisturb}
                trackColor={{ false: '#E5E5EA', true: '#5AC88A' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
    flexFill: {
        flex: 1,
    },
    backdrop: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
    },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: SHEET_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 16,
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 14,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#D1D1D6',
  },
  brightnessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 24,
  },
  trackContainer: {
    flex: 1,
    height: 28,
    justifyContent: 'center',
  },
  trackBg: {
    height: 3,
    backgroundColor: '#E5E5EA',
    borderRadius: 999,
    width: '100%',
  },
  trackFill: {
    position: 'absolute',
    left: 0,
    height: 3,
    backgroundColor: '#F4976C',
    borderRadius: 999,
  },
  thumb: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: '#F4976C',
    marginLeft: -11,
  },
  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  swatchOuter: {
    width: 58,
    height: 58,
    borderRadius: 999,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'transparent',
    borderWidth: 2,
  },
  swatchInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
  },
  fontSection: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFF4',
    paddingBottom: 18,
    marginBottom: 18,
  },
  fontLeft: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  fontName: {
    fontSize: 18,
    color: '#1C1C1E',
    fontWeight: '400',
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  dotActive: {
    backgroundColor: '#F4976C',
  },
  dotInactive: {
    backgroundColor: '#F2E8E4',
  },
  verticalDivider: {
    width: 1,
    height: 44,
    backgroundColor: '#EFEFF4',
  },
  fontRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-evenly',
  },
  smallA: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  largeA: {
    fontSize: 22,
    color: '#1C1C1E',
  },
  alignRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFF4',
    paddingBottom: 18,
    marginBottom: 10,
  },
  alignBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  togglesBox: {
    gap: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  toggleLabel: {
    fontSize: 16,
    color: '#1C1C1E',
    fontWeight: '400',
  },
  horizontalDivider: {
    height: 1,
    backgroundColor: '#EFEFF4',
  },
});