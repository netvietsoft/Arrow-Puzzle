# NextAI Arrow Puzzle — ProGuard / R8 Hardening Rules (API 36 & Play Billing 9.1.0)
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# Google Play Billing v9.1.0
-keep class com.android.vending.billing.** { *; }
-keep class com.android.billingclient.api.** { *; }

# Keep NextAI Engine & Data Models
-keep class com.nextai.technology.arrowpuzzle.engine.** { *; }
-keep class com.nextai.technology.arrowpuzzle.services.** { *; }

# Strip debug/verbose logs in release builds to prevent sensitive log leakage (Device & Network Abuse policy)
-assumenosideeffects class android.util.Log {
    public static int v(...);
    public static int d(...);
    public static int i(...);
}
