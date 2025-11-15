import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  MapPin,
  ArrowLeft,
  Sparkles,
  Clock,
  Building2,
  Award,
  ChevronDown,
  MapPinIcon,
} from "lucide-react";
import { HeritageAnalysisResponse, MonumentAnalysis } from "@shared/api";
import { cn } from "@/lib/utils";

interface LocationState {
  analysis?: MonumentAnalysis;
  imageUrl?: string;
  nearbyPlaces?: any[];
}

export default function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;

  const [analysis, setAnalysis] = useState<MonumentAnalysis | null>(state?.analysis || null);
  const [imageUrl, setImageUrl] = useState<string | null>(state?.imageUrl || null);
  const [nearbyPlaces, setNearbyPlaces] = useState(state?.nearbyPlaces || []);
  const [expandedPlaces, setExpandedPlaces] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!state?.imageUrl || !state?.analysis) {
      navigate("/");
    }
  }, [state, navigate]);

  const togglePlaceExpand = (idx: number) => {
    const newExpanded = new Set(expandedPlaces);
    if (newExpanded.has(idx)) {
      newExpanded.delete(idx);
    } else {
      newExpanded.add(idx);
    }
    setExpandedPlaces(newExpanded);
  };

  if (!analysis || !imageUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin inline-block">
            <Sparkles className="w-8 h-8 text-amber-400" />
          </div>
          <p className="mt-4 text-slate-300">Loading analysis...</p>
        </div>
      </div>
    );
  }

  const confidenceColor =
    analysis.confidence >= 85
      ? "text-green-400"
      : analysis.confidence >= 70
        ? "text-blue-400"
        : "text-amber-400";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 sticky top-0 z-50 bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Button
            onClick={() => navigate("/")}
            variant="ghost"
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Upload
          </Button>
          <div className="text-center flex-1">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              Heritage Analysis
            </h1>
          </div>
          <div className="w-16"></div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Image & Basic Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Image */}
            <div className="group relative overflow-hidden rounded-xl border border-slate-700 bg-slate-900 animate-fade-in">
              <img
                src={imageUrl}
                alt="Monument"
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>

            {/* Confidence Score */}
            <Card className="border-slate-700 bg-slate-900/50 backdrop-blur animate-slide-up">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  Confidence Score
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-end justify-between">
                  <span className={cn("text-4xl font-bold", confidenceColor)}>
                    {analysis.confidence}%
                  </span>
                  <Badge
                    className={cn(
                      analysis.confidence >= 85
                        ? "bg-green-500/20 text-green-300 border-green-500/50"
                        : analysis.confidence >= 70
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/50"
                          : "bg-amber-500/20 text-amber-300 border-amber-500/50"
                    )}
                  >
                    {analysis.confidence >= 85 ? "High" : analysis.confidence >= 70 ? "Medium" : "Low"}
                  </Badge>
                </div>
                <Progress value={analysis.confidence} className="h-2 bg-slate-700" />
                <p className="text-xs text-slate-400">
                  {analysis.confidence >= 85
                    ? "Highly confident identification"
                    : analysis.confidence >= 70
                      ? "Moderately confident"
                      : "Further analysis recommended"}
                </p>
              </CardContent>
            </Card>

            {/* Key Details */}
            <Card className="border-slate-700 bg-slate-900/50 backdrop-blur animate-slide-up">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Key Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <p className="text-sm text-slate-400">Period</p>
                  <p className="font-semibold text-amber-400">{analysis.period}</p>
                </div>
                <div className="space-y-2 pt-3 border-t border-slate-700">
                  <p className="text-sm text-slate-400">Architectural Style</p>
                  <p className="font-semibold text-blue-400">{analysis.architecture}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Detailed Analysis */}
          <div className="lg:col-span-2 space-y-6">
            {/* Monument Name & Title */}
            <div className="animate-slide-up">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent mb-2">
                    {analysis.name}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/50">
                      <Clock className="w-3 h-3 mr-1" />
                      {analysis.period}
                    </Badge>
                    <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/50">
                      <Building2 className="w-3 h-3 mr-1" />
                      {analysis.architecture}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur border-slate-700 animate-slide-up">
              <CardHeader>
                <CardTitle className="text-lg">About This Monument</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 leading-relaxed">{analysis.description}</p>
              </CardContent>
            </Card>

            {/* Historical Significance */}
            <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
              <CardHeader>
                <CardTitle className="text-lg">Historical Significance</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 leading-relaxed">{analysis.historicalSignificance}</p>
              </CardContent>
            </Card>

            {/* What This Resembles */}
            {analysis.resembles && analysis.resembles.length > 0 && (
              <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
                <CardHeader>
                  <CardTitle className="text-lg">What This Resembles</CardTitle>
                  <CardDescription>Visual similarities to other known monuments and structures</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysis.resembles.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 transition-colors"
                      >
                        <Award className="w-4 h-4 text-blue-400 mt-1 flex-shrink-0" />
                        <span className="text-sm text-slate-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Visual Details */}
            {analysis.visualDetails && (
              <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
                <CardHeader>
                  <CardTitle className="text-lg">Visual Elements & Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 leading-relaxed">{analysis.visualDetails}</p>
                </CardContent>
              </Card>
            )}

            {/* Materials Used */}
            {analysis.materials && analysis.materials.length > 0 && (
              <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
                <CardHeader>
                  <CardTitle className="text-lg">Materials & Construction</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysis.materials.map((material, idx) => (
                      <Badge
                        key={idx}
                        className="bg-amber-500/20 text-amber-300 border-amber-500/50"
                      >
                        {material}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Sculpture Details */}
            {analysis.sculptureDetails && (
              <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
                <CardHeader>
                  <CardTitle className="text-lg">Sculpture & Carving Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 leading-relaxed">{analysis.sculptureDetails}</p>
                </CardContent>
              </Card>
            )}

            {/* Related Sites */}
            {analysis.relatedSites && analysis.relatedSites.length > 0 && (
              <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
                <CardHeader>
                  <CardTitle className="text-lg">Related Heritage Sites</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {analysis.relatedSites.map((site, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-amber-500/50 transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-amber-400 mt-1 flex-shrink-0" />
                        <span className="text-sm text-slate-300">{site}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Nearby Popular Places - Image Gallery */}
            <Card className="border-slate-700 bg-gradient-to-br from-slate-900/60 to-slate-900/30 backdrop-blur animate-slide-up">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-amber-400" />
                  Nearby Popular Places & Similar Architecture
                </CardTitle>
                <CardDescription>Heritage sites and monuments with similar architectural features</CardDescription>
              </CardHeader>
              <CardContent>
                {nearbyPlaces && nearbyPlaces.length > 0 ? (
                  <div className="space-y-4">
                    {nearbyPlaces.map((place, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-700 rounded-xl overflow-hidden hover:border-amber-500/50 transition-all group"
                      >
                        {/* Image */}
                        {place.imageUrl && (
                          <div className="relative h-48 overflow-hidden bg-slate-800">
                            <img
                              src={place.imageUrl}
                              alt={place.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          </div>
                        )}

                        {/* Content */}
                        <button
                          onClick={() => togglePlaceExpand(idx)}
                          className="w-full p-4 text-left hover:bg-slate-800/50 transition-colors border-t border-slate-700"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h4 className="font-semibold text-slate-100 group-hover:text-amber-400 transition-colors flex items-center gap-2 mb-2">
                                <MapPinIcon className="w-4 h-4 text-amber-400 flex-shrink-0" />
                                {place.name}
                              </h4>

                              <div className="space-y-2">
                                <p className="text-sm text-slate-400">
                                  <span className="font-medium">Distance:</span> {place.distance}
                                </p>

                                {place.similarity && (
                                  <div className="p-2 rounded bg-slate-800/50 border border-slate-700">
                                    <p className="text-xs text-blue-300">
                                      <span className="font-medium">Similarity:</span> {place.similarity}
                                    </p>
                                  </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-2">
                                  <Badge className="bg-slate-700 text-slate-200 text-xs">
                                    {place.type}
                                  </Badge>
                                  {place.architecturalFeatures &&
                                    place.architecturalFeatures.slice(0, 2).map((feature, fidx) => (
                                      <Badge
                                        key={fidx}
                                        className="bg-amber-500/20 text-amber-300 border-amber-500/50 text-xs"
                                      >
                                        {feature}
                                      </Badge>
                                    ))}
                                </div>
                              </div>
                            </div>
                            <ChevronDown
                              className={cn(
                                "w-5 h-5 text-slate-400 transition-transform flex-shrink-0 mt-1",
                                expandedPlaces.has(idx) ? "rotate-180" : ""
                              )}
                            />
                          </div>
                        </button>

                        {/* Expanded Description */}
                        {expandedPlaces.has(idx) && place.description && (
                          <div className="px-4 py-4 bg-slate-800/30 border-t border-slate-700 space-y-3">
                            <div>
                              <h5 className="text-sm font-semibold text-slate-100 mb-1">About</h5>
                              <p className="text-sm text-slate-300 leading-relaxed">{place.description}</p>
                            </div>

                            {place.architecturalFeatures && place.architecturalFeatures.length > 0 && (
                              <div>
                                <h5 className="text-sm font-semibold text-slate-100 mb-2">
                                  Architectural Features
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                  {place.architecturalFeatures.map((feature, fidx) => (
                                    <Badge
                                      key={fidx}
                                      className="bg-purple-500/20 text-purple-300 border-purple-500/50"
                                    >
                                      {feature}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-sm">Loading nearby heritage sites...</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12 bg-slate-950/50 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-slate-400">
          <p>
            AI Heritage Explorer • Analysis powered by Gemini AI and SERP • Data sourced from heritage databases
          </p>
        </div>
      </footer>
    </div>
  );
}
