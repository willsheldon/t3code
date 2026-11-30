import { T, useGT } from "gt-react-native";
import { useAtomValue } from "@effect/atom-react";
import { AsyncResult } from "effect/reactivity";
import { View } from "react-native";

import { AppText as Text } from "../../../../components/ui/AppText";
import { mobilePreferencesAtom, saveMobilePreferences } from "../../../../state/preferences";
import { useAtomCommand } from "../../../../state/use-atom-command";
import { SettingsSection } from "../../components/SettingsSection";
import { SettingsSwitchRow } from "../../components/SettingsSwitchRow";

export function DirectConversationAppearanceSection() {
  const gt = useGT();
  const savePreferences = useAtomCommand(saveMobilePreferences);
  const preferences = useAtomValue(mobilePreferencesAtom);
  const enabled =
    AsyncResult.isSuccess(preferences) && preferences.value.directConversationOnly === true;

  return (
    <View className="gap-3">
      <SettingsSection title={gt("Messages in chat")}>
        <SettingsSwitchRow
          icon="text.bubble"
          label={gt("Only my questions and replies")}
          value={enabled}
          disabled={!AsyncResult.isSuccess(preferences)}
          onValueChange={(value) => {
            void savePreferences({ directConversationOnly: value });
          }}
        />
      </SettingsSection>
      <Text className="px-2 text-sm text-foreground-muted">
        <T>
          In every thread, show only the messages you sent and the replies to them. Messages other
          agents or schedules send stay in the thread and return when this is off.
        </T>
      </Text>
    </View>
  );
}
