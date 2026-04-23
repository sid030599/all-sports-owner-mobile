import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../auth/AuthContext";
import { OwnerScreenLayout } from "./components/OwnerScreenLayout";

export function ProfileScreen() {
  const { user, signOut } = useAuth();

  const onSignOut = () => {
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
    <OwnerScreenLayout title="Profile" webPath="/owner/profile" subtitle="Account and subscription (web profile tabs).">
      <View style={styles.card}>
        <Row label="Name" value={user?.name ?? "—"} />
        <Row label="Email" value={user?.email ?? "—"} />
        <Row label="Role" value={user?.role ?? "—"} />
        <Pressable style={styles.outlineBtn} onPress={onSignOut}>
          <Text style={styles.outlineBtnText}>Sign out</Text>
        </Pressable>
      </View>
    </OwnerScreenLayout>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e4e4e7",
    gap: 12,
  },
  row: { gap: 4 },
  rowLabel: { fontSize: 12, fontWeight: "600", color: "#71717a", textTransform: "uppercase" },
  rowValue: { fontSize: 16, color: "#18181b" },
  outlineBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#fecaca",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#fef2f2",
  },
  outlineBtnText: { fontSize: 16, fontWeight: "700", color: "#b91c1c" },
});
