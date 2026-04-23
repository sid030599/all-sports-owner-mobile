import type { NavigatorScreenParams } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

/** Bottom tab routes (web mobile owner footer) — used only for nested navigation typing. */
export type OwnerTabParamList = {
  MyCenters: undefined;
  MyStaff: undefined;
  Profile: undefined;
  Settings: undefined;
  Logout: undefined;
};

/** Mirrors `all-sports-frontend` `/owner/*` stack routes (main shell is `OwnerTabs`). */
export type OwnerStackParamList = {
  OwnerTabs: NavigatorScreenParams<OwnerTabParamList> | undefined;
  GymDetails: { gymId?: string; initialTab?: GymDetailsTabId } | undefined;
  Members: undefined;
  MembershipPlans: undefined;
  Gallery: undefined;
  Statistics: undefined;
  GymTrainers: undefined;
  Notifications: undefined;
  Onboarding: undefined;
  MemberDetail: { memberId: string };
  StaffDetail: { staffId: string };
  TrainerDetail: { username: string };
  WorkoutPlan: { memberId: string; planId: string };
};

export type GymDetailsTabId =
  | "members"
  | "info"
  | "trainers"
  | "plans"
  | "statistics"
  | "gallery"
  | "facilities"
  | "assets"
  | "alerts"
  | "staff";

export type OwnerNavigation = NativeStackNavigationProp<OwnerStackParamList>;
