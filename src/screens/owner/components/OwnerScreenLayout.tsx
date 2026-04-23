import { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

interface Props {
  title: string;
  subtitle?: string;
  webPath?: string;
  children?: ReactNode;
  /** Set false when the screen has its own scroll areas (e.g. horizontal tabs). */
  scrollable?: boolean;
}

export function OwnerScreenLayout({
  title,
  subtitle,
  webPath,
  children,
  scrollable = true,
}: Props) {
  const inner = (
    <>
      <Text style={styles.title}>{title}</Text>
      {webPath ? (
        <Text style={styles.path} selectable>
          Web: {webPath}
        </Text>
      ) : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </>
  );

  if (!scrollable) {
    return <View style={[styles.root, styles.content]}>{inner}</View>;
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {inner}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#f4f4f5" },
  content: { padding: 20, paddingBottom: 40, flexGrow: 1 },
  title: { fontSize: 22, fontWeight: "700", color: "#18181b", marginBottom: 8 },
  path: { fontSize: 12, color: "#71717a", marginBottom: 12 },
  subtitle: { fontSize: 15, color: "#52525b", lineHeight: 22, marginBottom: 16 },
});
