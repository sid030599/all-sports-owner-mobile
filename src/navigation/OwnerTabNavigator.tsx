import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MyCentersScreen } from "../screens/owner/MyCentersScreen";
import { StaffTabScreen } from "../screens/owner/StaffTabScreen";
import { ProfileScreen } from "../screens/owner/ProfileScreen";
import { SettingsScreen } from "../screens/owner/SettingsScreen";
import { useAuth } from "../auth/AuthContext";

type TabKey = "centers" | "staff" | "profile" | "settings";

const TABS: { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "centers", label: "My Centers", icon: "business" },
  { key: "staff", label: "My Staff", icon: "people" },
  { key: "profile", label: "Profile", icon: "person" },
  { key: "settings", label: "Settings", icon: "settings-outline" },
];

/**
 * Web-style owner footer (same 5 destinations as mobile web).
 * Implemented without `@react-navigation/bottom-tabs` so the app runs on a stock Expo install.
 */
export function OwnerTabNavigator() {
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const [active, setActive] = useState<TabKey>("centers");

  const confirmSignOut = () => {
    Alert.alert("Sign out?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: () => {
          void signOut();
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.body}>
        {active === "centers" ? <MyCentersScreen /> : null}
        {active === "staff" ? <StaffTabScreen /> : null}
        {active === "profile" ? <ProfileScreen /> : null}
        {active === "settings" ? <SettingsScreen /> : null}
      </View>

      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {TABS.map((t) => {
          const focused = active === t.key;
          return (
            <Pressable
              key={t.key}
              style={styles.tabBtn}
              onPress={() => setActive(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
            >
              <View style={[styles.iconWrap, focused && styles.iconWrapOn]}>
                <Ionicons name={t.icon} size={22} color={focused ? "#18181b" : "#71717a"} />
              </View>
              <Text
                style={[styles.tabLabel, { color: focused ? "#18181b" : "#71717a" }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {t.label}
              </Text>
              <View style={[styles.dot, focused && styles.dotOn]} />
            </Pressable>
          );
        })}
        <Pressable style={styles.tabBtn} onPress={confirmSignOut} accessibilityRole="button">
          <View style={styles.iconWrap}>
            <Ionicons name="log-out-outline" size={22} color="#ea580c" />
          </View>
          <Text style={[styles.tabLabel, { color: "#ea580c" }]} numberOfLines={1}>
            Logout
          </Text>
          <View style={{ height: 5, marginTop: 4 }} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#fff" },
  body: { flex: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingHorizontal: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#e4e4e7",
    backgroundColor: "#ffffff",
  },
  tabBtn: { flex: 1, alignItems: "center", minWidth: 0 },
  iconWrap: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrapOn: { backgroundColor: "#f4f4f5" },
  tabLabel: { fontSize: 10, fontWeight: "600", marginTop: 2, textAlign: "center", maxWidth: 76 },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 4,
    backgroundColor: "transparent",
  },
  dotOn: { backgroundColor: "#18181b" },
});
