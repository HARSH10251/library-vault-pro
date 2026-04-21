import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookMarked, AlertCircle, CheckCircle2, Library } from 'lucide-react';
import { getLibraryAssets } from '../lib/db';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    loaned: 0,
    overdue: 0
  });
  const [loading, setLoading] = useState(true);

  // Status computation logic (Phase 4)
  const calculateDerivedStatus = (asset) => {
    if (asset.status !== 'Borrowed') return 'Available';
    const current = new Date();
    const due = new Date(asset.dueDate);
    // Needs Attention Logic: flag if Overdue OR missing borrower name
    if (current > due || !asset.borrowerName) return 'Overdue';
    return 'Borrowed';
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const assets = await getLibraryAssets();
        let loaned = 0;
        let overdue = 0;
        let available = 0;

        assets.forEach(a => {
          const status = calculateDerivedStatus(a);
          if (status === 'Overdue') overdue++;
          else if (status === 'Borrowed') loaned++;
          else available++;
        });

        setStats({
          total: assets.length,
          available,
          loaned,
          overdue
        });
      } catch (err) {
        console.error("Failed to load dashboard stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" }
    })
  };

  if (loading) {
     return <div className="animate-pulse pt-10 text-center text-gray-400">Loading Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-white tracking-tight">Overview</h2>
        <p className="text-gray-400 mt-1">Live snapshot of the library's circulation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Total Books", value: stats.total, icon: Library, color: "text-blue-400", bg: "bg-blue-400/10 border-blue-400/20" },
          { title: "Available", value: stats.available, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10 border-emerald-400/20" },
          { title: "Currently Loaned", value: stats.loaned, icon: BookMarked, color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20" },
          { title: "Overdue Alerts", value: stats.overdue, icon: AlertCircle, color: "text-red-400", bg: "bg-red-400/10 border-red-400/20" },
        ].map((stat, i) => (
          <motion.div 
            key={stat.title}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="glass-card p-6 flex flex-col justify-between overflow-hidden relative"
          >
            {/* Subtle glow effect back */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full ${stat.bg} blur-3xl -translate-y-10 translate-x-10 pointer-events-none opacity-50`}></div>
            
            <div className="flex items-start justify-between relative z-10">
              <div>
                <p className="text-sm font-medium text-gray-400 mb-1">{stat.title}</p>
                <h3 className="text-4xl font-bold text-white tracking-tight">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl border ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 flex-shrink-0 ${stat.color}`} />
              </div>
            </div>
            
            {stat.title === "Overdue Alerts" && stat.value > 0 && (
              <div className="mt-6 relative z-10">
                <Link to="/inventory" className="text-sm text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 font-medium group">
                  Review Now <span className="group-hover:translate-x-1 transition-transform" aria-hidden="true">&rarr;</span>
                </Link>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
