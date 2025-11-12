import { useAuth } from "@/_core/hooks/useAuth";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, TrendingUp, Activity, MapPin } from "lucide-react";
import { Link } from "wouter";

interface DashboardMetrics {
  totalAlerts: number;
  activeAlerts: number;
  highRiskRegions: number;
  latestPredictions: number;
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalAlerts: 0,
    activeAlerts: 0,
    highRiskRegions: 0,
    latestPredictions: 0,
  });

  // Fetch active alerts
  const { data: alerts, isLoading: alertsLoading } = trpc.alert.getActive.useQuery();

  // Fetch latest predictions
  const { data: predictions, isLoading: predictionsLoading } = trpc.prediction.getLatest.useQuery({
    limit: 50,
  });

  useEffect(() => {
    if (alerts && predictions) {
      // Count high-risk alerts
      const highRiskCount = alerts.filter(
        (a) => a.riskLevel === "high" || a.riskLevel === "critical"
      ).length;

      // Count unique regions with high-risk predictions
      const highRiskRegions = new Set(
        predictions
          .filter((p) => p.riskLevel === "high" || p.riskLevel === "critical")
          .map((p) => p.region)
      ).size;

      setMetrics({
        totalAlerts: alerts.length,
        activeAlerts: alerts.length,
        highRiskRegions,
        latestPredictions: predictions.length,
      });
    }
  }, [alerts, predictions]);

  const isLoading = authLoading || alertsLoading || predictionsLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">
          Disease Outbreak Prediction Dashboard
        </h1>
        <p className="text-lg text-slate-600">
          AI-powered early warning system for infectious disease outbreaks
        </p>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Active Alerts Card */}
        <Card className="border-l-4 border-l-red-500 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              Active Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              {isLoading ? "..." : metrics.activeAlerts}
            </div>
            <p className="text-xs text-slate-500 mt-1">Unacknowledged alerts</p>
          </CardContent>
        </Card>

        {/* High Risk Regions Card */}
        <Card className="border-l-4 border-l-orange-500 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-500" />
              High Risk Regions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              {isLoading ? "..." : metrics.highRiskRegions}
            </div>
            <p className="text-xs text-slate-500 mt-1">Regions at risk</p>
          </CardContent>
        </Card>

        {/* Latest Predictions Card */}
        <Card className="border-l-4 border-l-blue-500 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              Latest Predictions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-900">
              {isLoading ? "..." : metrics.latestPredictions}
            </div>
            <p className="text-xs text-slate-500 mt-1">Recent forecasts</p>
          </CardContent>
        </Card>

        {/* System Status Card */}
        <Card className="border-l-4 border-l-green-500 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-500" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">Operational</div>
            <p className="text-xs text-slate-500 mt-1">All systems online</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Alerts Section */}
        <div className="lg:col-span-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>Latest outbreak alerts by severity</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-slate-200 rounded animate-pulse" />
                  ))}
                </div>
              ) : alerts && alerts.length > 0 ? (
                <div className="space-y-3">
                  {alerts.slice(0, 5).map((alert) => (
                    <div
                      key={alert.id}
                      className={`p-3 rounded-lg border-l-4 ${
                        alert.riskLevel === "critical"
                          ? "bg-red-50 border-l-red-500"
                          : alert.riskLevel === "high"
                            ? "bg-orange-50 border-l-orange-500"
                            : alert.riskLevel === "medium"
                              ? "bg-yellow-50 border-l-yellow-500"
                              : "bg-green-50 border-l-green-500"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {alert.region} - {alert.disease.toUpperCase()}
                          </p>
                          <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded ${
                            alert.riskLevel === "critical"
                              ? "bg-red-200 text-red-800"
                              : alert.riskLevel === "high"
                                ? "bg-orange-200 text-orange-800"
                                : alert.riskLevel === "medium"
                                  ? "bg-yellow-200 text-yellow-800"
                                  : "bg-green-200 text-green-800"
                          }`}
                        >
                          {alert.riskLevel.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <p>No active alerts</p>
                </div>
              )}
              <Link href="/alerts">
                <Button className="w-full mt-4" variant="outline">
                  View All Alerts
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Section */}
        <div className="space-y-4">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/predictions">
                <Button className="w-full justify-start" variant="outline">
                  View Predictions
                </Button>
              </Link>
              <Link href="/analytics">
                <Button className="w-full justify-start" variant="outline">
                  View Analytics
                </Button>
              </Link>
              <Link href="/data">
                <Button className="w-full justify-start" variant="outline">
                  Manage Data
                </Button>
              </Link>
              {user?.role === "admin" && (
                <Link href="/admin">
                  <Button className="w-full justify-start" variant="outline">
                    Admin Panel
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="shadow-lg bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-base">About This System</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600">
              <p>
                This dashboard uses machine learning to predict disease outbreaks 1-4 weeks in advance,
                enabling early intervention and resource planning for health authorities.
              </p>
              <p className="mt-3 text-xs text-slate-500">
                Supports: Dengue, Malaria, Influenza
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
