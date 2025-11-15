/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * Heritage analysis response from Gemini
 */
export interface MonumentAnalysis {
  name: string;
  period: string;
  description: string;
  confidence: number;
  architecture: string;
  historicalSignificance: string;
  relatedSites: string[];
  visualDetails?: string;
  resembles?: string[];
  materials?: string[];
  sculptureDetails?: string;
}

/**
 * Response from heritage analysis endpoint
 */
export interface HeritageAnalysisResponse {
  success: boolean;
  analysis: MonumentAnalysis | null;
  nearbyPlaces: NearbyPlace[];
  visualAnalysis?: string;
  error?: string;
}

/**
 * Nearby heritage places with images
 */
export interface NearbyPlace {
  name: string;
  distance: string;
  type: string;
  description?: string;
  imageUrl?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  similarity?: string;
  architecturalFeatures?: string[];
}
