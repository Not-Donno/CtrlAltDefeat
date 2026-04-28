export async function runOCR(base64: string) {
  try {
    const formData = new FormData();

    formData.append("base64Image", `data:image/jpeg;base64,${base64}`);

    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");

    const response = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      headers: {
        apikey: "K86427796088957",
      },
      body: formData,
    });

    const data = await response.json();

    const text = data?.ParsedResults?.[0]?.ParsedText || "";

    return text;
  } catch (err) {
    console.log("OCR ERROR:", err);
    return "";
  }
}
