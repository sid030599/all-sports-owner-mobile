import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../auth/AuthContext";

export function HomeScreen() {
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
    <View style={styles.root}>
      <Text style={styles.title}>Signed in</Text>
      <Text style={styles.line}>
        <Text style={styles.label}>Name: </Text>
        {user?.name ?? "—"}
      </Text>
      <Text style={styles.line}>
        <Text style={styles.label}>Role: </Text>
        {user?.role ?? "—"}
      </Text>
      <Text style={styles.line}>
        <Text style={styles.label}>Email: </Text>
        {user?.email ?? "—"}
      </Text>
      <Pressable style={styles.button} onPress={onSignOut}>
        <Text style={styles.buttonLabel}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    padding: 24,
    gap: 8,
    backgroundColor: "#f4f4f5",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
    color: "#18181b",
  },
  line: {
    fontSize: 16,
    color: "#27272a",
  },
  label: {
    fontWeight: "600",
    color: "#52525b",
  },
  button: {
    marginTop: 24,
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e4e4e7",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonLabel: {
    fontSize: 16,
    color: "#dc2626",
    fontWeight: "600",
  },
});
