import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";

export default function Alerts() {
  const [selectedAlerts, setSelectedAlerts] = useState<Set<number>>(new Set());

  // Fetch all alerts
  const { data: alerts, isLoading, refetch } = trpc.alert.getAll.useQuery({
    limit: 100,
    offset: 0,
  });

  // Acknowledge alert mutation
  const { mutate: acknowledgeAlert } = trpc.alert.acknowledge.useMutation({
    onSuccess: () => {
      refetch();
      setSelectedAlerts(new Set());
    },
  });

  const handleToggleAlert = (alertId: number) => {
    const newSelected = new Set(selectedAlerts);
    if (newSelected.has(alertId)) {
      newSelected.delete(alertId);
    } else {
      newSelected.add(alertId);
    }
    setSelectedAlerts(newSelected);
  };

  const handleAcknowledgeSelected = () => {
    selectedAlerts.forEach((alertId) => {
      acknowledgeAlert({ alertId });
    });
  };

  const getRiskBadgeColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "critical":
        return "bg-red-200 text-red-800";
      case "high":
        return "bg-orange-200 text-orange-800";
      case "medium":
        return "bg-yellow-200 text-yellow-800";
      case "low":
        return "bg-green-200 text-green-800";
      default:
        return "bg-slate-200 text-slate-800";
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    if (riskLevel === "critical" || riskLevel === "high") {
      return <AlertTriangle className="w-5 h-5 text-red-600" />;
    }
    return <Clock className="w-5 h-5 text-slate-400" />;
  };

  const activeAlerts = alerts?.filter((a) => !a.acknowledged) || [];
  const acknowledgedAlerts = alerts?.filter((a) => a.acknowledged) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Alert Management</h1>
        <p className="text-lg text-slate-600">
          Monitor and manage outbreak alerts by severity level
        </p>
      </div>

      {/* Active Alerts Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-slate-900">Active Alerts</h2>
          {selectedAlerts.size > 0 && (
            <Button onClick={handleAcknowledgeSelected} variant="default">
              Acknowledge Selected ({selectedAlerts.size})
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-slate-200 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : activeAlerts.length > 0 ? (
          <div className="space-y-3">
            {activeAlerts.map((alert) => (
              <Card
                key={alert.id}
                className={`shadow-lg border-l-4 ${
                  alert.riskLevel === "critical"
                    ? "border-l-red-500 bg-red-50"
                    : alert.riskLevel === "high"
                      ? "border-l-orange-500 bg-orange-50"
                      : alert.riskLevel === "medium"
                        ? "border-l-yellow-500 bg-yellow-50"
                        : "border-l-green-500 bg-green-50"
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Checkbox
                      checked={selectedAlerts.has(alert.id)}
                      onCheckedChange={() => handleToggleAlert(alert.id)}
                      className="mt-1"
                    />
                    <div className="mt-1">{getRiskIcon(alert.riskLevel)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {alert.region} - {alert.disease.toUpperCase()}
                        </h3>
                        <span className={`px-3 py-1 text-xs font-bold rounded-full ${getRiskBadgeColor(alert.riskLevel)}`}>
                          {alert.riskLevel.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-slate-700 mb-2">{alert.message}</p>
                      <p className="text-xs text-slate-500">
                        Created: {new Date(alert.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => acknowledgeAlert({ alertId: alert.id })}
                      variant="outline"
                    >
                      Acknowledge
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="shadow-lg bg-green-50 border-green-200">
            <CardContent className="py-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
              <p className="text-green-900 text-lg font-semibold">No Active Alerts</p>
              <p className="text-green-700 text-sm mt-1">All regions are currently at acceptable risk levels</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Acknowledged Alerts Section */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Acknowledged Alerts</h2>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 bg-slate-200 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : acknowledgedAlerts.length > 0 ? (
          <div className="space-y-3">
            {acknowledgedAlerts.slice(0, 10).map((alert) => (
              <Card key={alert.id} className="shadow-lg bg-slate-50 opacity-75">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-base font-semibold text-slate-700">
                          {alert.region} - {alert.disease.toUpperCase()}
                        </h3>
                        <span className={`px-2 py-0.5 text-xs font-bold rounded ${getRiskBadgeColor(alert.riskLevel)}`}>
                          {alert.riskLevel.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600">{alert.message}</p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <p>Acknowledged</p>
                      <p>{alert.acknowledgedAt ? new Date(alert.acknowledgedAt).toLocaleDateString() : "N/A"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="shadow-lg">
            <CardContent className="py-8 text-center text-slate-500">
              <p>No acknowledged alerts yet</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
