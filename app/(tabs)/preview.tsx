import { useLocalSearchParams } from "expo-router";
import { Image, Text, View } from "react-native";

export default function Preview() {
  const { uri, score } = useLocalSearchParams<{ uri: string; score: string }>();

  return (
    <View style={{ flex: 1, backgroundColor: "black" }}>
      <Text style={{ color: "white", marginTop: 60, textAlign: "center" }}>
        Your Document is Approved!
      </Text>
      <Text style={{ color: "#00e5ff", textAlign: "center", marginTop: 10 }}>
        Score: {score}/100
      </Text>
      <Image
        source={{ uri: uri as string }}
        style={{
          width: "90%",
          height: "70%",
          alignSelf: "center",
          marginTop: 20,
          borderRadius: 12,
        }}
        resizeMode="contain"
      />
    </View>
  );
}
