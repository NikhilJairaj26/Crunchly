# CrunchLy for Android and iOS

The phone app, built with Expo. It talks to the same API as the website, so recipes, notes, questions and messages are shared.

## Run it on your phone

```
cd mobile
npm install
npm start
```

Scan the code with Expo Go. The app uses the live site. To use a site running on your PC instead, copy `.env.example` to `.env` and put its address there.

## Files shared with the website

`src/shared` is a copy of files in the website's `lib/`. Don't edit it. Change the original, then run `npm run sync-shared`.

## Set up releases (once)

1. Log in to Expo, link this folder to a project and switch on updates. This adds a project id and an update address to `app.json`. Commit the change.
   ```
   npx eas-cli login
   npx eas-cli init
   npx eas-cli update:configure
   ```
2. Build once by hand, so Expo can make the signing key and keep it. Answer yes when it offers to make a keystore.
   ```
   npx eas-cli build --platform android --profile production
   ```
3. Make a token at expo.dev, under Account settings, Access tokens. Save it in the GitHub repository as a secret named `EXPO_TOKEN` (Settings, Secrets and variables, Actions).

Every APK has to be signed with the same key, or phones refuse to install the new one over the old one. Expo keeps the key. You can download a copy with `npx eas-cli credentials`.

## Release a new version

The version number lives in one place: `version` in `app.json`.

1. Change it, for example to `1.2.0`, commit and push.
2. Tag that commit and push the tag.
   ```
   git tag v1.2.0
   git push origin v1.2.0
   ```

GitHub builds the app and puts it on a release as `crunchly.apk`. The link to the newest one never changes:
https://github.com/NikhilJairaj26/Crunchly/releases/latest/download/crunchly.apk

## Send a small change without a new APK

Push to `rework`. If only screens and code changed since the last release, phones download the change in the background, use it the next time the app opens, and say "Updated".

If you added a package or changed `app.json`, `eas.json` or the icons, nothing is sent, because an old app can't run the new code. Release a new version instead.

## Make people update

In the admin panel, under Settings, set the oldest app version that still works. Anyone on an older one sees a screen with a button to download the new APK.

## Checks

Each push that touches the app builds it and walks through it on a small Android phone, using a copy of the site with demo data. The steps are in `.maestro/`, and the screenshots are attached to the "App check" run on GitHub.
