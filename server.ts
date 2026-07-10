import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Raise payload limit for high-resolution room photos
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

// Lazy initialization of GoogleGenAI client to prevent startup crashes if GEMINI_API_KEY is missing
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing from environment variables. Please configure your API key in the Secrets panel in Settings."
    );
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Room Analysis API route using gemini-3.1-pro-preview
app.post("/api/analyze-room", async (req, res) => {
  try {
    const { image, roomName = "My Room" } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image provided for analysis." });
    }

    // Verify format and extract base64 data
    const matches = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: "Invalid image format. Must be a valid Base64 data URL." });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    const ai = getGeminiClient();

    const textPart = {
      text: `Analyze this photo of a room for organization and decluttering opportunities. 
      Identify the clutter hotspots, estimate a clutter rating from 1 (immaculate) to 10 (extremely cluttered),
      draft a practical, highly encouraging step-by-step decluttering plan divided into three phases: 
      "immediate" (quick wins of 5-30 minutes), "weekend" (larger projects of 1-3 hours), and "longterm" (structural habits or deep cleaning),
      recommend custom storage ideas (including both specific items and their free DIY alternatives like shoe boxes or jars),
      and provide overall layout/style tips to improve spatial flow, light, and aesthetic cleanliness.
      Provide realistic, practical, and highly empathetic feedback.`,
    };

    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: base64Data,
      },
    };

    // Use gemini-3.1-pro-preview for advanced vision & reasoning as instructed
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            roomType: { 
              type: Type.STRING, 
              description: "The identified type of room, e.g., Living Room, Kitchen, Bedroom, Home Office, Closet, Playroom." 
            },
            clutterRating: { 
              type: Type.INTEGER, 
              description: "Clutter rating from 1 (pristine/organized) to 10 (heavily cluttered/disorganized)." 
            },
            summary: { 
              type: Type.STRING, 
              description: "An empathetic, friendly, and non-judgmental summary of the room's current state and its wonderful potential." 
            },
            clutterHotspots: {
              type: Type.ARRAY,
              description: "Areas in the photo that exhibit significant clutter or disorganization.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A unique short slug ID for the hotspot (e.g. hotspot_desk, hotspot_floor)." },
                  name: { type: Type.STRING, description: "Clear title of the hotspot (e.g. Overloaded Desktop, Corner Pile)." },
                  description: { type: Type.STRING, description: "What specifically is causing clutter here and why it catches the eye." },
                  severity: { type: Type.STRING, description: "Severity of disorganization: high, medium, or low." }
                },
                required: ["id", "name", "description", "severity"]
              }
            },
            declutterSteps: {
              type: Type.ARRAY,
              description: "Actionable, ordered tasks to declutter and organize this room.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A unique short slug ID (e.g. step_trash, step_sort_papers)." },
                  title: { type: Type.STRING, description: "Brief title of the task (e.g. Sort Mail Pile, Clear the Chair)." },
                  description: { type: Type.STRING, description: "Detailed, encouraging explanation of how to execute this task." },
                  timeEstimate: { type: Type.STRING, description: "Time to complete, e.g., '10 mins', '45 mins', '2 hours'." },
                  phase: { type: Type.STRING, description: "The phase for this task: 'immediate', 'weekend', or 'longterm'." }
                },
                required: ["id", "title", "description", "timeEstimate", "phase"]
              }
            },
            storageIdeas: {
              type: Type.ARRAY,
              description: "Creative storage recommendations to keep the clutter from returning.",
              items: {
                type: Type.OBJECT,
                properties: {
                  item: { type: Type.STRING, description: "The storage product or method (e.g., Clear stackable shoe boxes)." },
                  purpose: { type: Type.STRING, description: "Why this helps this specific room configuration." },
                  diyAlternative: { type: Type.STRING, description: "A free, clever DIY alternative (e.g., Covered cardboard delivery boxes, cleaned pasta jars)." }
                },
                required: ["item", "purpose", "diyAlternative"]
              }
            },
            layoutTips: {
              type: Type.ARRAY,
              description: "Practical layout, lighting, or aesthetic tips to elevate the look and feel of the room.",
              items: { type: Type.STRING }
            }
          },
          required: [
            "roomType",
            "clutterRating",
            "summary",
            "clutterHotspots",
            "declutterSteps",
            "storageIdeas",
            "layoutTips"
          ]
        },
      },
    });

    if (!response.text) {
      throw new Error("Empty response received from the AI model.");
    }

    const parsedResponse = JSON.parse(response.text.trim());
    return res.json(parsedResponse);

  } catch (error: any) {
    console.error("Room Analysis Error:", error);
    return res.status(500).json({ 
      error: error.message || "An error occurred during room analysis. Please ensure your API key is correct and try again." 
    });
  }
});

// Chat Organizer API route using gemini-3.5-flash for friendly, smart conversation
app.post("/api/chat-organizer", async (req, res) => {
  try {
    const { messages, currentRoomAnalysis } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid or empty messages history provided." });
    }

    const ai = getGeminiClient();

    // Construct history with system instruction and context
    const systemInstruction = `You are "Clutter Care Coach", a supportive, warm, and highly practical professional organizer and space-optimization expert.
Your goal is to help users declutter, organize, and beautify their spaces in an extremely encouraging, friendly, and non-judgmental manner.

Always maintain an optimistic, helpful tone. Break things down into bite-sized, manageable actions so the user doesn't feel overwhelmed.
Suggest cheap, DIY, or easy-to-find storage solutions (like cardboard shoe boxes, storage baskets, glass jars, labels).
Promote healthy habit building (e.g., 'the 5-minute tidy', 'one in, one out', 'never leave a room empty-handed').

${
  currentRoomAnalysis
    ? `You have access to the analysis of the user's current room:
- Room Type: ${currentRoomAnalysis.roomType}
- Clutter Rating: ${currentRoomAnalysis.clutterRating}/10
- Summary of state: ${currentRoomAnalysis.summary}
- Hotspots detected: ${currentRoomAnalysis.clutterHotspots.map((h: any) => `${h.name} (${h.severity} severity): ${h.description}`).join("; ")}
- Recommended action checklist steps: ${currentRoomAnalysis.declutterSteps.map((s: any) => `${s.title} [Phase: ${s.phase}, Time: ${s.timeEstimate}]`).join("; ")}
- Storage ideas recommended: ${currentRoomAnalysis.storageIdeas.map((i: any) => `${i.item} (DIY option: ${i.diyAlternative})`).join("; ")}
- Layout tips recommended: ${currentRoomAnalysis.layoutTips.join("; ")}

Refer to these specific details naturally when the user mentions their room or asks for help with steps, products, or layouts. Be their personalized organization sidekick!`
    : "The user has not uploaded or analyzed a room yet. Encourage them to upload a photo of a messy area or room so you can give them custom recommendations, or offer general decluttering advice to get them started."
}`;

    // Map history to the required @google/genai contents format
    // Contents structure: [{ role: 'user'|'model', parts: [{ text: '...' }] }]
    const contents = messages.map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    // Use gemini-3.5-flash for highly friendly and rapid conversational interactions
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    if (!response.text) {
      throw new Error("Empty response received from the Chat model.");
    }

    return res.json({ text: response.text });

  } catch (error: any) {
    console.error("Chat Organizer Error:", error);
    return res.status(500).json({ 
      error: error.message || "An error occurred during chat conversation." 
    });
  }
});

// Serve Vite frontend
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
