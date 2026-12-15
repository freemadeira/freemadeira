import type { Locale } from "@freemadeira/i18n";
import { useRouter } from "expo-router";
import BadgeCheck from "lucide-react-native/icons/badge-check";
import Heart from "lucide-react-native/icons/heart";
import KeyRound from "lucide-react-native/icons/key-round";
import MessageCircle from "lucide-react-native/icons/message-circle";
import TagIcon from "lucide-react-native/icons/tag";
import Trophy from "lucide-react-native/icons/trophy";
import UserPlus from "lucide-react-native/icons/user-plus";

import { ListGroup, ListRow } from "@/components/list-row";
import { Tag } from "@/components/tag";
import { Text } from "@/components/text";
import { useBundle, useMe } from "@/data/queries";
import { CountBadge, RowEnd, SunDot } from "@/features/personal/row-end";
import { formatNumber } from "@/lib/format";
import { m } from "@/paraglide/messages.js";
import { useSession } from "@/stores/session";
import type { Account } from "@/stores/session";
import { ink } from "@/theme/tokens";

/** What a signed-in person has: points, messages, listings, favourites, keys, invites. */
export function AccountRows({
  account,
  locale,
}: {
  account: Account;
  locale: Locale;
}) {
  const router = useRouter();
  const { data: me } = useMe();
  const favourites = useSession((state) => state.favourites.length);
  const { settings } = useBundle();
  const unread = me?.unreadMessages ?? 0;

  const handlePoints = () => router.push("/points");
  const handleMessages = () => router.push("/messages");
  const handleListings = () => router.push("/my-listings");
  const handleFavourites = () => router.push("/favourites");
  const handleBackup = () => router.push("/backup-keys");
  const handleInvite = () => router.push("/invite");

  return (
    <ListGroup>
      <ListRow
        end={
          <RowEnd>
            <Text tabular tone="muted" variant="callout">
              {`${formatNumber(me?.xp ?? 0, locale)} XP`}
            </Text>
          </RowEnd>
        }
        icon={Trophy}
        label={m.me_points({}, { locale })}
        onPress={handlePoints}
      />
      <ListRow
        end={
          <RowEnd>
            {unread > 0 ? (
              <CountBadge
                count={unread}
                label={m.me_unread({ count: unread }, { locale })}
              />
            ) : null}
          </RowEnd>
        }
        icon={MessageCircle}
        label={m.messages_title({}, { locale })}
        onPress={handleMessages}
      />
      <ListRow
        icon={TagIcon}
        label={m.me_my_listings({}, { locale })}
        onPress={handleListings}
      />
      <ListRow
        end={
          <RowEnd>
            <Text tabular tone="muted" variant="callout">
              {favourites}
            </Text>
          </RowEnd>
        }
        icon={Heart}
        label={m.me_favourites({}, { locale })}
        onPress={handleFavourites}
      />
      {account.method === "created" ? (
        <ListRow
          end={
            <RowEnd>
              {account.backedUp ? (
                <BadgeCheck color={ink.success} size={18} strokeWidth={2} />
              ) : (
                <SunDot />
              )}
            </RowEnd>
          }
          icon={KeyRound}
          label={m.me_backup({}, { locale })}
          onPress={handleBackup}
          sublabel={
            account.backedUp
              ? m.me_backup_done({}, { locale })
              : m.me_backup_todo({}, { locale })
          }
        />
      ) : null}
      <ListRow
        end={
          <RowEnd>
            <Tag
              label={m.common_xp_earned(
                { points: settings.xp.invite },
                { locale }
              )}
              tone="sun"
            />
          </RowEnd>
        }
        icon={UserPlus}
        label={m.me_invite({}, { locale })}
        onPress={handleInvite}
      />
    </ListGroup>
  );
}
