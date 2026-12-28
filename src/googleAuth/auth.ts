import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { supabase } from "../utils/supabase";

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_WEBCLIENTID,
});

export async function signIn() {
  try {
    console.log("1. Checking Play Services...");

    await GoogleSignin.hasPlayServices();

    console.log("2. Opening Google Sign-In...");

    const response = await GoogleSignin.signIn();

    console.log("3. Google response received:", response);

    if (response.type === "cancelled") {
      console.log("Google Sign-In cancelled");
      return;
    }

    const userData = response.data;

    console.log("4. Google email:", userData.user.email);
    console.log("5. ID Token exists:", !!userData.idToken);

    if (!userData.idToken) {
      console.log("ID Token missing!");
      return;
    }

    console.log("6. Sending ID token to Supabase...");

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: userData.idToken,
    });

    if (error) {
      console.log("Supabase error:", error.message);
      return;
    }

    console.log("7. Supabase login successful!");
    console.log("User:", data.user.email);
    console.log("Session exists:", !!data.session);
  } catch (error: any) {
    console.log("GOOGLE SIGN-IN ERROR");
    console.log("Code:", error.code);
    console.log("Message:", error.message);
    console.log("Full error:", error);
  }
}

export default signIn;
