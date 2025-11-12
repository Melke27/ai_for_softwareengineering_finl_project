import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrendingUp, AlertTriangle, CheckCircle, AlertCircle } from "lucide-react";

const REGIONS = ["Southeast Asia", "South Asia", "Africa", "Americas", "Europe"];
const DISEASES = ["dengue", "malaria", "influenza"];

export default function Predictions() {
  const [selectedRegion, setSelectedRegion] = useState("Southeast Asia");
  const [selectedDisease, setSelectedDisease] = useState("dengue");

  // Fetch predictions for selected region and disease
  const { data: predictions, isLoading } = trpc.prediction.getPredictions.useQuery({
    region: selectedRegion,
    disease: selectedDisease as "dengue" | "malaria" | "influenza",
    limit: 100,
  });

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "critical":
        return "bg-red-100 border-l-4 border-l-red-500 text-red-900";
      case "high":
        return "bg-orange-100 border-l-4 border-l-orange-500 text-orange-900";
      case "medium":
        return "bg-yellow-100 border-l-4 border-l-yellow-500 text-yellow-900";
      case "low":
        return "bg-green-100 border-l-4 border-l-green-500 text-green-900";
      default:
        return "bg-slate-100 border-l-4 border-l-slate-500 text-slate-900";
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case "critical":
      case "high":
        return <AlertTriangle className="w-5 h-5" />;
      case "medium":
        return <AlertCircle className="w-5 h-5" />;
      case "low":
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <TrendingUp className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Outbreak Predictions</h1>
        <p className="text-lg text-slate-600">
          AI-generated forecasts for disease outbreaks in the next 1-4 weeks
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-8 shadow-lg">
        <CardHeader>
          <CardTitle>Filter Predictions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Region</label>
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Disease</label>
            <Select value={selectedDisease} onValueChange={setSelectedDisease}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DISEASES.map((disease) => (
                  <SelectItem key={disease} value={disease}>
                    {disease.charAt(0).toUpperCase() + disease.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Predictions List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-32 bg-slate-200 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : predictions && predictions.length > 0 ? (
          predictions.map((prediction) => (
            <Card key={prediction.id} className={`shadow-lg ${getRiskColor(prediction.riskLevel)}`}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">{getRiskIcon(prediction.riskLevel)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">
                          {prediction.region} - {prediction.disease.toUpperCase()}
                        </h3>
                        <span className="px-3 py-1 text-xs font-bold rounded-full bg-white bg-opacity-70">
                          {prediction.riskLevel.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                        <div>
                          <p className="text-xs opacity-75">Forecasted Cases</p>
                          <p className="text-2xl font-bold">{prediction.forecastedCases}</p>
                        </div>
                        <div>
                          <p className="text-xs opacity-75">Confidence</p>
                          <p className="text-2xl font-bold">{prediction.confidence}%</p>
                        </div>
                        <div>
                          <p className="text-xs opacity-75">Prediction Date</p>
                          <p className="text-sm font-semibold">
                            {new Date(prediction.predictionDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs opacity-75">Model Version</p>
                          <p className="text-sm font-semibold">{prediction.modelVersion || "v1.0"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="shadow-lg">
            <CardContent className="py-12 text-center">
              <p className="text-slate-500 text-lg">No predictions available for the selected filters</p>
              <p className="text-slate-400 text-sm mt-2">
                Predictions will appear here as models generate forecasts
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Information Panel */}
      <Card className="mt-8 shadow-lg bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle>Understanding Risk Levels</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <div className="w-4 h-4 bg-green-500 rounded mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold text-green-900">Low Risk</p>
              <p className="text-sm text-green-800">&lt;10% increase from baseline</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-4 h-4 bg-yellow-500 rounded mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold text-yellow-900">Medium Risk</p>
              <p className="text-sm text-yellow-800">10-50% increase from baseline</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-4 h-4 bg-orange-500 rounded mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold text-orange-900">High Risk</p>
              <p className="text-sm text-orange-800">50-100% increase from baseline</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="w-4 h-4 bg-red-500 rounded mt-1 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-900">Critical Risk</p>
              <p className="text-sm text-red-800">&gt;100% increase from baseline</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
