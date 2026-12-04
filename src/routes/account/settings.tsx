import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AppHeader,
  Chip,
  GroupedList,
  ListItem,
  ScreenContainer,
} from "@/components/mobile";
import { useAppStore } from "@/lib/store";
import type { Appearance, DietaryTag } from "@/services/types";

export const Route = createFileRoute("/account/settings")({
  component: SettingsScreen,
});

const dietaryOptions: DietaryTag[] = [
  "gluten-free",
  "vegan",
  "vegetarian",
  "nut-free",
  "dairy-free",
  "keto",
  "organic",
  "halal",
];

function SettingsScreen() {
  const navigate = useNavigate();
  const {
    appearance,
    setAppearance,
    dietaryPrefs,
    setDietaryPrefs,
    allergens,
    setAllergens,
    offline,
    setOffline,
    pushToast,
  } = useAppStore();

  const appearances: Appearance[] = ["system", "light", "dark"];
  const commonAllergens = ["Gluten", "Dairy", "Eggs", "Peanuts", "Tree nuts", "Soy", "Sesame"];

  return (
    <div className="flex h-full min-h-0 flex-col bg-background animate-page-slide-in">
      <AppHeader title="Settings" back fallbackTo="/account" />
      <ScreenContainer className="space-y-6 pb-10">
        <div className="px-4">
          <p className="mb-2 text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
            Appearance
          </p>
          <div className="flex flex-wrap gap-2">
            {appearances.map((a) => (
              <Chip key={a} active={appearance === a} onClick={() => setAppearance(a)}>
                {a}
              </Chip>
            ))}
          </div>
        </div>

        <div className="px-4">
          <p className="mb-2 text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
            Dietary preferences
          </p>
          <div className="flex flex-wrap gap-2">
            {dietaryOptions.map((d) => (
              <Chip
                key={d}
                active={dietaryPrefs.includes(d)}
                onClick={() =>
                  setDietaryPrefs(
                    dietaryPrefs.includes(d)
                      ? dietaryPrefs.filter((x) => x !== d)
                      : [...dietaryPrefs, d],
                  )
                }
              >
                {d}
              </Chip>
            ))}
          </div>
        </div>

        <div className="px-4">
          <p className="mb-2 text-[13px] font-medium uppercase tracking-wide text-muted-foreground">
            Allergens to avoid
          </p>
          <div className="flex flex-wrap gap-2">
            {commonAllergens.map((a) => (
              <Chip
                key={a}
                active={allergens.includes(a)}
                onClick={() =>
                  setAllergens(
                    allergens.includes(a) ? allergens.filter((x) => x !== a) : [...allergens, a],
                  )
                }
              >
                {a}
              </Chip>
            ))}
          </div>
        </div>

        <GroupedList header="Developer / demo">
          <ListItem
            title="Simulate offline"
            subtitle={offline ? "On" : "Off"}
            chevron={false}
            onClick={() => {
              setOffline(!offline);
              pushToast(offline ? "Back online" : "Offline mode");
            }}
          />
          <ListItem title="Offline screen" onClick={() => navigate({ to: "/system/offline" })} />
          <ListItem
            title="Maintenance screen"
            onClick={() => navigate({ to: "/system/maintenance" })}
          />
          <ListItem title="Update screen" onClick={() => navigate({ to: "/system/update" })} />
        </GroupedList>
      </ScreenContainer>
    </div>
  );
}
