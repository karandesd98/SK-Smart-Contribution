import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Zap } from "lucide-react";
import { useNavigate } from "react-router";

export default function FuturisticAuthHome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 text-foreground transition-colors">
      {/* Hero Section */}
      <section className="relative py-20 px-6 flex flex-col items-center justify-center min-h-screen">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <BarChart3 className="w-8 h-8 text-white" />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bold text-center tracking-tight"
        >
          ContribCalc
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-6 max-w-2xl text-lg md:text-xl text-muted-foreground text-center"
        >
          Calculate and track your contributions with ease. Smart, fast, and intuitive contribution analysis.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-10 flex gap-4"
        >
          <Button
            size="lg"
            className="rounded-lg text-lg px-8 bg-blue-600 hover:bg-blue-700"
            onClick={() => navigate("/login")}
          >
            Get Started
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="rounded-lg text-lg px-8"
          >
            Learn More
          </Button>
        </motion.div>

        {/* Key Features */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full"
        >
          <div className="text-center p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
            <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-4" />
            <h3 className="font-semibold text-lg">Track Growth</h3>
            <p className="text-sm text-muted-foreground mt-2">Monitor your contributions over time</p>
          </div>

          <div className="text-center p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
            <Zap className="w-8 h-8 text-blue-600 mx-auto mb-4" />
            <h3 className="font-semibold text-lg">Fast Calculations</h3>
            <p className="text-sm text-muted-foreground mt-2">Instant results with accurate metrics</p>
          </div>

          <div className="text-center p-6 rounded-xl bg-white dark:bg-slate-800 shadow-sm">
            <BarChart3 className="w-8 h-8 text-blue-600 mx-auto mb-4" />
            <h3 className="font-semibold text-lg">Visual Analytics</h3>
            <p className="text-sm text-muted-foreground mt-2">Beautiful charts and insights</p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-muted-foreground text-sm border-t border-gray-200 dark:border-slate-800">
        © {new Date().getFullYear()} ContribCalc. Track smart, calculate better.
      </footer>
    </div>
  );
}
