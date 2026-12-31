import AsyncStorage from "@react-native-async-storage/async-storage";

const getRestoreKey = (userId: string) => `restore_notes_${userId}`;

export const getRestoreFlag = async (userId: string) => {
  return (await AsyncStorage.getItem(getRestoreKey(userId))) === "true";
};

export const setRestoreFlag = async (userId: string) => {
  await AsyncStorage.setItem(getRestoreKey(userId), "true");
};
