import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import {
  openBrowserAsync,
  WebBrowserPresentationStyle,
} from "expo-web-browser";
import { Linking, Platform } from "react-native";

import { ink } from "@/theme/tokens";

const ignore = () => null;

/** Hands a link to the system, quietly if nothing can open it. */
const openOutside = (url: string) => Linking.openURL(url).catch(ignore);

/** A web page in the in-app browser (a new tab on the web), tinted like the app. */
export const openWeb = (url: string) =>
  openBrowserAsync(url, {
    controlsColor: ink.sun,
    dismissButtonStyle: "close",
    presentationStyle: WebBrowserPresentationStyle.PAGE_SHEET,
    toolbarColor: ink.background,
  }).catch(() => openOutside(url));

/**
 * A PDF where each platform reads it best: the in-app browser on iOS, the
 * system's viewer on Android, a new tab on the web.
 */
export const openPdf = (url: string) =>
  Platform.OS === "android"
    ? Linking.openURL(url).catch(() => openWeb(url))
    : openWeb(url);

/** Opens a link from freehub: an app path like "/invite" in the app, anything else in the browser. */
export function useOpenLink() {
  const router = useRouter();
  return (url: string) => {
    if (url.startsWith("/")) {
      router.push(url as Href);
    } else {
      openWeb(url);
    }
  };
}
