import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { supabase } from "../utils/supabase";

GoogleSignin.configure({
  webClientId: process.env.EXPO_PUBLIC_WEBCLIENTID,
});

export async function signIn() {
  try {
    await GoogleSignin.hasPlayServices();

    const response = await GoogleSignin.signIn();

    if (response.type === "cancelled") {
      return false;
    }

    const userData = response.data;

    if (!userData.idToken) {
      throw new Error("Google ID token not found.");
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: userData.idToken,
    });

    if (error) {
      throw error;
    }
  } catch {
    throw new Error("Google authentication failed.");
  }
}

export default signIn;
