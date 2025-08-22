import { useState } from "react";
import { Link } from "wouter";
import { ImageIcon, Zap, Shield, Download, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Lightning Fast",
      description: "Compress JPEG images up to 80% smaller without visible quality loss using advanced algorithms."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Private",
      description: "All processing happens locally. Your images never leave your device, ensuring complete privacy."
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: "Batch Processing",
      description: "Upload and compress multiple images at once with our intelligent queue management system."
    }
  ];

  const steps = [
    "Upload your JPEG images (up to 50MB each)",
    "Choose compression settings or use smart presets",
    "Let our engine optimize your images",
    "Download individual files or get them all in a ZIP"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-50">
      {/* Header */}
      <header className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <ImageIcon className="text-white w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-800">JPEG Compressor</h1>
            </div>
            <Link href="/compressor">
              <Button variant="outline" size="sm">
                Get Started
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-5xl sm:text-6xl font-bold text-slate-900 tracking-tight">
                Compress JPEG Images
                <span className="block text-primary">Without Quality Loss</span>
              </h2>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                Reduce file sizes by up to 80% while maintaining stunning visual quality. 
                Perfect for web optimization, faster loading, and saving storage space.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/compressor">
                <Button size="lg" className="px-8 py-4 text-lg">
                  Start Compressing Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <div className="flex items-center space-x-2 text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Free • No signup required • Secure</span>
              </div>
            </div>
          </div>
        </div>

        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
          <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-slate-900 mb-4">
              Why Choose Our Compressor?
            </h3>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Built with cutting-edge technology to deliver the best compression results
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`group cursor-pointer transition-all duration-300 ${
                  activeFeature === index ? 'transform scale-105' : ''
                }`}
                onMouseEnter={() => setActiveFeature(index)}
              >
                <div className="bg-slate-50 hover:bg-white rounded-2xl p-8 h-full border border-transparent hover:border-slate-200 hover:shadow-lg transition-all duration-300">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white mb-6 group-hover:bg-blue-600 transition-colors">
                    {feature.icon}
                  </div>
                  <h4 className="text-xl font-semibold text-slate-900 mb-3">
                    {feature.title}
                  </h4>
                  <p className="text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-slate-900 mb-4">
              How It Works
            </h3>
            <p className="text-lg text-slate-600">
              Get perfectly compressed images in just four simple steps
            </p>
          </div>

          <div className="space-y-8">
            {steps.map((step, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="text-lg text-slate-700 leading-relaxed">{step}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link href="/compressor">
              <Button size="lg" className="px-8 py-4">
                Try It Now
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">80%</div>
              <div className="text-slate-600">Average Size Reduction</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">50MB</div>
              <div className="text-slate-600">Max File Size</div>
            </div>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">100%</div>
              <div className="text-slate-600">Private & Secure</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-6">
            <h3 className="text-3xl font-bold text-white">
              Ready to Optimize Your Images?
            </h3>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto">
              Join thousands of users who trust our compressor for their image optimization needs
            </p>
            <Link href="/compressor">
              <Button 
                size="lg" 
                variant="secondary"
                className="px-8 py-4 text-lg bg-white text-primary hover:bg-slate-50"
              >
                Start Compressing for Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <ImageIcon className="text-white w-4 h-4" />
              </div>
              <span className="text-sm">© 2024 JPEG Compressor. All rights reserved.</span>
            </div>
            <div className="flex items-center space-x-6 text-sm text-slate-400">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}