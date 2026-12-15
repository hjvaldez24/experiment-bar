import React, { useState, useEffect } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';

export type TabId = 'previous' | 'queue' | 'audio' | 'next';

interface TabConfig {
  id: TabId;
  label: string;
  activeIcon: React.ComponentProps<typeof Ionicons>['name'];
  inactiveIcon: React.ComponentProps<typeof Ionicons>['name'];
}

interface FloatingTabBarProps {
  theme?: 'light' | 'dark';
  activeTab?: TabId;
  onTabChange?: (tab: TabId) => void;
  blurIntensity?: number;
}

const TABS: TabConfig[] = [
  {
    id: 'previous',
    label: 'Prev',
    activeIcon: 'play-skip-back',
    inactiveIcon: 'play-skip-back-outline',
  },
  {
    id: 'queue',
    label: 'Queue',
    activeIcon: 'list',
    inactiveIcon: 'list-outline',
  },
  {
    id: 'audio',
    label: 'Audio',
    activeIcon: 'headset',
    inactiveIcon: 'headset-outline',
  },
  {
    id: 'next',
    label: 'Next',
    activeIcon: 'play-skip-forward',
    inactiveIcon: 'play-skip-forward-outline',
  },
];

const ACTIVE_COLOR = '#FF5500';

interface TabItemProps {
  tab: TabConfig;
  isActive: boolean;
  onPress: () => void;
  isDark: boolean;
}

const TabItem: React.FC<TabItemProps> = ({ tab, isActive, onPress, isDark }) => {
  const progress = useSharedValue(isActive ? 1 : 0);
  const scale = useSharedValue(1);

  const inactiveColor = isDark ? '#A1A1AA' : '#6B7280';

  useEffect(() => {
    progress.value = withTiming(isActive ? 1 : 0, { duration: 200 });

    if (isActive) {
      scale.value = withSpring(1.08, { damping: 12, stiffness: 200 }, () => {
        scale.value = withSpring(1);
      });
    }
  }, [isActive, progress, scale]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedTextStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      progress.value,
      [0, 1],
      [inactiveColor, ACTIVE_COLOR]
    );
    return { color };
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.92);
      }}
      onPressOut={() => {
        scale.value = withSpring(1);
      }}
      style={styles.tabItem}
    >
      <Animated.View style={animatedIconStyle}>
        <Ionicons
          name={isActive ? tab.activeIcon : tab.inactiveIcon}
          size={24}
          color={isActive ? ACTIVE_COLOR : inactiveColor}
        />
      </Animated.View>

      <Animated.Text style={[styles.label, animatedTextStyle]}>
        {tab.label}
      </Animated.Text>
    </Pressable>
  );
};

export default function FloatingTabBar({
  theme = 'dark',
  activeTab: controlledTab,
  onTabChange,
  blurIntensity = 55,
}: FloatingTabBarProps) {
  const [internalTab, setInternalTab] = useState<TabId>('previous');
  const isDark = theme === 'dark';

  const currentTab = controlledTab ?? internalTab;

  const handleSelect = (tab: TabId) => {
    if (controlledTab === undefined) {
      setInternalTab(tab);
    }
    onTabChange?.(tab);
  };

  return (
    <View style={styles.outerWrapper}>
      <BlurView
        intensity={blurIntensity}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.pillContainer,
          isDark ? styles.darkOverlay : styles.lightOverlay,
        ]}
      >
        {TABS.map((tab) => (
          <TabItem
            key={tab.id}
            tab={tab}
            isActive={currentTab === tab.id}
            onPress={() => handleSelect(tab.id)}
            isDark={isDark}
          />
        ))}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    marginHorizontal: 20,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  pillContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 76,
    borderRadius: 999,
    paddingHorizontal: 16,
    overflow: 'hidden', // Required so BlurView clips cleanly inside borderRadius
    borderWidth: 1,
  },
  lightOverlay: {
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
    borderColor: 'rgba(255, 255, 255, 0.7)',
  },
  darkOverlay: {
    backgroundColor: 'rgba(18, 14, 29, 0.65)',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
});