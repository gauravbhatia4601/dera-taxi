import { NextRequest, NextResponse } from "next/server";
import { handle, ensureBody } from "@/lib/api-helpers";
import { createVeo3Service, handleVeo3Error, VEO3_MODELS, VEO3_ASPECT_RATIOS } from "@/lib/veo3-api";
import { connectToDatabase } from "@/lib/mongodb";
import { z } from "zod";

// Validation schema for video generation request
const generateVideoSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  imageUrls: z.array(z.string().url()).optional(),
  model: z.enum(['veo3', 'veo3_fast']).default('veo3'),
  aspectRatio: z.enum(['16:9', '9:16', 'Auto']).default('16:9'),
  seeds: z.number().min(10000).max(99999).optional(),
  enableFallback: z.boolean().default(false),
  enableTranslation: z.boolean().default(true),
  watermark: z.string().optional(),
  apiKeyId: z.string().min(1, "API Key ID is required"),
});

export async function POST(request: NextRequest) {
  return handle(request, async ({ body }) => {
    const validatedBody = generateVideoSchema.parse(body);
    
    try {
      const { db } = await connectToDatabase();
      
      // Get API key from database (in real implementation)
      // For now, using environment variable or mock data
      const apiKey = process.env.VEO3_API_KEY;
      if (!apiKey) {
        return NextResponse.json(
          { message: "Veo3 API key not configured" },
          { status: 500 }
        );
      }

      // Create Veo3 service instance
      const veo3Service = createVeo3Service(apiKey);

      // Generate callback URL for status updates
      const callBackUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/videos/callback`;

      // Prepare generation request
      const generateRequest = {
        prompt: validatedBody.prompt,
        imageUrls: validatedBody.imageUrls,
        model: validatedBody.model,
        aspectRatio: validatedBody.aspectRatio,
        seeds: validatedBody.seeds,
        enableFallback: validatedBody.enableFallback,
        enableTranslation: validatedBody.enableTranslation,
        watermark: validatedBody.watermark,
        callBackUrl,
      };

      // Generate video
      const result = await veo3Service.generateVideo(generateRequest);

      // Store video generation task in database
      const videoTask = {
        taskId: result.data.taskId,
        prompt: validatedBody.prompt,
        model: validatedBody.model,
        aspectRatio: validatedBody.aspectRatio,
        status: 'pending',
        imageUrls: validatedBody.imageUrls || [],
        seeds: validatedBody.seeds,
        enableFallback: validatedBody.enableFallback,
        enableTranslation: validatedBody.enableTranslation,
        watermark: validatedBody.watermark,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.collection("video_tasks").insertOne(videoTask);

      return NextResponse.json({
        message: "Video generation started",
        taskId: result.data.taskId,
        status: "pending",
      });

    } catch (error) {
      const veo3Error = handleVeo3Error(error);
      console.error("Video generation error:", veo3Error);
      
      return NextResponse.json(
        { 
          message: veo3Error.message,
          code: veo3Error.code 
        },
        { status: veo3Error.code || 500 }
      );
    }
  });
}

