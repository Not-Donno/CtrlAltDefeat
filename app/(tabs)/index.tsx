import { CameraView, useCameraPermissions } from "expo-camera";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { calculateKYCScore, getDecision } from "../../src/ai/kycAI";
import { runOCR } from "../../src/services/ocr";

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;

// Frame is 80% wide, 35% tall, centered
const FRAME_WIDTH = SCREEN_WIDTH * 0.8;
const FRAME_HEIGHT = SCREEN_HEIGHT * 0.35;
const FRAME_X = (SCREEN_WIDTH - FRAME_WIDTH) / 2;
const FRAME_Y = (SCREEN_HEIGHT - FRAME_HEIGHT) / 2;

export default function Index() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const [status, setStatus] = useState("Align document inside frame");
  const [capturing, setCapturing] = useState(false);

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Camera permission required</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleCapture = async () => {
    try {
      if (!cameraRef.current || capturing) return;

      setCapturing(true);
      setStatus("Capturing document...");

      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: true,
      });

      setStatus("Cropping frame...");

      // 📐 Scale factor: photo resolution vs screen size
      const scaleX = photo.width / SCREEN_WIDTH;
      const scaleY = photo.height / SCREEN_HEIGHT;

      const cropped = await manipulateAsync(
        photo.uri,
        [
          {
            crop: {
              originX: FRAME_X * scaleX,
              originY: FRAME_Y * scaleY,
              width: FRAME_WIDTH * scaleX,
              height: FRAME_HEIGHT * scaleY,
            },
          },
        ],
        { compress: 1, format: SaveFormat.JPEG, base64: true },
      );

      setStatus("Running AI analysis...");

      // 🧠 Feed cropped image to OCR
      const text = await runOCR(cropped.base64!);
      const score = calculateKYCScore(text);
      const decision = getDecision(score);

      console.log("📊 SCORE:", score);
      console.log("📋 DECISION:", decision);

      if (decision.approved) {
        setStatus(`${decision.message} Opening preview...`);

        router.push({
          pathname: "/preview",
          params: {
            uri: cropped.uri, // ✅ send cropped URI to preview
            score: String(score),
          },
        });
      } else {
        setStatus(`${decision.message} — Try again`);
      }

      setCapturing(false);
    } catch (err) {
      console.log("ERROR:", err);
      setStatus("Processing failed ❌");
      setCapturing(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        mode="picture"
      />

      <View style={styles.overlay}>
        <Text style={styles.title}>CtrlAltDefeat's KYC AI SCANNER</Text>

        <View style={styles.frame} />

        <Text style={styles.status}>{status}</Text>

        <TouchableOpacity
          style={[styles.captureBtn, capturing && { backgroundColor: "#666" }]}
          onPress={handleCapture}
          disabled={capturing}
        >
          <Text style={styles.captureText}>
            {capturing ? "Processing..." : "Capture Document"}
          </Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          Only high-quality documents will be accepted
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black",
  },
  text: {
    color: "white",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "white",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    position: "absolute",
    top: 70,
    color: "#00e5ff",
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 2,
  },
  frame: {
    width: "80%",
    height: "35%",
    borderWidth: 2,
    borderColor: "#00e5ff",
    borderStyle: "dashed",
    borderRadius: 12,
  },
  status: {
    color: "white",
    marginTop: 20,
    fontSize: 13,
    textAlign: "center",
  },
  captureBtn: {
    position: "absolute",
    bottom: 60,
    backgroundColor: "#00e5ff",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
  },
  captureText: {
    color: "black",
    fontWeight: "600",
  },
  hint: {
    position: "absolute",
    bottom: 20,
    color: "#aaa",
    fontSize: 11,
  },
});
