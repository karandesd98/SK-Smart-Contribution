import { motion } from "framer-motion";
import { TrendingUp, PieChart, CalendarDays, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import useAuth from "@/auth/store";

export default function GuestDashboard() {
  const user = useAuth((state) => state.user);

  const contributionData = [
    { label: "My Contributions", value: "234", icon: TrendingUp, color: "from-blue-500 to-blue-600" },
    { label: "This Month", value: "45", icon: CalendarDays, color: "from-green-500 to-green-600" },
    { label: "My Rank", value: "#12", icon: Award, color: "from-yellow-500 to-yellow-600" },
    { label: "Avg Score", value: "8.5/10", icon: PieChart, color: "from-pink-500 to-pink-600" },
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
          <h1 className="text-4xl font-bold mb-2">My Dashboard</h1>
          <p className="text-muted-foreground">Track your contributions, {user?.name}! 📊</p>
        </motion.div>

        {/* Contribution Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {contributionData.map((stat, i) => {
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

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm mb-8"
        >
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              Calculate Contribution
            </Button>
            <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white">
              View History
            </Button>
            <Button size="lg" variant="outline">
              Download Report
            </Button>
          </div>
        </motion.div>

        {/* Contribution History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm"
        >
          <h2 className="text-2xl font-bold mb-6">Recent Contributions</h2>
          
          <div className="space-y-4">
            {[
              { title: "Project Alpha", amount: "50", date: "Today" },
              { title: "Project Beta", amount: "35", date: "Yesterday" },
              { title: "Project Gamma", amount: "42", date: "2 days ago" },
              { title: "Project Delta", amount: "61", date: "3 days ago" },
            ].map((item, i) => (
              <div key={i} className="flex justify-between items-center py-4 px-4 bg-gray-50 dark:bg-slate-700 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-blue-600">{item.amount}</p>
                  <p className="text-xs text-muted-foreground">Points</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
