# 📱 Skintel APK Build Guide
## Complete Step-by-Step Instructions

---

## ✅ What You Already Have
- Android Studio installed
- Java 17 installed  
- Android SDK at `C:\Users\justi\AppData\Local\Android\Sdk`
- Capacitor packages installed (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`)
- You're in your project folder: `C:\Users\justi\OneDrive\Desktop\Skintel ipapasa\Skintel`

---

## 🚀 STEP 1 — Copy This Project Into Your Folder

Replace everything in your current `Skintel` folder with the contents of this zip.
(Keep your `node_modules` folder if it already exists to save time.)

---

## 🚀 STEP 2 — Install All Dependencies

In PowerShell, from inside your Skintel folder:

```powershell
npm install
```

This installs React, Tailwind CSS, Vite, lucide-react, motion, and Capacitor.

---

## 🚀 STEP 3 — Build the Web App

```powershell
npm run build
```

This creates a `dist/` folder with the compiled app.
✅ You should see: `dist/index.html`, `dist/assets/...`

---

## 🚀 STEP 4 — Initialize Capacitor (only do this once)

```powershell
npx cap init
```

When prompted:
- **App name:** `Skintel`
- **App ID:** `app.skintel.mobile`
- **Web dir:** `dist`

---

## 🚀 STEP 5 — Add Android Platform

```powershell
npx cap add android
```

This creates an `android/` folder in your project.

---

## 🚀 STEP 6 — Sync Web Files to Android

```powershell
npx cap sync android
```

Run this **every time** you rebuild with `npm run build`.

---

## 🚀 STEP 7 — Open in Android Studio

```powershell
npx cap open android
```

Android Studio will open your project.

---

## 🚀 STEP 8 — Build the APK in Android Studio

1. Wait for Gradle to finish syncing (bottom status bar)
2. Go to menu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
3. Wait for the build to complete (1-3 minutes)
4. Click **"locate"** in the notification that appears

Your APK will be at:
```
android\app\build\outputs\apk\debug\app-debug.apk
```

---

## 📲 STEP 9 — Install on Your Phone

**Option A — Direct USB:**
1. Enable **Developer Options** on your phone
2. Enable **USB Debugging**
3. Connect via USB
4. Run: `adb install android\app\build\outputs\apk\debug\app-debug.apk`

**Option B — File Transfer:**
1. Copy `app-debug.apk` to your phone
2. Open it from your file manager
3. Allow "Install from unknown sources" when prompted

---

## 🔧 If You Hit Issues

### "SDK not found" error:
```powershell
$env:ANDROID_HOME = "C:\Users\justi\AppData\Local\Android\Sdk"
$env:PATH += ";C:\Users\justi\AppData\Local\Android\Sdk\platform-tools"
```

### Gradle sync fails in Android Studio:
- Go to **File → Invalidate Caches → Invalidate and Restart**

### Build fails with Java error:
- In Android Studio: **File → Project Structure → SDK Location**
- Make sure JDK is set to your Java 17 installation

---

## 📝 Summary of All Commands (in order)

```powershell
npm install
npm run build
npx cap init          # only once
npx cap add android   # only once
npx cap sync android
npx cap open android
# Then build APK from Android Studio menu
```

For future updates (when you change code):
```powershell
npm run build
npx cap sync android
# Rebuild APK in Android Studio
```

---

## 🎉 Done!
Your Skintel app will be installed and running on your Android phone.
