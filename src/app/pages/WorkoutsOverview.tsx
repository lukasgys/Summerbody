import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, Dumbbell, ChevronRight, Moon, Clock } from "lucide-react";
import { workoutData } from "../data/workoutData";
import { BottomNav } from "../components/BottomNav";
import { useTraining } from "../context/TrainingContext";
import { useTheme } from "../context/ThemeContext";

export function WorkoutsOverview() {
  const { getCurrentWeek, preferences, isWorkoutCompleted } = useTraining();
  const { theme } = useTheme();
  
  // All available workouts
  const allWorkouts = [
    { key: "monday", day: "Maandag", title: "Chest & Core", color: "from-blue-500 to-blue-600", icon: Dumbbell, duration: "45-50 min" },
    { key: "tuesday", day: "Dinsdag", title: "Legs & Glutes", color: "from-purple-500 to-purple-600", icon: Dumbbell, duration: "50-60 min" },
    { key: "wednesday", day: "Woensdag", title: "Cardio & HIIT", color: "from-orange-500 to-orange-600", icon: Dumbbell, duration: "30-40 min" },
    { key: "thursday", day: "Donderdag", title: "Back & Biceps", color: "from-rose-500 to-pink-500", icon: Dumbbell, duration: "45-50 min" },
    { key: "friday", day: "Vrijdag", title: "Full Body & Core", color: "from-cyan-500 to-cyan-600", icon: Dumbbell, duration: "50-60 min" },
    { key: "saturday", day: "Zaterdag", title: "Upper Body Focus", color: "from-emerald-500 to-emerald-600", icon: Dumbbell, duration: "45-50 min" },
    { key: "sunday", day: "Zondag", title: "Active Recovery", color: "from-teal-500 to-teal-600", icon: Dumbbell, duration: "30-40 min" },
  ];

  // Day names mapping
  const dayNames: { [key: string]: string } = {
    'monday': 'Maandag',
    'tuesday': 'Dinsdag', 
    'wednesday': 'Woensdag',
    'thursday': 'Donderdag',
    'friday': 'Vrijdag',
    'saturday': 'Zaterdag',
    'sunday': 'Zondag'
  };

  // Create a combined list of all days in order (training + rest)
  const allDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const combinedDays = allDays.map(dayKey => {
    const isTrainingDay = preferences.trainingDays.includes(dayKey);
    if (isTrainingDay) {
      return {
        type: 'workout' as const,
        data: allWorkouts.find(w => w.key === dayKey)!
      };
    } else {
      return {
        type: 'rest' as const,
        dayKey,
        dayName: dayNames[dayKey]
      };
    }
  });
  
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';
  const cardBgAlt = theme === 'dark'
    ? 'bg-slate-800/50 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';

  return (
    <>
      <div className={`min-h-screen ${bgClass} pb-24`}>
        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-600 to-blue-600 px-4 pt-12 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl">
                <Dumbbell className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl text-white">Workouts</h1>
                <p className="text-white/90 text-sm">{preferences.daysPerWeek} dagen per week</p>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <div className="flex-1 bg-white/20 backdrop-blur-sm rounded-xl p-3">
                <ArrowLeft className="w-5 h-5 text-white mb-1" />
                <div className="text-white text-lg font-bold">Week {getCurrentWeek()}</div>
                <div className="text-white/80 text-xs">van {preferences.startingDate}</div>
              </div>
              <div className="flex-1 bg-white/20 backdrop-blur-sm rounded-xl p-3">
                <Clock className="w-5 h-5 text-white mb-1" />
                <div className="text-white text-lg font-bold">45-60m</div>
                <div className="text-white/80 text-xs">per sessie</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Workouts List */}
        <div className="px-4 py-6">
          {combinedDays.map((item, index) => {
            if (item.type === 'workout') {
              const data = workoutData[item.data.key as keyof typeof workoutData];
              
              return (
                <Link key={item.data.key} to={`/workout/${item.data.key}`} className="block mb-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileTap={{ scale: 0.98 }}
                    className={`bg-gradient-to-br ${cardBg} border rounded-2xl p-5 relative overflow-hidden`}
                  >
                    <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${item.data.color} opacity-10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2`} />
                    
                    <div className="relative flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.data.color} flex items-center justify-center text-3xl flex-shrink-0 shadow-lg`}>
                        <item.data.icon className="w-6 h-6 text-white" />
                      </div>
                      
                      <div className="flex-1">
                        <div className={`text-xs mb-1 uppercase tracking-wider ${textSecondary}`}>
                          {item.data.day}
                        </div>
                        <h3 className={`text-xl ${textPrimary} mb-1 font-medium`}>
                          {item.data.title}
                        </h3>
                        <div className={`flex items-center gap-3 text-sm ${textSecondary}`}>
                          <span>{data.exercises.length} oefeningen</span>
                          <span>•</span>
                          <span>{item.data.duration}</span>
                        </div>
                      </div>
                      
                      <ChevronRight className={`w-6 h-6 flex-shrink-0 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`} />
                    </div>
                  </motion.div>
                </Link>
              );
            } else {
              return (
                <motion.div
                  key={item.dayKey}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className={`${cardBgAlt} border-2 border-dashed rounded-2xl p-5 mb-6`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                      theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-200'
                    }`}>
                      <Moon className={`w-8 h-8 ${textSecondary}`} />
                    </div>
                    <div>
                      <div className={`text-xs mb-1 uppercase tracking-wider ${textSecondary}`}>
                        {item.dayName}
                      </div>
                      <h3 className={`text-xl mb-1 ${textSecondary}`}>Rust & Herstel</h3>
                      <p className={`text-sm ${textSecondary}`}>
                        Actief herstel: stretchen, wandelen
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            }
          })}
        </div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className={`mx-4 mb-6 ${cardBgAlt} backdrop-blur-sm border rounded-2xl p-5`}
        >
          <h3 className={`${textPrimary} font-medium mb-3`}>💡 Training Tips</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="text-rose-400 mt-0.5">•</span>
              <p className={textSecondary}>Start elke workout met 5-10 min warming-up</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-rose-400 mt-0.5">•</span>
              <p className={textSecondary}>Focus op correcte techniek boven snelheid</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-rose-400 mt-0.5">•</span>
              <p className={textSecondary}>Houd rustmomenten aan zoals aangegeven</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-rose-400 mt-0.5">•</span>
              <p className={textSecondary}>Sluit af met 5 min stretching</p>
            </div>
          </div>
        </motion.div>
      </div>

      <BottomNav />
    </>
  );
}