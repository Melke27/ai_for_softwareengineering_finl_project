import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        navigate("/dashboard");
      }
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-slate-900">
            AI-Powered Disease Outbreak Prediction Dashboard
          </h1>
          <p className="text-slate-600 mt-2">
            Early warning system for infectious disease outbreaks (SDG 3)
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 w-full">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Welcome to EpiPredict
          </h2>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Harness the power of artificial intelligence to predict disease outbreaks before they spread.
            Our system analyzes environmental data, weather patterns, and epidemiological trends to provide
            early warnings for health authorities.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-12">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-4xl mb-3">🔍</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Predictive Analytics</h3>
              <p className="text-slate-600">
                AI models predict outbreaks 1-4 weeks in advance using machine learning
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-4xl mb-3">⚠️</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Early Alerts</h3>
              <p className="text-slate-600">
                Real-time alerts for high-risk regions enable rapid response
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="text-4xl mb-3">📊</div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">Data Insights</h3>
              <p className="text-slate-600">
                Comprehensive analytics on disease trends and environmental factors
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="mt-12">
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg">
                Sign In to Access Dashboard
              </Button>
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-center text-slate-600 text-sm">
            Supporting UN Sustainable Development Goal 3: Good Health and Well-being
          </p>
        </div>
      </footer>
    </div>
  );
}
