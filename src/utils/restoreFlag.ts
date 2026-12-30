import AsyncStorage from "@react-native-async-storage/async-storage";

const RESTORE_KEY = "restore_notes";

export const getRestoreFlag = async () => {
  return (await AsyncStorage.getItem(RESTORE_KEY)) === "true";
};

export const setRestoreFlag = async () => {
  await AsyncStorage.setItem(RESTORE_KEY, "true");
};
