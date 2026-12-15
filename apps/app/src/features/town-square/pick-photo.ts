import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
} from "expo-image-picker";
import type { ImagePickerOptions } from "expo-image-picker";

import type { Photo } from "@/data/types";

/** Every listing photo comes out square, so the cards line up. */
const OPTIONS: ImagePickerOptions = {
  allowsEditing: true,
  aspect: [1, 1],
  mediaTypes: ["images"],
  quality: 0.8,
};

const launch = async (): Promise<Photo | null> => {
  const result = await launchImageLibraryAsync(OPTIONS);
  const asset = result.canceled ? undefined : result.assets[0];
  return asset ? { uri: asset.uri } : null;
};

/**
 * One photo from the library, cropped square; `null` if the person backs
 * out, "denied" if they won't let the app see their photos. The system
 * picker needs no permission on current iOS and Android, so it only asks
 * when the picker refuses to open without one.
 */
export const pickPhoto = async (): Promise<Photo | "denied" | null> => {
  try {
    return await launch();
  } catch {
    const permission = await requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return "denied";
    }
    return launch();
  }
};
