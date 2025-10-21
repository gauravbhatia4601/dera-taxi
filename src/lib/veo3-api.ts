// Veo3 API Integration Service
// Based on https://docs.kie.ai/veo3-api/generate-veo-3-video

export interface Veo3GenerateRequest {
  prompt: string;
  imageUrls?: string[];
  model?: 'veo3' | 'veo3_fast';
  aspectRatio?: '16:9' | '9:16' | 'Auto';
  seeds?: number;
  callBackUrl?: string;
  enableFallback?: boolean;
  enableTranslation?: boolean;
  watermark?: string;
}

export interface Veo3GenerateResponse {
  code: number;
  msg: string;
  data: {
    taskId: string;
  };
}

export interface Veo3VideoDetails {
  code: number;
  msg: string;
  data: {
    taskId: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    videoUrl?: string;
    thumbnailUrl?: string;
    duration?: number;
    createdAt: string;
    completedAt?: string;
  };
}

export class Veo3ApiService {
  private baseUrl = 'https://api.kie.ai/api/v1';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Veo3 API Error: ${response.status} - ${errorData.msg || response.statusText}`);
    }

    return response.json();
  }

  /**
   * Generate a new video using Veo3 API
   * @param request - Video generation parameters
   * @returns Promise with task ID
   */
  async generateVideo(request: Veo3GenerateRequest): Promise<Veo3GenerateResponse> {
    // Validate seeds range if provided
    if (request.seeds && (request.seeds < 10000 || request.seeds > 99999)) {
      throw new Error('Seeds must be between 10000 and 99999');
    }

    // Set defaults
    const payload = {
      model: 'veo3',
      aspectRatio: '16:9',
      enableFallback: false,
      enableTranslation: true,
      ...request,
    };

    return this.makeRequest<Veo3GenerateResponse>('/veo/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  /**
   * Get video generation details by task ID
   * @param taskId - Task ID from generate request
   * @returns Promise with video details
   */
  async getVideoDetails(taskId: string): Promise<Veo3VideoDetails> {
    return this.makeRequest<Veo3VideoDetails>(`/veo/details/${taskId}`);
  }

  /**
   * Get 1080P video URL (only for 16:9 aspect ratio)
   * @param taskId - Task ID from generate request
   * @returns Promise with 1080P video URL
   */
  async get1080PVideo(taskId: string): Promise<{ videoUrl: string }> {
    return this.makeRequest<{ videoUrl: string }>(`/veo/1080p/${taskId}`);
  }

  /**
   * Poll for video completion
   * @param taskId - Task ID to monitor
   * @param maxAttempts - Maximum polling attempts (default: 60)
   * @param intervalMs - Polling interval in milliseconds (default: 5000)
   * @returns Promise with completed video details
   */
  async pollForCompletion(
    taskId: string, 
    maxAttempts: number = 60, 
    intervalMs: number = 5000
  ): Promise<Veo3VideoDetails> {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const details = await this.getVideoDetails(taskId);
      
      if (details.data.status === 'completed' || details.data.status === 'failed') {
        return details;
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    throw new Error(`Video generation timeout after ${maxAttempts} attempts`);
  }
}

// Utility function to create Veo3 service instance
export function createVeo3Service(apiKey: string): Veo3ApiService {
  if (!apiKey) {
    throw new Error('Veo3 API key is required');
  }
  return new Veo3ApiService(apiKey);
}

// Error handling utilities
export class Veo3Error extends Error {
  constructor(
    message: string,
    public code?: number,
    public originalError?: any
  ) {
    super(message);
    this.name = 'Veo3Error';
  }
}

export function handleVeo3Error(error: any): Veo3Error {
  if (error instanceof Veo3Error) {
    return error;
  }

  // Handle specific Veo3 API errors
  const message = error.message || 'Unknown Veo3 API error';
  const code = error.code || error.status || 500;

  switch (code) {
    case 401:
      return new Veo3Error('Invalid API key or unauthorized access', 401, error);
    case 402:
      return new Veo3Error('Insufficient credits for video generation', 402, error);
    case 422:
      return new Veo3Error('Request validation failed or content policy violation', 422, error);
    case 429:
      return new Veo3Error('Rate limit exceeded', 429, error);
    case 455:
      return new Veo3Error('Veo3 service is under maintenance', 455, error);
    case 501:
      return new Veo3Error('Video generation failed', 501, error);
    default:
      return new Veo3Error(message, code, error);
  }
}

// Constants for video generation
export const VEO3_MODELS = {
  QUALITY: 'veo3' as const,
  FAST: 'veo3_fast' as const,
} as const;

export const VEO3_ASPECT_RATIOS = {
  LANDSCAPE: '16:9' as const,
  PORTRAIT: '9:16' as const,
  AUTO: 'Auto' as const,
} as const;

export const VEO3_SEEDS_RANGE = {
  MIN: 10000,
  MAX: 99999,
} as const;

