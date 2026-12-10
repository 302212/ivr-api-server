
import express from "express";
import helmet from "helmet";
import crypto from "node:crypto";

import { askGemini } from "./gemini.js";
import {
  initializeMemory,
  getHistory,
  saveConversation
} from "./conversation.js";
import { createSpeech } from "./text-to-speech.js";
import { uploadAudio } from "./yemot.js";

const app = express();

app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Gemini Yemot IVR Server is running");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.all("/ivr", async (req, res) => {
  try {
    const data = {
      ...req.query,
      ...req.body
    };

    if (data.hangup === "yes") {
      return res.type("text/plain").send("go_to_folder=/2");
    }

    const question = String(
      data.QUESTION || data.question || ""
    ).trim();

    if (!question) {
      return res.type("text/plain").send(
        "read=t-שלום, אנא שאלו את שאלתכם=QUESTION,,voice"
      );
    }

    const callId = String(
      data.ApiCallId ||
      data.ApiPhone ||
      crypto.randomUUID()
    );

    const sessionId = callId;

    const history = await getHistory(sessionId);

    const answer = await askGemini(
      history,
      question
    );

    await saveConversation(
      sessionId,
      history,
      question,
      answer
    );

    const audio = await createSpeech(answer);

    const fileName =
      `answer-${crypto.randomUUID()}.wav`;

    const audioPath = await uploadAudio(
      audio,
      fileName
    );

    const response = [
      `id_list_message=f-${audioPath}`,
      "read=t-אפשר לשאול שאלה נוספת=QUESTION,,voice"
    ].join("&");

    return res.type("text/plain").send(response);

  } catch (error) {
    console.error("IVR error:", error);

    return res.type("text/plain").send(
      "read=t-אירעה תקלה זמנית, אנא נסו שוב=QUESTION,,voice"
    );
  }
});

initializeMemory()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`IVR server listening on ${PORT}`);
    });
  })
  .catch(error => {
    console.error("Startup error:", error);
    process.exit(1);
  });
