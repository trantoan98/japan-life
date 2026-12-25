# JAPAN LIFE — ProGuard / R8 keep rules for Capacitor Android

-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,JavascriptInterface

# Capacitor core bridge and plugins
-keep public class * extends com.getcapacitor.Plugin {
    public <methods>;
}
-keep public class com.getcapacitor.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod public *;
}

# AndroidX WebKit & SplashScreen
-keep class androidx.webkit.** { *; }
-keep class androidx.core.splashscreen.** { *; }

# Keep MainActivity
-keep class jp.japanlife.app.MainActivity { *; }
