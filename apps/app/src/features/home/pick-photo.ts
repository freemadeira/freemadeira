import { launchImageLibraryAsync } from "expo-image-picker";

/**
 * One photo from the library, cropped in the system's editor. The system
 * picker needs no permission; `null` when the person backs out.
 */
export async function pickPhoto(
  aspect: [number, number] = [4, 3]
): Promise<{ uri: string } | null> {
  const result = await launchImageLibraryAsync({
    allowsEditing: true,
    aspect,
    mediaTypes: ["images"],
    quality: 0.8,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  return asset ? { uri: asset.uri } : null;
}
