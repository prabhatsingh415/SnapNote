import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenProps } from "../../types/uiProp";

export default function Screen({ children, className = "" }: ScreenProps) {
  return (
    <SafeAreaView className={`flex-1 bg-light-bg dark:bg-dark-bg ${className}`}>
      {children}
    </SafeAreaView>
  );
}
