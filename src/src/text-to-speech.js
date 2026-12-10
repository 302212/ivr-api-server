
import textToSpeech from "@google-cloud/text-to-speech";

const credentials = process.env.GOOGLE_CREDENTIALS_JSON
  ? JSON.parse(
      Buffer.from(
        process.env.GOOGLE_CREDENTIALS_JSON,
        "base64"
      ).toString("utf8")
    )
  : undefined;

const client = new textToSpeech.TextToSpeechClient(
  credentials ? { credentials } : {}
);

export async function createSpeech(text) {
  const [response] = await client.synthesizeSpeech({
    input: { text },
    voice: {
      languageCode: "he-IL",
      name: process.env.GOOGLE_VOICE ||
        "he-IL-Chirp3-HD-Orus"
    },
    audioConfig: {
      audioEncoding: "LINEAR16",
      sampleRateHertz: 24000,
      speakingRate: 0.95
    }
  });

  if (!response.audioContent) {
    throw new Error("Google TTS returned no audio");
  }

  return Buffer.from(response.audioContent);
}
