import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const InputSchema = z.object({
  personImage: z.string().min(20).max(15_000_000), // base64 data URL
  garmentImage: z.string().min(20).max(15_000_000),
  garmentType: z.enum(["shirt", "hoodie", "dress", "pants", "jacket", "knit", "blazer"]),
  garmentName: z.string().min(1).max(200),
});

export const generateTryOn = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    if (!LOVABLE_API_KEY) {
      throw new Error("AI is not configured. Please contact support.");
    }

    const prompt =
      `Photorealistic virtual try-on. Take the person in the FIRST image and dress them in the ${data.garmentType} (${data.garmentName}) shown in the SECOND image. ` +
      `Strict requirements: keep the person's face, skin tone, hair, body proportions, pose, and background EXACTLY identical. ` +
      `Replace ONLY the corresponding clothing item with the new ${data.garmentType}, preserving the garment's color, pattern, fabric, and silhouette from the reference image. ` +
      `Match lighting, shadows, and perspective so the garment looks naturally worn. Output a single full-body editorial fashion photograph, sharp and high-resolution.`;

    const callModel = async () => {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-image",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: data.personImage } },
                { type: "image_url", image_url: { url: data.garmentImage } },
              ],
            },
          ],
          modalities: ["image", "text"],
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("[try-on] gateway error", response.status, text);
        if (response.status === 429) throw new Error("Too many requests. Please wait a moment and try again.");
        if (response.status === 402) throw new Error("AI usage limit reached. Add credits in Settings → Workspace → Usage.");
        throw new Error("The AI couldn't generate your look. Please try a different photo.");
      }

      const json = (await response.json()) as {
        choices?: Array<{ message?: { images?: Array<{ image_url?: { url?: string } }>; content?: string } }>;
      };
      return json.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    };

    let url = await callModel();
    if (!url) {
      console.warn("[try-on] empty image on first attempt — retrying once");
      url = await callModel();
    }
    if (!url) {
      throw new Error("The AI couldn't generate a look from this photo. Try a clear, full-body photo on a plain background.");
    }

    return { image: url };
  });
