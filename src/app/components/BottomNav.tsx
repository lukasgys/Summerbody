import { Link, useLocation } from "react-router";
import { Home, Dumbbell, Apple, TrendingUp, Settings } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "../context/ThemeContext";

export function BottomNav() {
  const location = useLocation();
  const { theme } = useTheme();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/workouts", icon: Dumbbell, label: "Workouts" },
    { path: "/nutrition", icon: Apple, label: "Voeding" },
    { path: "/progress", icon: TrendingUp, label: "Progressie" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  const bgClass = theme === 'dark' 
    ? 'bg-slate-900/95 border-slate-700'
    : 'bg-white/95 border-slate-200';
    
  const inactiveColor = theme === 'dark' ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`fixed bottom-0 left-0 right-0 ${bgClass} backdrop-blur-lg border-t z-50`}>
      <div className="max-w-lg mx-auto flex justify-around items-center px-2 py-3">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path === "/workouts" && location.pathname.startsWith("/workout"));
          const Icon = item.icon;

          return (
            <Link key={item.path} to={item.path} className="flex-1">
              <motion.div
                whileTap={{ scale: 0.9 }}
                className="flex flex-col items-center gap-1"
              >
                <div className={`${isActive ? "text-blue-400" : inactiveColor}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-xs ${isActive ? "text-blue-400 font-medium" : inactiveColor}`}>
                  {item.label}
                </span>
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}