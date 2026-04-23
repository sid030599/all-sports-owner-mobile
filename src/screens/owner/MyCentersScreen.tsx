import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../auth/AuthContext";
import { useSelectedCenter } from "../../context/SelectedCenterContext";
import {
  CENTER_TYPE_OPTIONS,
  fetchOwnerCenters,
  resolveLogoUri,
  type OwnerCenter,
} from "../../api/centers";
import type { OwnerStackParamList } from "../../navigation/ownerTypes";

function getOwnerId(user: ReturnType<typeof useAuth>["user"]): number | null {
  const oid = user?.user_details?.owner_id;
  if (typeof oid === "number" && Number.isFinite(oid)) {
    return oid;
  }
  if (user?.id) {
    return user.id;
  }
  return null;
}

export function MyCentersScreen() {
  const systemScheme = useColorScheme();
  const [uiDark, setUiDark] = useState(false);
  const isDark = uiDark || systemScheme === "dark";
  const t = useMemo(() => theme(isDark), [isDark]);
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { setCenter } = useSelectedCenter();
  const navigation = useNavigation<NativeStackNavigationProp<OwnerStackParamList>>();

  const [activeCenterType, setActiveCenterType] = useState("Gym");
  const [typeModal, setTypeModal] = useState(false);
  const [locationInput, setLocationInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [centers, setCenters] = useState<OwnerCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const id = setTimeout(() => setDebouncedLocation(locationInput), 400);
    return () => clearTimeout(id);
  }, [locationInput]);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedName(nameInput), 400);
    return () => clearTimeout(id);
  }, [nameInput]);

  const ownerId = getOwnerId(user);

  const load = useCallback(async () => {
    if (!ownerId) {
      setError("Owner id not found on profile. Open Profile after login or refresh user details.");
      setCenters([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchOwnerCenters({
        ownerId,
        centerTypeLabel: activeCenterType,
        page: 1,
        pageSize: 24,
        address: debouncedLocation,
        name: debouncedName,
      });
      setCenters(list);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not load centers";
      setError(msg);
      setCenters([]);
    } finally {
      setLoading(false);
    }
  }, [ownerId, activeCenterType, debouncedLocation, debouncedName]);

  useEffect(() => {
    void load();
  }, [load]);

  const onAddGym = () => {
    Alert.alert(
      "Add new gym",
      "The web app opens a large modal here. This will be added in a follow-up using the same create-center APIs.",
    );
  };

  const onSelectCenter = (center: OwnerCenter) => {
    setCenter(String(center.id), center.name, activeCenterType);
    navigation.navigate("GymDetails", { gymId: String(center.id) });
  };

  const onDeactivatePress = (center: OwnerCenter) => {
    Alert.alert(
      "Deactivate gym",
      `Pause / deactivate flow for "${center.name}" matches the web pause icon — wire PATCH when ready.`,
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: t.bg }]}>
      <View style={{ paddingTop: Math.max(insets.top, 12), paddingHorizontal: 16, paddingBottom: 12 }}>
        <View style={styles.searchRow}>
          <View style={[styles.searchBox, { backgroundColor: t.inputBg, borderColor: t.border }]}>
            <Ionicons name="search" size={18} color={t.muted} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.searchInput, { color: t.text }]}
              placeholder="Search Gym by location..."
              placeholderTextColor={t.placeholder}
              value={locationInput}
              onChangeText={setLocationInput}
            />
          </View>
          <Pressable
            onPress={() => setUiDark((d) => !d)}
            style={[styles.moonBtn, { backgroundColor: t.inputBg, borderColor: t.border }]}
            accessibilityLabel="Toggle dark mode preview"
          >
            <Ionicons name={isDark ? "sunny-outline" : "moon-outline"} size={20} color={t.text} />
          </Pressable>
        </View>

        <View style={[styles.searchBox, { marginTop: 10, backgroundColor: t.inputBg, borderColor: t.border }]}>
          <Ionicons name="search" size={18} color={t.muted} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: t.text }]}
            placeholder="Search Gym by name..."
            placeholderTextColor={t.placeholder}
            value={nameInput}
            onChangeText={setNameInput}
          />
        </View>

        <View style={styles.actionRow}>
          <Pressable
            style={[styles.typeBtn, { backgroundColor: t.inputBg, borderColor: t.border }]}
            onPress={() => setTypeModal(true)}
          >
            <Text style={[styles.typeBtnText, { color: t.text }]} numberOfLines={1}>
              {activeCenterType}
            </Text>
            <Ionicons name="chevron-down" size={18} color={t.text} />
          </Pressable>
          <Pressable style={styles.addBtn} onPress={onAddGym}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addBtnText}>Add New Gym</Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={t.text} />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Text style={[styles.err, { color: t.danger }]}>{error}</Text>
          <Pressable style={styles.retry} onPress={() => void load()}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={centers}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 + insets.bottom }}
          ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: t.muted }]}>
              No centers found. Try another type or clear search.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}
              onPress={() => onSelectCenter(item)}
            >
              <View style={styles.cardImageWrap}>
                {item.logo && !imageErrors[item.id] && resolveLogoUri(item.logo) ? (
                  <Image
                    source={{ uri: resolveLogoUri(item.logo)! }}
                    style={styles.cardImage}
                    resizeMode="cover"
                    onError={() => setImageErrors((p) => ({ ...p, [item.id]: true }))}
                  />
                ) : (
                  <View style={[styles.cardImage, styles.phImage, { backgroundColor: t.inputBg }]}>
                    <Ionicons name="business" size={40} color={t.muted} />
                  </View>
                )}
                {activeCenterType === "Gym" ? (
                  <Pressable
                    style={styles.pauseFab}
                    onPress={() => onDeactivatePress(item)}
                    hitSlop={8}
                  >
                    <Ionicons name="pause-circle" size={28} color="#ca8a04" />
                  </Pressable>
                ) : null}
                <View style={styles.nameOverlay}>
                  <Text style={styles.nameText} numberOfLines={2}>
                    {item.name.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.locRow}>
                  <Ionicons name="location-outline" size={16} color={t.muted} />
                  <Text style={[styles.city, { color: t.sub }]} numberOfLines={1}>
                    {item.address?.city ?? "—"}
                  </Text>
                </View>
                <View style={styles.ratingRow}>
                  <Text style={styles.star}>★</Text>
                  <Text style={[styles.ratingNum, { color: t.text }]}>
                    {typeof item.average_rating === "number" ? item.average_rating.toFixed(1) : "0.0"}
                  </Text>
                  <Text style={[styles.reviews, { color: t.muted }]}>({item.review_count ?? 0})</Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}

      <Modal visible={typeModal} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setTypeModal(false)}>
          <View style={[styles.modalCard, { backgroundColor: t.card }]}>
            <Text style={[styles.modalTitle, { color: t.text }]}>Center type</Text>
            <FlatList
              data={CENTER_TYPE_OPTIONS}
              keyExtractor={(x) => x}
              style={{ maxHeight: 360 }}
              renderItem={({ item }) => (
                <Pressable
                  style={[styles.typeRow, item === activeCenterType && { backgroundColor: t.inputBg }]}
                  onPress={() => {
                    setActiveCenterType(item);
                    setTypeModal(false);
                  }}
                >
                  <Text style={[styles.typeRowText, { color: t.text }]}>{item}</Text>
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function theme(dark: boolean) {
  if (dark) {
    return {
      bg: "#09090b",
      card: "#18181b",
      inputBg: "#27272a",
      border: "#3f3f46",
      text: "#fafafa",
      sub: "#d4d4d8",
      muted: "#a1a1aa",
      placeholder: "#71717a",
      danger: "#fca5a5",
    };
  }
  return {
    bg: "#ffffff",
    card: "#ffffff",
    inputBg: "#fafafa",
    border: "#e4e4e7",
    text: "#18181b",
    sub: "#52525b",
    muted: "#71717a",
    placeholder: "#a1a1aa",
    danger: "#b91c1c",
  };
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 15 },
  moonBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionRow: { flexDirection: "row", alignItems: "center", marginTop: 14, gap: 10 },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  typeBtnText: { fontSize: 15, fontWeight: "600", flex: 1, marginRight: 8 },
  addBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#18181b",
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  addBtnText: { color: "#fff", fontSize: 14, fontWeight: "700" },
  centered: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  err: { textAlign: "center", marginBottom: 12 },
  retry: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: "#18181b", borderRadius: 10 },
  retryText: { color: "#fff", fontWeight: "600" },
  empty: { textAlign: "center", marginTop: 32, paddingHorizontal: 24 },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  cardImageWrap: { position: "relative", height: 180 },
  cardImage: { width: "100%", height: "100%" },
  phImage: { alignItems: "center", justifyContent: "center" },
  pauseFab: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 22,
    padding: 4,
  },
  nameOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  nameText: { color: "#fff", fontSize: 18, fontWeight: "800" },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  locRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1, marginRight: 12 },
  city: { fontSize: 14, flex: 1 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  star: { color: "#eab308", fontSize: 16 },
  ratingNum: { fontSize: 14, fontWeight: "700" },
  reviews: { fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: { borderRadius: 16, padding: 12, maxHeight: "70%" },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 8, paddingHorizontal: 8 },
  typeRow: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10 },
  typeRowText: { fontSize: 16 },
});
