import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Server, Zap, Shield, TrendingUp, Settings } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Landing page for unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <header className="border-b border-slate-200 bg-white">
          <div className="container mx-auto px-4 py-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-slate-900">Universal Stat Collector</h1>
            </div>
            <Button onClick={() => window.location.href = getLoginUrl()}>
              Sign In
            </Button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="max-w-3xl mx-auto text-center mb-20">
            <h2 className="text-5xl font-bold text-slate-900 mb-6">
              Enterprise Monitoring Made Simple
            </h2>
            <p className="text-xl text-slate-600 mb-8">
              Collect, analyze, and visualize statistics from Java applications, Linux servers, and custom systems in one unified platform.
            </p>
            <Button 
              size="lg"
              onClick={() => window.location.href = getLoginUrl()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
            >
              Get Started
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            <Card className="border-slate-200">
              <CardHeader>
                <Server className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Agent-Server Architecture</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Lightweight agents deployed on monitored systems communicate with a central management service for scalable monitoring.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <Zap className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Real-Time Collection</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Collect Java stats (jmap, jstat, heap dumps), Linux metrics, and custom application statistics in real-time.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <TrendingUp className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Advanced Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Generate comprehensive reports with AI-powered analysis and insights from your collected metrics.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <Shield className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Multi-Project Support</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Manage multiple projects with isolated data and independent role-based access control per project.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <BarChart3 className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Custom Dashboards</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Create interactive dashboards with real-time charts, historical trends, and drill-down analysis capabilities.
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-200">
              <CardHeader>
                <Settings className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Addon System</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Extend functionality with addons for Python monitoring, microservices, and custom analyzers.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* CTA Section */}
          <div className="bg-white rounded-lg border border-slate-200 p-12 text-center">
            <h3 className="text-3xl font-bold text-slate-900 mb-4">
              Ready to monitor your infrastructure?
            </h3>
            <p className="text-lg text-slate-600 mb-8">
              Sign in to create your first project and start collecting statistics from your systems.
            </p>
            <Button 
              size="lg"
              onClick={() => window.location.href = getLoginUrl()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg"
            >
              Sign In Now
            </Button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 bg-white mt-20">
          <div className="container mx-auto px-4 py-8 text-center text-slate-600">
            <p>&copy; 2025 Universal Stat Collector. All rights reserved.</p>
          </div>
        </footer>
      </div>
    );
  }

  // This shouldn't be reached due to redirect above, but kept as fallback
  return null;
}
