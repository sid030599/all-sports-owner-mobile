import { useRoute } from "@react-navigation/native";
import type { OwnerStackParamList } from "../../navigation/ownerTypes";
import { OwnerScreenLayout } from "./components/OwnerScreenLayout";

type Config = { title: string; subtitle: string; webPath: string };

const BY_ROUTE: Partial<Record<keyof OwnerStackParamList, Config>> = {
  Members: {
    title: "Members",
    subtitle: "Member list for the selected center (web Members page / gym-details Members tab).",
    webPath: "/owner/members",
  },
  MembershipPlans: {
    title: "Membership plans",
    subtitle: "Plans for the active center.",
    webPath: "/owner/membership-plans",
  },
  Gallery: {
    title: "Gallery",
    subtitle: "Center photos and media.",
    webPath: "/owner/gallary",
  },
  Statistics: {
    title: "Statistics",
    subtitle: "Analytics and reports.",
    webPath: "/owner/statistics",
  },
  GymTrainers: {
    title: "Gym trainers",
    subtitle: "Trainer roster and assignments.",
    webPath: "/owner/gym-trainers",
  },
  MyStaff: {
    title: "My staff",
    subtitle: "Staff and managers across centers.",
    webPath: "/owner/my-staff",
  },
  Notifications: {
    title: "Notifications",
    subtitle: "Alerts and messages.",
    webPath: "/owner/notifications",
  },
  Onboarding: {
    title: "Onboarding",
    subtitle: "Owner onboarding flow.",
    webPath: "/owner/onboarding",
  },
};

export function OwnerPlaceholderScreen() {
  const route = useRoute();
  const key = route.name as keyof OwnerStackParamList;
  const config = BY_ROUTE[key];
  return (
    <OwnerScreenLayout
      title={config?.title ?? route.name}
      webPath={config?.webPath}
      subtitle={
        config?.subtitle ??
        "Navigation shell only — reuse the same API endpoints as the Next.js owner pages to build this out."
      }
    />
  );
}
