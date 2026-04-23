import { OwnerScreenLayout } from "./components/OwnerScreenLayout";

export function SettingsScreen() {
  return (
    <OwnerScreenLayout
      title="Settings"
      webPath="/owner/settings"
      subtitle="Owner settings from web — notifications, billing, etc. Port fields and API calls from `owner/settings/page.tsx`."
    />
  );
}
