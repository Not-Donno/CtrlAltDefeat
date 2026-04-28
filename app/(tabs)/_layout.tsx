import { Tabs } from "expo-router";
import "../../global.css";
export default function TabLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: "Camera" }} />
      <Tabs.Screen name="preview" options={{ title: "Preview" }} />
    </Tabs>
  );
}
