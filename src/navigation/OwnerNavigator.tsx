import { Pressable, Text } from "react-native";
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import type { OwnerStackParamList } from "./ownerTypes";
import { OwnerTabNavigator } from "./OwnerTabNavigator";
import { SelectedCenterProvider } from "../context/SelectedCenterContext";
import { GymDetailsScreen } from "../screens/owner/GymDetailsScreen";
import { OwnerPlaceholderScreen } from "../screens/owner/OwnerPlaceholderScreen";
import {
  MemberDetailScreen,
  StaffDetailScreen,
  TrainerDetailScreen,
  WorkoutPlanScreen,
} from "../screens/owner/DetailScreens";

const Stack = createNativeStackNavigator<OwnerStackParamList>();

function HeaderDashboard({
  navigation,
}: {
  navigation: NativeStackNavigationProp<OwnerStackParamList>;
}) {
  return (
    <Pressable
      onPress={() => navigation.navigate("OwnerTabs", { screen: "MyCenters" })}
      style={{ paddingHorizontal: 12, paddingVertical: 6 }}
      hitSlop={8}
    >
      <Text style={{ fontSize: 16, fontWeight: "600", color: "#2563eb" }}>My centers</Text>
    </Pressable>
  );
}

export function OwnerNavigator() {
  return (
    <SelectedCenterProvider>
      <Stack.Navigator
        initialRouteName="OwnerTabs"
        screenOptions={({ navigation }) => ({
          headerShown: true,
          headerBackTitleVisible: false,
          headerRight: () => <HeaderDashboard navigation={navigation} />,
        })}
      >
        <Stack.Screen
          name="OwnerTabs"
          component={OwnerTabNavigator}
          options={{ headerShown: false, headerRight: () => null }}
        />
        <Stack.Screen name="GymDetails" component={GymDetailsScreen} options={{ title: "Center" }} />
        <Stack.Screen name="Members" component={OwnerPlaceholderScreen} />
        <Stack.Screen name="MembershipPlans" component={OwnerPlaceholderScreen} options={{ title: "Plans" }} />
        <Stack.Screen name="Gallery" component={OwnerPlaceholderScreen} />
        <Stack.Screen name="Statistics" component={OwnerPlaceholderScreen} />
        <Stack.Screen name="GymTrainers" component={OwnerPlaceholderScreen} options={{ title: "Trainers" }} />
        <Stack.Screen name="Notifications" component={OwnerPlaceholderScreen} />
        <Stack.Screen name="Onboarding" component={OwnerPlaceholderScreen} />
        <Stack.Screen name="MemberDetail" component={MemberDetailScreen} options={{ title: "Member" }} />
        <Stack.Screen name="StaffDetail" component={StaffDetailScreen} options={{ title: "Staff" }} />
        <Stack.Screen name="TrainerDetail" component={TrainerDetailScreen} options={{ title: "Trainer" }} />
        <Stack.Screen name="WorkoutPlan" component={WorkoutPlanScreen} options={{ title: "Workout plan" }} />
      </Stack.Navigator>
    </SelectedCenterProvider>
  );
}
