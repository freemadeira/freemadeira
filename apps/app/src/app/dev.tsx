import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import Bug from "lucide-react-native/icons/bug";
import KeyRound from "lucide-react-native/icons/key-round";
import PartyPopper from "lucide-react-native/icons/party-popper";
import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import { View } from "react-native";

import { Button } from "@/components/button";
import { ListGroup, ListRow } from "@/components/list-row";
import { StackScreen } from "@/components/screen";
import { Section } from "@/components/section";
import { SegmentedControl } from "@/components/segmented-control";
import { Switch } from "@/components/switch";
import { mockMe } from "@/data/mock/people";
import { queryClient } from "@/data/queries";
import { useDev } from "@/stores/dev";
import type { Dataset } from "@/stores/dev";
import { celebrate, showToast } from "@/stores/feedback";
import { useSession } from "@/stores/session";
import { useSettings } from "@/stores/settings";

/**
 * The dev menu, for building on fake data: which data, how slow, who's
 * signed in, and a way to see every moment and screen. English only, and
 * only in development builds.
 */

const DATASETS = [
  { key: "normal", label: "Normal" },
  { key: "empty", label: "Empty" },
  { key: "worst", label: "Worst case" },
] as const;

const LATENCIES = [
  { key: "0", label: "Instant" },
  { key: "350", label: "350 ms" },
  { key: "1500", label: "1.5 s" },
  { key: "4000", label: "4 s" },
] as const;

const SCREENS: readonly { href: Href; label: string }[] = [
  { href: "/map", label: "Map" },
  { href: "/place/miradouro", label: "Place: Miradouro Café" },
  { href: "/review/miradouro", label: "Review: Miradouro Café" },
  { href: "/suggest-business", label: "Suggest a business" },
  { href: "/donate", label: "Donate" },
  { href: "/info", label: "Fact of the day" },
  { href: "/notifications", label: "Notifications" },
  { href: "/disclaimer", label: "Town Square disclaimer" },
  { href: "/listing/new", label: "New listing" },
  { href: "/listing-fee", label: "Listing fee" },
  { href: "/my-listings", label: "My listings" },
  { href: "/messages", label: "Messages" },
  { href: "/points", label: "Points" },
  { href: "/favourites", label: "Favourites" },
  { href: "/backup-keys", label: "Back up keys" },
  { href: "/invite", label: "Invite a friend" },
  { href: "/sign-in", label: "Sign in" },
  { href: "/sign-in/create", label: "Create account" },
  { href: "/sign-in/remote", label: "Signer app" },
  { href: "/sign-in/import", label: "Import key" },
];

const handleConfetti = () => celebrate("big");
const handleToastSuccess = () => showToast("Saved, all good", "success");
const handleToastXp = () => showToast("Review published", "xp", 15);
const handleToastError = () => showToast("Couldn't reach the server", "error");

export default function Dev() {
  const router = useRouter();
  const dev = useDev();
  const account = useSession((state) => state.account);
  const signIn = useSession((state) => state.signIn);
  const signOut = useSession((state) => state.signOut);
  const setSettings = useSettings((state) => state.set);

  const handleDataset = (dataset: Dataset) => {
    dev.set({ dataset });
    queryClient.invalidateQueries().catch(() => null);
  };
  const handleLatency = (key: (typeof LATENCIES)[number]["key"]) =>
    dev.set({ latency: Number(key) });
  const handleSignedIn = (on: boolean) => {
    if (on) {
      signIn({ backedUp: true, method: "nsec", profile: mockMe });
    } else {
      signOut();
    }
  };
  const handleUnbacked = (on: boolean) => {
    if (on) {
      signIn({ backedUp: false, method: "created", profile: mockMe });
    } else {
      signOut();
    }
  };
  const handleBitcoinDay = (on: boolean) => dev.set({ forceBitcoinDay: on });
  const handleReset = () => {
    setSettings({
      disclaimerAccepted: false,
      lastBitcoinDay: null,
      notificationsAsked: false,
    });
    showToast("Disclaimer, Bitcoin day and notification ask reset");
  };
  const handleScreen = (href: Href) => () => router.push(href);

  return (
    <StackScreen eyebrow="Development" title="Dev menu">
      <Section label="Data">
        <SegmentedControl
          onChange={handleDataset}
          segments={DATASETS}
          value={dev.dataset}
        />
        <SegmentedControl
          onChange={handleLatency}
          segments={LATENCIES}
          value={
            LATENCIES.find((each) => Number(each.key) === dev.latency)?.key ??
            "350"
          }
        />
      </Section>

      <Section label="Session">
        <ListGroup>
          <ListRow
            end={
              <Switch
                label="Signed in"
                onChange={handleSignedIn}
                value={account !== null}
              />
            }
            icon={KeyRound}
            label="Signed in"
            sublabel={
              account
                ? `${account.profile.name} · ${account.method}`
                : "Signed out"
            }
          />
          <ListRow
            end={
              <Switch
                label="Created keys, not backed up"
                onChange={handleUnbacked}
                value={account?.method === "created" && !account.backedUp}
              />
            }
            icon={Bug}
            label="Keys not backed up"
            sublabel="Signs in with keys made in the app"
          />
        </ListGroup>
      </Section>

      <Section label="Moments">
        <ListGroup>
          <ListRow
            end={
              <Switch
                label="Force a Bitcoin day"
                onChange={handleBitcoinDay}
                value={dev.forceBitcoinDay}
              />
            }
            icon={PartyPopper}
            label="Force a Bitcoin day"
            sublabel="Plays on the tabs; reset below to see it again"
          />
          <ListRow
            icon={RotateCcw}
            label="Reset first-time moments"
            onPress={handleReset}
            sublabel="Disclaimer, Bitcoin day, notification ask"
          />
        </ListGroup>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          <Button label="Confetti" onPress={handleConfetti} size="sm" />
          <Button
            label="Toast"
            onPress={handleToastSuccess}
            size="sm"
            variant="secondary"
          />
          <Button
            label="XP toast"
            onPress={handleToastXp}
            size="sm"
            variant="secondary"
          />
          <Button
            label="Error toast"
            onPress={handleToastError}
            size="sm"
            variant="danger"
          />
        </View>
      </Section>

      <Section label="Screens">
        <ListGroup>
          {SCREENS.map((screen) => (
            <ListRow
              key={String(screen.href)}
              label={screen.label}
              onPress={handleScreen(screen.href)}
              sublabel={String(screen.href)}
            />
          ))}
        </ListGroup>
      </Section>
    </StackScreen>
  );
}
