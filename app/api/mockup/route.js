import { GoogleGenAI } from "@google/genai";
import fs from "node:fs";
import path from "node:path";
import { supabaseAdmin } from "../../../lib/supabase.js";

export const runtime = "nodejs";

// Bundled into the repo — the exact reference photo that was validated
// locally: white fabric border, stitched edge, sofa/living-room setting
// with nearby objects for scale.
const REFERENCE_PATH = path.join(process.cwd(), "assets", "reference.png");

function buildPrompt(sizeLabel, trimColor) {
  return `
You are given two images.

Image 1 is a photo of a pet. Preserve this animal exactly as shown —
identical fur pattern, markings, colours, pose, and facial detail. Do not
regenerate, restyle, or reinterpret the animal in any way.

Image 2 is a full style reference — both the pillow construction and the
room it sits in. Match image 2 closely: the same kind of sofa and living
room setting, the same warm natural daylight, the same framing (pillow
resting against the sofa back, arm of sofa visible in frame). Also match
its pillow construction exactly — the printed photo centred, the
${trimColor} fabric border of consistent width around it, the topstitched
edge, the soft puffy thickness.

Using image 1's animal and image 2's room and construction style, produce a
die-cut photo pillow, ${sizeLabel} across its longest side, sitting in that
same kind of living room.

Scale is the main job of this image — it needs to genuinely read as
${sizeLabel}, not as a small decorative object:
- Show the pillow resting against the arm or back of the sofa, so its size
  relative to the sofa's own proportions is a visible, honest cue.
- Include one small everyday object near the pillow with a well-known
  real-world size — for example a throw blanket fold, a coffee mug, a
  paperback book, or a houseplant leaf — positioned close enough that its
  size can be judged by comparison against the pillow.
- Keep the camera close enough that the pillow is clearly the subject, not
  lost in a wide room shot, while still keeping the sofa arm or edge
  visible for scale.

The animal's actual appearance must come from image 1 only and remain
completely unchanged. Photorealistic, warm natural lighting, no text, no
logos.
`.trim();
}

export async function POST(request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return new Response("Server is missing GEMINI_API_KEY", { status: 500 });
    }

    const form = await request.formData();
    const photo = form.get("photo");
    const size = form.get("size") || "55cm";

    if (!photo) {
      console.error("[mockup] no photo field in form data");
      return new Response("No photo uploaded", { status: 400 });
    }

    const photoBuffer = Buffer.from(await photo.arrayBuffer());

    // Diagnostics — visible in Vercel's Logs tab for this project.
    // A near-zero size here means the upload itself is broken upstream,
    // before Gemini is ever involved.
    console.log("[mockup] received photo", {
      name: photo.name,
      type: photo.type,
      sizeBytes: photoBuffer.length,
      size,
    });

    if (photoBuffer.length < 1000) {
      console.error("[mockup] photo buffer suspiciously small, rejecting", photoBuffer.length);
      return new Response(
        `Upload looks empty or corrupted (${photoBuffer.length} bytes). Try a different photo.`,
        { status: 400 }
      );
    }

    const input = [
      { type: "image", mime_type: photo.type || "image/jpeg", data: photoBuffer.toString("base64") },
    ];

    const hasReference = fs.existsSync(REFERENCE_PATH);
    console.log("[mockup] reference image found:", hasReference, REFERENCE_PATH);

    if (hasReference) {
      input.push({
        type: "image",
        mime_type: "image/png",
        data: fs.readFileSync(REFERENCE_PATH).toString("base64"),
      });
    }

    input.push({ type: "text", text: buildPrompt(size, "white") });

    const ai = new GoogleGenAI({});
    const interaction = await ai.interactions.create({
      model: "gemini-3.1-flash-image",
      input,
      response_format: { type: "image", aspect_ratio: "4:5", image_size: "2K" },
    });

    let imageBuffer = null;
    let modelText = "";
    for (const step of interaction.steps) {
      if (step.type === "model_output") {
        for (const block of step.content) {
          if (block.type === "image") {
            imageBuffer = Buffer.from(block.data, "base64");
          }
          if (block.type === "text") {
            modelText += block.text;
          }
        }
      }
    }

    if (modelText) {
      // If Gemini explains itself instead of returning an image (safety
      // block, couldn't parse the photo, etc.), that explanation is the
      // actual bug report — log it so it's not silently lost.
      console.log("[mockup] model text response:", modelText);
    }

    if (!imageBuffer) {
      return new Response(
        modelText
          ? `Gemini did not return an image. It said: ${modelText}`
          : "Gemini did not return an image, and gave no explanation.",
        { status: 502 }
      );
    }

    // Store it so the preview survives past this one request — needed for
    // the WhatsApp approval step, and for order records later.
    const supabase = supabaseAdmin();
    const filename = `mockup-${Date.now()}.png`;
    const { error: uploadError } = await supabase.storage
      .from("mockups")
      .upload(filename, imageBuffer, { contentType: "image/png" });

    if (uploadError) {
      return new Response(`Storage error: ${uploadError.message}`, { status: 500 });
    }

    const { data: urlData } = supabase.storage.from("mockups").getPublicUrl(filename);

    return Response.json({ mockupUrl: urlData.publicUrl });
  } catch (err) {
    console.error(err);
    return new Response(err.message || "Something went wrong", { status: 500 });
  }
}
