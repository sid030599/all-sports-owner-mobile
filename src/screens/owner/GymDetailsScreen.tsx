import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { GymDetailsTabId, OwnerStackParamList } from "../../navigation/ownerTypes";
import { useSelectedCenter } from "../../context/SelectedCenterContext";
import { OwnerScreenLayout } from "./components/OwnerScreenLayout";

const TABS: { id: GymDetailsTabId; label: string }[] = [
  { id: "members", label: "Members" },
  { id: "info", label: "Information" },
  { id: "trainers", label: "Trainers" },
  { id: "plans", label: "Plans" },
  { id: "statistics", label: "Statistics" },
  { id: "gallery", label: "Gallery" },
  { id: "facilities", label: "Facilities" },
  { id: "assets", label: "Inventory" },
  { id: "alerts", label: "Send alerts" },
  { id: "staff", label: "Staff" },
];

type Nav = NativeStackNavigationProp<OwnerStackParamList>;

export function GymDetailsScreen() {
  const route = useRoute<RouteProp<OwnerStackParamList, "GymDetails">>();
  const navigation = useNavigation<Nav>();
  const { centerId, centerName, setCenter } = useSelectedCenter();
  const initial = route.params?.initialTab ?? "members";
  const [tab, setTab] = useState<GymDetailsTabId>(initial);

  useEffect(() => {
    const gid = route.params?.gymId;
    if (!gid || gid === centerId) {
      return;
    }
    setCenter(gid, centerName ?? "Selected center", "Gym");
  }, [route.params?.gymId, centerId, centerName, setCenter]);

  const tabHint = useMemo(() => {
    const match = TABS.find((t) => t.id === tab);
    const id = route.params?.gymId ?? centerId ?? "—";
    return `Center id: ${id}. Active tab: ${match?.label ?? tab}. Web: /owner/gym-details?tab=${tab}&gym_id=…`;
  }, [tab, route.params?.gymId, centerId]);

  return (
    <OwnerScreenLayout
      title="Center details"
      webPath="/owner/gym-details"
      subtitle={tabHint}
      scrollable={false}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar}>
        {TABS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>{TABS.find((x) => x.id === tab)?.label}</Text>
        <Text style={styles.panelBody}>
          Port the matching component from web `gym-details/page.tsx` for tab &quot;{tab}&quot;. Reuse
          `selectedCenterId` / `gym_id` query pattern via React context or route params when you wire
          APIs.
        </Text>
        {tab === "members" ? (
          <Pressable
            style={styles.linkBtn}
            onPress={() => navigation.navigate("MemberDetail", { memberId: "1" })}
          >
            <Text style={styles.linkBtnText}>Open sample member (id 1)</Text>
          </Pressable>
        ) : null}
      </View>
    </OwnerScreenLayout>
  );
}

const styles = StyleSheet.create({
  tabBar: { flexGrow: 0, marginBottom: 16 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#e4e4e7",
    marginRight: 8,
  },
  tabActive: { backgroundColor: "#18181b" },
  tabText: { fontSize: 13, fontWeight: "600", color: "#3f3f46" },
  tabTextActive: { color: "#fff" },
  panel: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e4e4e7",
  },
  panelTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8, color: "#18181b" },
  panelBody: { fontSize: 14, color: "#52525b", lineHeight: 21 },
  linkBtn: {
    marginTop: 14,
    alignSelf: "flex-start",
    backgroundColor: "#f4f4f5",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  linkBtnText: { fontSize: 14, fontWeight: "600", color: "#18181b" },
});
