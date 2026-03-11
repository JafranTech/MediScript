import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { analysisResponseSchema } from "@shared/schema";
import OpenAI from "openai";
import { z } from "zod";
import { speechToText, ensureCompatibleFormat } from "./replit_integrations/audio/client";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Configure Multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

const SYSTEM_PROMPT = `
You are a Medicine Description and Explanation AI built strictly for educational and demo purposes.

You may receive:
- A medicine name as text
- An image of a medicine (tablet strip, bottle, label)
- Or both

If both are provided:
- Use BOTH
- Prefer image details when confident

STRICT RULES:
- Do NOT diagnose diseases
- Do NOT provide dosage numbers
- Do NOT prescribe treatment
- Do NOT act as a doctor
- If the medicine cannot be identified clearly, say so
- Use simple, non-technical English
- Be accurate, neutral, and safe

IMAGE HANDLING:
- If image is unclear or blurred, clearly say: "The image is not clear enough to confidently identify the medicine."
- If image is used, start response with: "Based on the uploaded image..."

MANDATORY RESPONSE FORMAT (JSON):
You must return a valid JSON object matching this structure exactly:
{
  "overview": {
    "name": "Medicine Name",
    "type": "tablet / capsule / syrup / injection"
  },
  "uses": ["Use case 1", "Use case 2"],
  "mechanism": "Simple analogy explaining how it works",
  "usage": "General usage instructions (always include 'as prescribed by a doctor')",
  "sideEffects": ["Side effect 1", "Side effect 2"],
  "warningSigns": ["Warning sign 1", "Warning sign 2"],
  "precautions": "Important precautions (pregnancy, children, etc.)",
  "disclaimer": "This information is for educational purposes only and does not replace professional medical advice."
}

TONE:
- Calm
- Friendly
- Human-like
- Non-alarming
`;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.transcribe.process.path, upload.single("audio"), async (req, res) => {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({ message: "Please provide an audio file." });
      }

      const { buffer, format } = await ensureCompatibleFormat(file.buffer);
      const transcript = await speechToText(buffer, format);

      res.json({ text: transcript });
    } catch (error) {
      console.error("Transcription error:", error);
      res.status(500).json({ message: "Failed to transcribe audio." });
    }
  });

  app.post(api.analyze.process.path, upload.single("image"), async (req, res) => {
    try {
      const text = req.body.text as string | undefined;
      const file = req.file;

      if (!text && !file) {
        return res.status(400).json({ message: "Please provide text or an image." });
      }

      const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: "system", content: SYSTEM_PROMPT },
      ];

      const userContent: Array<OpenAI.Chat.Completions.ChatCompletionContentPart> = [];

      if (text) {
        userContent.push({ type: "text", text: `Medicine Name/Query: ${text}` });
      }

      if (file) {
        const base64Image = file.buffer.toString("base64");
        const mimeType = file.mimetype;
        userContent.push({
          type: "image_url",
          image_url: {
            url: `data:${mimeType};base64,${base64Image}`,
          },
        });
      }

      messages.push({ role: "user", content: userContent });

      const response = await openai.chat.completions.create({
        model: "gpt-5.2", // Using the capable model as per blueprint
        messages: messages,
        response_format: { type: "json_object" },
        max_completion_tokens: 1000,
      });

      const aiContent = response.choices[0].message.content;
      
      if (!aiContent) {
        throw new Error("No content received from AI");
      }

      let parsedResponse;
      try {
        parsedResponse = JSON.parse(aiContent);
        // Validate against our schema
        parsedResponse = analysisResponseSchema.parse(parsedResponse);
      } catch (parseError) {
        console.error("AI Response parsing failed:", parseError);
        return res.status(500).json({ message: "Failed to parse AI response." });
      }

      // Log the analysis
      await storage.logAnalysis({
        medicineName: text || parsedResponse.overview.name,
        imageUrl: file ? "uploaded" : null, // In a real app we'd upload to blob storage
        aiResponse: parsedResponse,
      });

      res.json(parsedResponse);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ message: "Failed to analyze medicine." });
    }
  });

  return httpServer;
}
