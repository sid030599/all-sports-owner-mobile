import { RouteProp, useRoute } from "@react-navigation/native";
import type { OwnerStackParamList } from "../../navigation/ownerTypes";
import { OwnerScreenLayout } from "./components/OwnerScreenLayout";

export function MemberDetailScreen() {
  const { params } = useRoute<RouteProp<OwnerStackParamList, "MemberDetail">>();
  return (
    <OwnerScreenLayout
      title={`Member ${params.memberId}`}
      webPath={`/owner/members/${params.memberId}`}
      subtitle="Member profile — port `owner/members/[memberId]/page.tsx`."
    />
  );
}

export function StaffDetailScreen() {
  const { params } = useRoute<RouteProp<OwnerStackParamList, "StaffDetail">>();
  return (
    <OwnerScreenLayout
      title={`Staff ${params.staffId}`}
      webPath={`/owner/my-staff/${params.staffId}`}
      subtitle="Staff detail — port `owner/my-staff/[id]/page.tsx`."
    />
  );
}

export function TrainerDetailScreen() {
  const { params } = useRoute<RouteProp<OwnerStackParamList, "TrainerDetail">>();
  return (
    <OwnerScreenLayout
      title={`Trainer @${params.username}`}
      webPath={`/owner/trainers/${params.username}`}
      subtitle="Trainer profile — port `owner/trainers/[username]/page.tsx`."
    />
  );
}

export function WorkoutPlanScreen() {
  const { params } = useRoute<RouteProp<OwnerStackParamList, "WorkoutPlan">>();
  return (
    <OwnerScreenLayout
      title={`Workout plan`}
      webPath={`/owner/members/${params.memberId}/workout-plan/${params.planId}`}
      subtitle="Plan editor — port nested workout plan page from web."
    />
  );
}
