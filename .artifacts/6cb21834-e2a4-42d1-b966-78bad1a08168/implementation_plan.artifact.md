# Implementation Plan - Enhancing ProphetsStories (Mushaf & Adhan)

This plan covers the requested enhancements for the ProphetsStories app, including Mushaf layout improvements, audio player features (Next/Prev/Seekbar), Adhan/Iqamah sounds, and Azkar notifications.

## User Review Required

> [!IMPORTANT]
> **Adhan/Iqamah Sound:** For the phone to "Adhan" while in the background via notifications, a local audio file (e.g., `adhan.wav`) must be present in the app's assets. Currently, no audio files are found in `assets/`. I will point the code to a placeholder or expect the user to add the file to `assets/audio/`.
>
> **Interactive Notifications:** Standard Expo notifications have limited support for interactive seekbars. I will implement the Next/Prev buttons in the notification, but the seekbar in the notification might not be real-time interactive without specialized native modules (which are not currently in the project).

## Proposed Changes

### [Mushaf Layout & Formatting]

#### [MODIFY] [quran.tsx](file:///E:/ProphetsStories/app/quran.tsx)
- Change the Surah list layout to show the Arabic name and English name side-by-side or in a more compact, well-formatted row.
- Improve the card styling for better readability.

### [Audio Player Enhancements]

#### [MODIFY] [surah/[id].tsx](file:///E:/ProphetsStories/app/surah/[id].tsx)
- **Fix Error:** Import `Slider` from `@react-native-community/slider` (currently used but not imported).
- Ensure the Player Bar is always visible when audio is playing.
- Wire up the Next/Prev buttons to navigate between Surahs.

#### [MODIFY] [audioManager.ts](file:///E:/ProphetsStories/app/audioManager.ts)
- Add logic to track the current playlist (Surahs).
- Implement `playNext()` and `playPrevious()` functions.

### [Adhan, Iqamah & Azkar]

#### [MODIFY] [notificationManager.ts](file:///E:/ProphetsStories/app/notificationManager.ts)
- Refine `scheduleAdhanNotifications` to include sound configuration.
- Ensure `showQuranPlayerNotification` correctly registers action buttons.
- Add a global listener for notification actions (Next, Previous, Play/Pause) to control the `AudioManager`.

#### [MODIFY] [prayer.tsx](file:///E:/ProphetsStories/app/prayer.tsx)
- Ensure Adhan and Iqamah logic correctly triggers sounds and notifications.
- Optimize the periodic check for prayer times.

### [General Fixes & APK Prep]

- Verify `app.json` for correct package naming and permissions (Notifications, Background Audio).
- Check for any other syntax errors or missing imports across the project.

## Verification Plan

### Manual Verification
- **Mushaf Layout:** Open the Quran index and verify the Surah names are side-by-side and well-formatted.
- **Audio Player:** Open a Surah, start playback, and test the Seekbar, Next, and Previous buttons.
- **Notification Player:** Check if the notification appears with working Play/Pause/Next/Prev buttons.
- **Adhan:** Set a test prayer time and verify that a notification (and sound, if assets available) triggers.
- **Azkar:** Verify that periodic Azkar notifications are received.

### Build Check
- Run a simulated build or check for TypeScript/Lint errors to ensure the project is ready for APK generation.
