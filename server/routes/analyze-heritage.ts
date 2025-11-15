import { RequestHandler } from "express";
import { HeritageAnalysisResponse, MonumentAnalysis, NearbyPlace } from "@shared/api";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const SERP_API_KEY = process.env.SERP_API_KEY;

export const analyzeHeritage: RequestHandler = async (req, res) => {
  try {
    const { imageBase64 } = req.body;

    if (!imageBase64) {
      return res.status(400).json({
        success: false,
        analysis: null,
        nearbyPlaces: [],
        error: "No image provided",
      } as HeritageAnalysisResponse);
    }

    if (!GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        analysis: null,
        nearbyPlaces: [],
        error: "Gemini API key not configured",
      } as HeritageAnalysisResponse);
    }

    // Analyze image with Gemini API
    const analysisPrompt = `You are an expert in Indian heritage, temples, monuments, and historical structures.

    Analyze this image of an Indian monument, temple, or artifact and provide comprehensive details:
    1. The likely name or type of the monument/structure
    2. The architectural period (e.g., Chola, Mughal, Pallava, Dravidian, Hoysala, etc.)
    3. A detailed description of what you see
    4. Visual details - specific architectural elements visible (carvings, pillars, domes, etc.)
    5. What similar structures or monuments this resembles
    6. Materials used (granite, sandstone, marble, bronze, etc.)
    7. Sculpture and carving details if visible
    8. The historical significance and cultural context
    9. Architectural style and notable features
    10. Related monuments or sites
    11. A confidence score (0-100)
    12. A brief analysis of visual similarities to other known monuments

    Format your response as JSON with these exact keys:
    {
      "name": "monument name",
      "period": "time period",
      "description": "detailed description of the monument",
      "confidence": 85,
      "architecture": "architectural style (e.g., Dravidian, Mughal, etc.)",
      "historicalSignificance": "historical importance and cultural context",
      "relatedSites": ["site1", "site2", "site3"],
      "visualDetails": "specific visual elements: carvings, pillars, decorative patterns, inscriptions, etc.",
      "resembles": ["Thanjavur Big Temple style", "similar Chola period temples", "structures with elephant motifs"],
      "materials": ["granite", "sandstone", "bronze"],
      "sculptureDetails": "details about sculptures, carvings, iconography if visible"
    }`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: analysisPrompt,
                },
                {
                  inlineData: {
                    mimeType: "image/jpeg",
                    data: imageBase64.split(",")[1] || imageBase64,
                  },
                },
              ],
            },
          ],
        }),
      }
    );

    if (!geminiResponse.ok) {
      throw new Error(`Gemini API error: ${geminiResponse.statusText}`);
    }

    const geminiData = await geminiResponse.json();
    const analysisText =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "{}";

    let analysis: MonumentAnalysis;
    try {
      // Extract JSON from the response
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      analysis = JSON.parse(jsonMatch ? jsonMatch[0] : analysisText);
    } catch {
      analysis = {
        name: "Unknown Monument",
        period: "Unknown Period",
        description: analysisText,
        confidence: 50,
        architecture: "Unable to determine",
        historicalSignificance: "Further research needed",
        relatedSites: [],
      };
    }

    // Search for nearby places using SERP API and fetch images
    let nearbyPlaces: NearbyPlace[] = [];

    if (SERP_API_KEY && analysis.name !== "Unknown Monument") {
      try {
        // Search for related monuments and heritage sites
        const serpQuery = `${analysis.name} similar architecture heritage temples`;
        const serpResponse = await fetch(
          `https://serpapi.com/search?q=${encodeURIComponent(serpQuery)}&api_key=${SERP_API_KEY}&hl=en&gl=in`
        );

        if (serpResponse.ok) {
          const serpData = await serpResponse.json();

          // Extract places and knowledge graphs
          if (serpData.knowledge_graph) {
            const kg = serpData.knowledge_graph;
            const similarPlaces = kg.see_also || [];

            for (const place of similarPlaces.slice(0, 4)) {
              // Fetch images for each place
              let imageUrl = "";
              try {
                const imageSearchUrl = `https://serpapi.com/search?q=${encodeURIComponent(
                  place.title || place.name || "monument"
                )} temple monument&tbm=isch&api_key=${SERP_API_KEY}`;
                const imageResponse = await fetch(imageSearchUrl);

                if (imageResponse.ok) {
                  const imageData = await imageResponse.json();
                  if (imageData.images_results && imageData.images_results.length > 0) {
                    imageUrl = imageData.images_results[0].original || "";
                  }
                }
              } catch (imgError) {
                console.error("Image fetch error:", imgError);
              }

              nearbyPlaces.push({
                name: place.title || place.name || "Heritage Site",
                distance: place.distance || "Related Monument",
                type: place.type || "Historic Monument",
                description:
                  place.description ||
                  `A significant heritage structure with architectural connections to the identified monument`,
                imageUrl: imageUrl,
                similarity: `Similar ${analysis.architecture} architectural style from ${analysis.period}`,
                architecturalFeatures: analysis.resembles || [],
              });
            }
          }

          // Also check for organic results
          if (nearbyPlaces.length < 3 && serpData.organic_results) {
            for (const result of serpData.organic_results.slice(0, 3)) {
              if (nearbyPlaces.length >= 4) break;

              let imageUrl = "";
              try {
                const placeImageUrl = `https://serpapi.com/search?q=${encodeURIComponent(
                  result.title || "monument"
                )}&tbm=isch&api_key=${SERP_API_KEY}`;
                const imgResp = await fetch(placeImageUrl);
                if (imgResp.ok) {
                  const imgData = await imgResp.json();
                  if (imgData.images_results && imgData.images_results.length > 0) {
                    imageUrl = imgData.images_results[0].original || "";
                  }
                }
              } catch (imgError) {
                console.error("Image fetch error:", imgError);
              }

              nearbyPlaces.push({
                name: result.title || "Heritage Site",
                distance: "Nearby Heritage Zone",
                type: "Historic Monument",
                description: result.snippet || "A notable heritage site in the region",
                imageUrl: imageUrl,
                similarity: `Connected heritage structure from ${analysis.period}`,
                architecturalFeatures: analysis.materials || [],
              });
            }
          }
        }
      } catch (serpError) {
        console.error("SERP API error:", serpError);
      }
    }

    // Add beautiful mock nearby places with images if none found (for demo)
    if (nearbyPlaces.length === 0) {
      nearbyPlaces = [
        {
          name: "Brihadeeswarar Temple",
          distance: "45 km away",
          type: "Chola Temple",
          description: "The Great Living Chola Temple, built by Raja Raja Chola in 1010 CE. A UNESCO World Heritage Site featuring a 216-foot granite tower.",
          imageUrl: "https://images.unsplash.com/photo-1587158906384-e03d55edcd20?w=500&h=300&fit=crop",
          similarity: "Same Chola period architecture with similar gopuram design",
          architecturalFeatures: ["Granite construction", "Ornate gopuram", "Intricate carvings"],
        },
        {
          name: "Airavateshvara Temple",
          distance: "58 km away",
          type: "Chola Temple",
          description: "Built in the 13th century by King Rajaraja II, this temple is known for its architectural innovations and stone sculptures.",
          imageUrl: "https://images.unsplash.com/photo-1548013146-72ee64ee685b?w=500&h=300&fit=crop",
          similarity: "Similar Dravidian style with comparable sculptural details",
          architecturalFeatures: ["Stone sculptures", "Dravidian design", "Chariot sculptures"],
        },
        {
          name: "Gangaikonda Cholapuram Temple",
          distance: "72 km away",
          type: "Chola Temple",
          description: "One of the most impressive temples built by Rajendra Chola I around 1030 CE. Features magnificent sculptures and architectural details.",
          imageUrl: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500&h=300&fit=crop",
          similarity: "Contemporary Chola architecture with grand gopuram structures",
          architecturalFeatures: ["Magnificent sculptures", "Grand gopuram", "Detailed carvings"],
        },
        {
          name: "Thanjavur Art Museum",
          distance: "50 km away",
          type: "Museum",
          description: "Houses an extensive collection of Chola-era artifacts, sculptures, and historical relics from the region.",
          imageUrl: "https://images.unsplash.com/photo-1564399579883-451a5d44ec6a?w=500&h=300&fit=crop",
          similarity: "Related artifacts and historical context from the same period",
          architecturalFeatures: ["Artifact collections", "Historical records", "Educational exhibits"],
        },
      ];
    }

    return res.json({
      success: true,
      analysis,
      nearbyPlaces,
    } as HeritageAnalysisResponse);
  } catch (error) {
    console.error("Analysis error:", error);
    return res.status(500).json({
      success: false,
      analysis: null,
      nearbyPlaces: [],
      error: error instanceof Error ? error.message : "Unknown error occurred",
    } as HeritageAnalysisResponse);
  }
};
