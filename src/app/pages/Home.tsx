import { motion } from "motion/react";
import { Link, useNavigate } from "react-router";
import { Dumbbell, Flame, ChevronRight, Zap, Apple, Droplets } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useTheme } from "../context/ThemeContext";
import { useTraining } from "../context/TrainingContext";
import { useEffect, useState } from "react";

export function HomePage() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const {
    preferences,
    getCurrentWeek,
    getWeekProgress,
    completedWorkouts,
    hasSetupComplete,
    isWorkoutCompleted
  } = useTraining();

  // Water tracking state
  const [waterGlasses, setWaterGlasses] = useState<number>(0);
  const waterGoal = 8; // 8 glasses per day

  // Load water intake for today
  useEffect(() => {
    const today = new Date().toDateString();
    const savedWater = localStorage.getItem(`water_${today}`);
    if (savedWater) {
      setWaterGlasses(parseInt(savedWater));
    } else {
      setWaterGlasses(0);
    }
  }, []);

  // Save water intake
  const addWater = () => {
    if (waterGlasses < waterGoal) {
      const newCount = waterGlasses + 1;
      setWaterGlasses(newCount);
      const today = new Date().toDateString();
      localStorage.setItem(`water_${today}`, newCount.toString());
    }
  };

  const removeWater = () => {
    if (waterGlasses > 0) {
      const newCount = waterGlasses - 1;
      setWaterGlasses(newCount);
      const today = new Date().toDateString();
      localStorage.setItem(`water_${today}`, newCount.toString());
    }
  };

  // Redirect to setup if not completed
  useEffect(() => {
    if (!hasSetupComplete) {
      navigate('/setup');
    }
  }, [hasSetupComplete, navigate]);

  // Early return if setup not complete to avoid rendering errors
  if (!hasSetupComplete) {
    return null;
  }

  const currentWeek = getCurrentWeek();
  const weekProgress = getWeekProgress(currentWeek);
  const weeklyGoal = preferences.daysPerWeek;
  
  // Calculate streak - count consecutive days with workouts
  const calculateStreak = () => {
    if (completedWorkouts.length === 0) return 0;
    
    const sortedWorkouts = [...completedWorkouts].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < sortedWorkouts.length; i++) {
      const workoutDate = new Date(sortedWorkouts[i].date);
      workoutDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(today.getDate() - streak);
      
      if (workoutDate.getTime() === expectedDate.getTime()) {
        streak++;
      } else if (workoutDate.getTime() < expectedDate.getTime()) {
        break;
      }
    }
    
    return streak;
  };
  
  const streak = calculateStreak();

  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';

  const dayLabels = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];
  const dayNames = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag', 'Zaterdag', 'Zondag'];
  const monthNames = ['Januari', 'Februari', 'Maart', 'April', 'Mei', 'Juni', 'Juli', 'Augustus', 'September', 'Oktober', 'November', 'December'];

  const today = new Date();
  const todayName = dayNames[today.getDay() === 0 ? 6 : today.getDay() - 1];
  const monthName = monthNames[today.getMonth()];

  // Map day names to keys and labels
  const dayNameToKey: { [key: string]: string } = {
    'Maandag': 'monday',
    'Dinsdag': 'tuesday',
    'Woensdag': 'wednesday',
    'Donderdag': 'thursday',
    'Vrijdag': 'friday',
    'Zaterdag': 'saturday',
    'Zondag': 'sunday'
  };

  const dayKeyToLabel: { [key: string]: string } = {
    'monday': 'Ma',
    'tuesday': 'Di',
    'wednesday': 'Wo',
    'thursday': 'Do',
    'friday': 'Vr',
    'saturday': 'Za',
    'sunday': 'Zo'
  };

  // All available workouts
  const allWorkouts: { [key: string]: { day: string, title: string, color: string } } = {
    'monday': { day: "Maandag", title: "Chest & Core", color: "from-blue-500 to-blue-600" },
    'tuesday': { day: "Dinsdag", title: "Legs & Glutes", color: "from-purple-500 to-purple-600" },
    'wednesday': { day: "Woensdag", title: "Cardio & HIIT", color: "from-orange-500 to-orange-600" },
    'thursday': { day: "Donderdag", title: "Back & Biceps", color: "from-rose-500 to-pink-500" },
    'friday': { day: "Vrijdag", title: "Full Body", color: "from-cyan-500 to-cyan-600" },
    'saturday': { day: "Zaterdag", title: "Upper Body", color: "from-emerald-500 to-emerald-600" },
    'sunday': { day: "Zondag", title: "Active Recovery", color: "from-teal-500 to-teal-600" }
  };

  // Weekly workout list based on selected training days
  const weeklyWorkouts = preferences.trainingDays.map(dayKey => allWorkouts[dayKey]);

  // Get today's workout if it's a training day
  const todayKey = dayNameToKey[todayName];
  const todayWorkout = preferences.trainingDays.includes(todayKey) ? allWorkouts[todayKey] : null;
  const todayWorkoutIndex = preferences.trainingDays.indexOf(todayKey);

  // Filter workouts to show only remaining days this week (today and onwards)
  const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const todayDayIndex = dayOrder.indexOf(todayKey);
  
  const remainingWeeklyWorkouts = preferences.trainingDays
    .map((dayKey, originalIndex) => ({
      workout: allWorkouts[dayKey],
      originalIndex,
      dayKey
    }))
    .filter(item => {
      const dayIndex = dayOrder.indexOf(item.dayKey);
      return dayIndex >= todayDayIndex;
    });

  return (
    <>
      <div className={`min-h-screen ${bgClass} pb-24 pt-4`}>
        {/* Hero Section with Stats */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 px-4 pt-8 pb-8 mx-4 rounded-3xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-6"
            >
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
                <Flame className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-medium">{streak} dagen streak</span>
              </div>
              <h1 className="text-4xl text-white mb-2 tracking-tight">Summer Body</h1>
              <p className="text-white/90 text-sm">Week {currentWeek} van {preferences.totalWeeks}</p>
            </motion.div>

            {/* Week Progress */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white/20 backdrop-blur-md rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-white text-sm font-medium">Deze week</span>
                <span className="text-white text-sm font-medium">{weekProgress}/{weeklyGoal}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(weekProgress / weeklyGoal) * 100}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full bg-white rounded-full"
                />
              </div>
              <div className={`grid gap-2 mt-4`} style={{ gridTemplateColumns: `repeat(${preferences.daysPerWeek}, 1fr)` }}>
                {preferences.trainingDays.map((dayKey, index) => (
                  <div
                    key={index}
                    className={`aspect-square rounded-xl flex items-center justify-center text-xs font-medium ${
                      isWorkoutCompleted(currentWeek, index)
                        ? "bg-white text-rose-500"
                        : "bg-white/20 text-white/70"
                    }`}
                  >
                    {isWorkoutCompleted(currentWeek, index) ? "✓" : dayKeyToLabel[dayKey]}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Today's Focus */}
        <div className="px-4 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className={`text-xl ${textPrimary} font-medium`}>Vandaag</h2>
              <span className={`${textSecondary} text-sm`}>{todayName} {today.getDate()} {monthName}</span>
            </div>
            
            {todayWorkout && (
              <Link to={`/workout/${todayKey}`}>
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  className={`${cardBg} border rounded-3xl p-6 relative overflow-hidden`}
                >
                  <div className={`absolute top-0 right-0 text-[120px] font-black leading-none -mt-6 -mr-4 ${
                    theme === 'dark' ? 'text-slate-700/10' : 'text-slate-200/50'
                  }`}>
                    03
                  </div>
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-2 rounded-xl">
                        <Dumbbell className="w-5 h-5 text-white" />
                      </div>
                      <span className="bg-orange-500/20 text-orange-400 px-3 py-1 rounded-full text-xs font-medium">
                        40 min
                      </span>
                    </div>
                    <h3 className={`text-2xl ${textPrimary} mb-2`}>{todayWorkout.title}</h3>
                    <p className="text-slate-400 text-sm mb-4">6 oefeningen • Bodyweight</p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-400" />
                          <span className="text-slate-400">Klaar om te starten</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500" />
                    </div>
                  </div>
                </motion.div>
              </Link>
            )}
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 mt-6">
          <h2 className={`text-xl ${textPrimary} font-medium mb-3`}>Snel naar</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/workouts">
              <motion.div
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-purple-500 to-purple-600 p-5 rounded-2xl"
              >
                <Dumbbell className="w-7 h-7 text-white mb-3" />
                <h3 className="text-white font-medium mb-1">Alle Workouts</h3>
                <p className="text-white/80 text-xs">{preferences.daysPerWeek} dagen schema</p>
              </motion.div>
            </Link>
            <Link to="/nutrition">
              <motion.div
                whileTap={{ scale: 0.98 }}
                className="bg-gradient-to-br from-green-500 to-emerald-600 p-5 rounded-2xl"
              >
                <Apple className="w-7 h-7 text-white mb-3" />
                <h3 className="text-white font-medium mb-1">Voedingsplan</h3>
                <p className="text-white/80 text-xs">Dagelijkse macro's</p>
              </motion.div>
            </Link>
          </div>
        </div>

        {/* Water Tracker */}
        <div className="px-4 mt-6">
          <h2 className={`text-xl ${textPrimary} font-medium mb-3`}>Hydratatie</h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className={`${cardBg} border rounded-3xl p-6`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-3 rounded-xl">
                  <Droplets className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className={`text-lg font-medium ${textPrimary}`}>Water inname</h3>
                  <p className={`text-sm ${textSecondary}`}>{waterGlasses} van {waterGoal} glazen</p>
                </div>
              </div>
            </div>
            
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden mb-4">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(waterGlasses / waterGoal) * 100}%` }}
                transition={{ duration: 0.5 }}
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
              />
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={removeWater}
                disabled={waterGlasses === 0}
                className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                  waterGlasses === 0
                    ? theme === 'dark' ? 'bg-slate-800 text-slate-600' : 'bg-slate-100 text-slate-400'
                    : 'bg-rose-500/20 text-rose-500 active:bg-rose-500/30'
                }`}
              >
                -
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={addWater}
                disabled={waterGlasses === waterGoal}
                className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                  waterGlasses === waterGoal
                    ? 'bg-green-500/20 text-green-500'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                }`}
              >
                {waterGlasses === waterGoal ? '✓ Voltooid' : '+ Glas water'}
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* This Week's Plan */}
        <div className="px-4 mt-6">
          <h2 className={`text-xl ${textPrimary} font-medium mb-3`}>Deze week</h2>
          <div className="space-y-2">
            {remainingWeeklyWorkouts.map((item, index) => {
              const isCompleted = isWorkoutCompleted(currentWeek, item.originalIndex);
              const isToday = index === todayWorkoutIndex;
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className={`flex items-center gap-3 p-4 rounded-xl transition-all ${
                    isToday && !isCompleted
                      ? "bg-gradient-to-r " + item.workout.color
                      : isCompleted
                      ? theme === 'dark' ? "bg-slate-800/50 border border-slate-700" : "bg-white border border-slate-200 shadow-sm"
                      : theme === 'dark' ? "bg-slate-800/30 border border-slate-700/50" : "bg-white/50 border border-slate-200/50 shadow-sm"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isCompleted
                      ? "bg-green-500"
                      : isToday
                      ? "bg-white/20 backdrop-blur-sm"
                      : theme === 'dark' ? "bg-slate-700" : "bg-slate-200"
                  }`}>
                    {isCompleted ? (
                      <span className="text-white">✓</span>
                    ) : isToday ? (
                      <Zap className="w-5 h-5 text-white" />
                    ) : (
                      <span className={`text-sm ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>{index + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className={`text-xs mb-1 ${isToday && !isCompleted ? "text-white/80" : textSecondary}`}>
                      {item.workout.day}
                    </div>
                    <div className={`font-medium ${isToday && !isCompleted ? "text-white" : isCompleted ? textSecondary : textPrimary}`}>
                      {item.workout.title}
                    </div>
                  </div>
                  {isCompleted && (
                    <span className="text-green-400 text-xs font-medium">Voltooid</span>
                  )}
                  {isToday && !isCompleted && (
                    <span className="text-white text-xs font-medium">Nu</span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Motivation Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mx-4 mt-6 bg-gradient-to-br from-amber-500 to-orange-500 p-6 rounded-2xl"
        >
          <div className="text-white/90 text-sm mb-2">💪 Motivatie van de dag</div>
          <p className="text-white text-lg leading-relaxed">
            "The only bad workout is the one that didn't happen."
          </p>
        </motion.div>
      </div>

      <BottomNav />
    </>
  );
}