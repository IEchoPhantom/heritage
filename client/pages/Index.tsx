import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  Sparkles,
  ImageIcon,
  Eye,
  Brain,
  MapPin,
  Zap,
  AlertCircle,
} from "lucide-react";
import { HeritageAnalysisResponse } from "@shared/api";
import { cn } from "@/lib/utils";

type UploadState = "idle" | "analyzing" | "error";

export default function Index() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [locationInput, setLocationInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [progress, setProgress] = useState(0);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrorMessage("Please select a valid image file");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage("Image size must be less than 10MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string);
        setUploadState("idle");
        setErrorMessage("");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!uploadedImage) {
      setErrorMessage("Please select an image first");
      return;
    }

    setUploadState("analyzing");
    setProgress(0);
    setErrorMessage("");

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + Math.random() * 30, 90));
      }, 400);

      const response = await fetch("/api/analyze-heritage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: uploadedImage }),
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const data = (await response.json()) as HeritageAnalysisResponse;

      if (!data.success) {
        throw new Error(data.error || "Analysis failed");
      }

      // Navigate to results page with analysis data
      setTimeout(() => {
        navigate("/results", {
          state: {
            analysis: data.analysis,
            imageUrl: uploadedImage,
            nearbyPlaces: data.nearbyPlaces,
          },
        });
      }, 500);
    } catch (error) {
      setUploadState("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to analyze image. Please try again."
      );
      setProgress(0);
    }
  };

  if (uploadState === "analyzing") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center space-y-6 px-4">
          <div className="relative w-32 h-32 mx-auto">
            <svg className="w-full h-full" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#1e293b"
                strokeWidth="2"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="3"
                strokeDasharray={`${
                  Math.PI * 2 * 90 * (progress / 100)
                } ${Math.PI * 2 * 90}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dasharray 0.5s ease" }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f97316" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-amber-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              Analyzing Your Monument
            </h2>
            <p className="text-slate-400 text-lg">{progress.toFixed(0)}% Complete</p>
          </div>

          <div className="space-y-2 max-w-sm mx-auto text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-4 h-4 rounded-full",
                  progress >= 20 ? "bg-green-500" : "bg-slate-600"
                )}
              ></div>
              <span>Extracting visual features</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-4 h-4 rounded-full",
                  progress >= 50 ? "bg-green-500" : "bg-slate-600"
                )}
              ></div>
              <span>AI analysis with Gemini</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  "w-4 h-4 rounded-full",
                  progress >= 80 ? "bg-green-500" : "bg-slate-600"
                )}
              ></div>
              <span>Searching nearby heritage sites</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 sticky top-0 z-50 bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/50">
              <Sparkles className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Heritage Explorer</h1>
              <p className="text-xs text-slate-400">AI-Powered Monument Analysis</p>
            </div>
          </div>
          <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/50">
            Beta
          </Badge>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Upload Area */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Hero Section */}
              <div className="animate-fade-in">
                <h2 className="text-4xl sm:text-5xl font-bold mb-4">
                  <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                    Explore Indian
                  </span>
                  <br />
                  <span className="text-slate-100">Heritage</span>
                </h2>
                <p className="text-lg text-slate-400 max-w-md leading-relaxed">
                  Upload an image of a monument, temple, sculpture, or artifact. Our AI will
                  analyze it using multi-agent reasoning to provide detailed historical and cultural insights.
                </p>
              </div>

              {/* Upload Card */}
              <Card className="border-2 border-dashed border-slate-700 bg-gradient-to-br from-slate-900/50 to-slate-950 hover:border-amber-500/50 transition-all duration-300 animate-slide-up overflow-hidden">
                <CardContent className="p-0">
                  <div
                    className="cursor-pointer p-8 sm:p-12 text-center min-h-[400px] flex flex-col items-center justify-center hover:from-slate-900/70 hover:to-slate-900 transition-all"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />

                    {uploadedImage ? (
                      <div className="w-full space-y-4 animate-fade-in">
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-slate-800 border border-slate-700 group">
                          <img
                            src={uploadedImage}
                            alt="Uploaded monument"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </div>

                        <div className="flex gap-3 pt-4">
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              fileInputRef.current?.click();
                            }}
                            variant="outline"
                            className="flex-1 border-slate-700 text-slate-100 hover:bg-slate-800"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Change Image
                          </Button>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAnalyze();
                            }}
                            className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-semibold shadow-lg shadow-amber-500/50"
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Analyze with AI
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 w-full animate-fade-in">
                        <div className="relative">
                          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center mx-auto border-2 border-amber-500/30">
                            <ImageIcon className="w-12 h-12 text-amber-400" />
                          </div>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-white mb-2">
                            Drop Image here or click to browse
                          </h3>
                          <p className="text-slate-400 mb-2">
                            Supports JPG, PNG, WEBP (Max 10MB)
                          </p>
                          <p className="text-sm text-slate-500">
                            Upload a clear image of an Indian monument, temple, sculpture, or artifact
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Error Message */}
              {errorMessage && uploadState === "error" && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/50 flex gap-3 animate-slide-up">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-red-300 font-medium">Analysis Failed</p>
                    <p className="text-red-200/80 text-sm">{errorMessage}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Features & Location */}
          <div className="space-y-6">
            {/* How It Works */}
            <div className="animate-slide-up" style={{ animationDelay: "100ms" }}>
              <h3 className="text-xl font-bold mb-4 text-slate-100">How It Works</h3>
              <div className="space-y-4">
                <Card className="border-slate-700 bg-slate-900/50 hover:bg-slate-900/70 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
                        <Eye className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-100 text-sm">Visual Analysis</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Extract architectural styles, materials, and iconography
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-700 bg-slate-900/50 hover:bg-slate-900/70 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-100 text-sm">AI Analysis</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Gemini AI powered identification and historical context
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-700 bg-slate-900/50 hover:bg-slate-900/70 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-green-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-100 text-sm">Location Insights</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Discover nearby heritage sites and popular landmarks
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-700 bg-slate-900/50 hover:bg-slate-900/70 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
                        <Zap className="w-5 h-5 text-orange-400" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-100 text-sm">Instant Results</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Get detailed analysis with confidence scores instantly
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Location Input */}
            <Card className="border-slate-700 bg-slate-900/50 animate-slide-up" style={{ animationDelay: "200ms" }}>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-400" />
                  Region/Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <input
                  type="text"
                  placeholder="Enter location or GPS coordinates (optional)"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-slate-700 rounded-lg bg-slate-800 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                />
                <p className="text-xs text-slate-400">
                  💡 Optional: Helps refine monument identification and nearby recommendations
                </p>
              </CardContent>
            </Card>

            {/* Smart Detection */}
            <Card className="border-slate-700 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/30 animate-slide-up" style={{ animationDelay: "300ms" }}>
              <CardContent className="pt-6">
                <p className="text-sm text-slate-200 flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>Smart Detection:</strong> Our system automatically identifies heritage structures
                    using advanced image recognition
                  </span>
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16 bg-slate-950/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-white mb-3">About</h4>
              <p className="text-sm text-slate-400">
                Heritage Explorer helps you discover and understand Indian monuments and cultural artifacts.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Technology</h4>
              <p className="text-sm text-slate-400">
                Powered by Google Gemini AI and SERP for intelligent analysis and search capabilities.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Data</h4>
              <p className="text-sm text-slate-400">
                Heritage information sourced from open databases, museum records, and archaeological records.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-6 text-center text-sm text-slate-400">
            <p>
              © 2024 Heritage Explorer • AI Heritage Analysis Platform • Data sourced from heritage databases
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
