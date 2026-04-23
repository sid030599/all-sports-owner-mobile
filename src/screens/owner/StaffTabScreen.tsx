import { OwnerScreenLayout } from "./components/OwnerScreenLayout";

export function StaffTabScreen() {
  return (
    <OwnerScreenLayout
      title="My staff"
      webPath="/owner/my-staff"
      subtitle="Staff list and management — port `owner/my-staff/page.tsx` here with the same APIs."
    />
  );
}
