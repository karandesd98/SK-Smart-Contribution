import { motion } from "framer-motion";
import { Users, TrendingUp, BarChart3, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import useAuth from "@/auth/store";
import { useTranslation } from "react-i18next";
import { formatRelative } from "@/i18n/format";

export default function AdminDashboard() {
  const user = useAuth((state) => state.user);
  const { t } = useTranslation();

  const stats = [
    { label: t("admin.totalUsers"), value: "1,234", icon: Users, color: "from-blue-500 to-blue-600" },
    { label: t("admin.totalContributions"), value: "5,678", icon: TrendingUp, color: "from-green-500 to-green-600" },
    { label: t("admin.activeProjects"), value: "42", icon: BarChart3, color: "from-purple-500 to-purple-600" },
    { label: t("admin.systemStatus"), value: t("admin.healthy"), icon: Settings, color: "from-orange-500 to-orange-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">{t("admin.title")}</h1>
          <p className="text-muted-foreground">{t("admin.welcome", { name: user?.name })}</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`bg-gradient-to-br ${stat.color} p-3 rounded-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Admin Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm"
        >
          <h2 className="text-2xl font-bold mb-6">{t("admin.controls")}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              {t("admin.manageUsers")}
            </Button>
            <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white">
              {t("admin.viewReports")}
            </Button>
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white">
              {t("admin.systemSettings")}
            </Button>
            <Button size="lg" variant="outline">
              {t("admin.viewLogs")}
            </Button>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mt-8 bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm"
        >
          <h2 className="text-2xl font-bold mb-6">{t("admin.recentActivity")}</h2>
          
          <div className="space-y-4">
            {[
              { action: t("admin.activityUserRegistered"), time: formatRelative(-2, "hour") },
              { action: t("admin.activityContributionCalculated"), time: formatRelative(-5, "hour") },
              { action: t("admin.activityBackup"), time: formatRelative(-1, "day") },
              { action: t("admin.activityReport"), time: formatRelative(-2, "day") },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center py-3 border-b border-gray-200 dark:border-slate-700 last:border-0">
                <span className="text-sm">{item.action}</span>
                <span className="text-xs text-muted-foreground">{item.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
