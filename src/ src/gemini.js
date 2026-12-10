
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

export async function askGemini(history, question) {
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: [
      ...history.map(item => ({
        role: item.role,
        parts: [{ text: item.content }]
      })),
      {
        role: "user",
        parts: [{ text: question }]
      }
    ],
    config: {
      systemInstruction:
        "אתה עוזר קולי חכם בעברית במערכת טלפונית. " +
        "ענה בעברית ברורה, טבעית, קצרה ונוחה להאזנה. " +
        "אל תשתמש בטבלאות, סימני Markdown או קישורים. " +
        "אם אינך יודע תשובה, אמור זאת בכנות."
    }
  });

  const answer = response.text?.trim();

  if (!answer) {
    throw new Error("Gemini returned an empty answer");
  }

  return answer;
}
