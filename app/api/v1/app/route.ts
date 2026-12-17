import { publicRoute } from "@/lib/api/handler";
import { env } from "@/lib/env";
import { getSettings } from "@/lib/services/settings";

const APK_URL = "https://github.com/NikhilJairaj26/Crunchly/releases/latest/download/crunchly.apk";

/** What the phone app checks when it opens. */
export const GET = publicRoute(async () => {
  const { minAppVersion, notice, aiEnabled, signupsOpen } = await getSettings();
  return { minAppVersion, notice, aiEnabled, signupsOpen, photosOn: Boolean(env.cloudinary), apkUrl: APK_URL };
});
