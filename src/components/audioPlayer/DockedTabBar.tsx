import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Home, BookOpen, Cloud, User } from "lucide-react-native";
import type { AudioTabItem, AudioTabKey } from "./types";

export const DEFAULT_AUDIO_TABS: AudioTabItem[] = [
  { key: "home", label: "Home" },
  { key: "books", label: "Books" },
  { key: "clouds", label: "Clouds" },
  { key: "profile", label: "Profile" },
];

interface DockedTabBarProps {
  tabs?: AudioTabItem[];
  activeKey: AudioTabKey;
  bottomInset: number;
  onSelect: (key: AudioTabKey) => void;
}

function renderTabIcon(key: AudioTabKey, active: boolean) {
  const color = active ? "#141210" : "#8E8E93";
  const strokeWidth = active ? 2.2 : 1.7;

  switch (key) {
    case "home":
      return (
        <Home
          size={23}
          color={color}
          fill={active ? "#141210" : "transparent"}
          strokeWidth={strokeWidth}
        />
      );
    case "books":
      return <BookOpen size={23} color={color} strokeWidth={strokeWidth} />;
    case "clouds":
      return <Cloud size={23} color={color} strokeWidth={strokeWidth} />;
    case "profile":
      return <User size={23} color={color} strokeWidth={strokeWidth} />;
  }
}

export const DockedTabBar: React.FC<DockedTabBarProps> = ({
  tabs = DEFAULT_AUDIO_TABS,
  activeKey,
  bottomInset,
  onSelect,
}) => {
  return (
    <View
      style={[
        styles.whiteBar,
        { paddingBottom: Math.max(bottomInset, 12) + 4 },
      ]}
    >
      {tabs.map((tab) => {
        const active = tab.key === activeKey;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(tab.key)}
            style={styles.tabBtn}
          >
            {renderTabIcon(tab.key, active)}
            <Text
              numberOfLines={1}
              style={[styles.label, active ? styles.activeLabel : styles.idleLabel]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  whiteBar: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    paddingTop: 18,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 54,
  },
  label: {
    fontSize: 13,
    letterSpacing: -0.2,
  },
  activeLabel: {
    color: "#141210",
    fontWeight: "600",
  },
  idleLabel: {
    color: "#8E8E93",
    fontWeight: "500",
  },
});