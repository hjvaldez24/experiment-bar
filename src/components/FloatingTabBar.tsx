import React, { useState, useEffect } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';

export type TabId = 'home' | 'favorites' | 'search' | 'profile';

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
}

const TABS: TabConfig[] = [
  { id: 'home', label: 'Home', activeIcon: 'home', inactiveIcon: 'home-outline' },
  { id: 'favorites', label: 'Favorites', activeIcon: 'heart', inactiveIcon: 'heart-outline' },
  { id: 'search', label: 'Search', activeIcon: 'search', inactiveIcon: 'search-outline' },
  { id: 'profile', label: 'Profile', activeIcon: 'person-circle', inactiveIcon: 'person-circle-outline' },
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

  const inactiveColor = isDark ? '#777777' : '#8E8E93';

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
  theme = 'light',
  activeTab: controlledTab,
  onTabChange,
}: FloatingTabBarProps) {
  const [internalTab, setInternalTab] = useState<TabId>('home');
  const isDark = theme === 'dark';

  const currentTab = controlledTab ?? internalTab;

  const handleSelect = (tab: TabId) => {
    if (controlledTab === undefined) {
      setInternalTab(tab);
    }
    onTabChange?.(tab);
  };

  return (
    <View
      style={[
        styles.pillContainer,
        isDark ? styles.darkPill : styles.lightPill,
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
    </View>
  );
}

const styles = StyleSheet.create({
  pillContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 76,
    borderRadius: 999,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  lightPill: {
    backgroundColor: '#000000',
  },
  darkPill: {
    backgroundColor: '#141414',
    shadowOpacity: 0.35,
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