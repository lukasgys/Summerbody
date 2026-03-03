import { useState } from "react";
import { useParams, Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Timer, Repeat, Clock, Play, CheckCircle2, Circle } from "lucide-react";
import { workoutData } from "../data/workoutData";
import { RestTimer } from "../components/RestTimer";
import { BottomNav } from "../components/BottomNav";
import { useTheme } from "../context/ThemeContext";

export function WorkoutDay() {
  const { day } = useParams<{ day: string }>();
  const workout = day ? workoutData[day as keyof typeof workoutData] : null;
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [currentRestDuration, setCurrentRestDuration] = useState(60);
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);
  const { theme } = useTheme();
  
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-slate-800/50 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';

  if (!workout) {
    return (
      <div className={`min-h-screen ${bgClass} flex items-center justify-center px-4`}>
        <div className={`${textPrimary} text-xl`}>Workout niet gevonden</div>
      </div>
    );
  }

  const toggleComplete = (index: number) => {
    const newCompleted = new Set(completedExercises);
    if (newCompleted.has(index)) {
      newCompleted.delete(index);
    } else {
      newCompleted.add(index);
    }
    setCompletedExercises(newCompleted);
  };

  const startRestTimer = (restTime: string) => {
    const seconds = parseInt(restTime.replace('s', ''));
    setCurrentRestDuration(seconds);
    setShowRestTimer(true);
  };

  const allCompleted = completedExercises.size === workout.exercises.length;
  const progress = (completedExercises.size / workout.exercises.length) * 100;

  return (
    <>
      <div className={`min-h-screen ${bgClass} pb-24`}>
        {/* Header */}
        <div className={`bg-gradient-to-r ${workout.color} px-4 pt-12 pb-6`}>
          <Link to="/workouts">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 text-white mb-4 bg-white/20 px-4 py-2 rounded-full backdrop-blur-sm"
            >
              <ArrowLeft className="w-5 h-5" />
              Workouts
            </motion.button>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-white/90 text-sm mb-2 uppercase tracking-wider">{workout.name}</div>
            <h1 className="text-3xl text-white mb-4">{workout.title}</h1>
            
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white">
                {workout.exercises.length} oefeningen
              </span>
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white">
                45-60 min
              </span>
              <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-white">
                Bodyweight
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm font-medium">Voortgang</span>
                <span className="text-white text-sm">{completedExercises.size}/{workout.exercises.length}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-white rounded-full"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Exercises */}
        <div className="px-4 py-6 space-y-3">
          {workout.exercises.map((exercise, index) => {
            const isCompleted = completedExercises.has(index);
            const isExpanded = expandedExercise === index;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`${theme === 'dark' ? 'bg-slate-800/50' : 'bg-white shadow-sm'} backdrop-blur-sm border rounded-2xl overflow-hidden transition-all ${
                  isCompleted
                    ? "border-green-500/50 bg-green-500/10"
                    : theme === 'dark' ? "border-slate-700" : "border-slate-200"
                }`}
              >
                {/* Exercise Header */}
                <div
                  onClick={() => setExpandedExercise(isExpanded ? null : index)}
                  className={`relative cursor-pointer p-4 ${theme === 'dark' ? 'bg-slate-700/30' : 'bg-slate-50'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white px-4 py-2 rounded-lg text-lg font-bold">
                      {String(index + 1).padStart(2, '0')}
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-lg font-medium ${isCompleted ? textSecondary + " line-through" : textPrimary}`}>
                        {exercise.name}
                      </h3>
                    </div>
                    {isCompleted && (
                      <div className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        ✓
                      </div>
                    )}
                  </div>
                </div>

                {/* Exercise Details */}
                <div className="p-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className={`${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'} p-3 rounded-xl text-center`}>
                      <div className="flex items-center justify-center gap-1 text-rose-400 mb-1">
                        <Repeat className="w-3 h-3" />
                      </div>
                      <div className={`${textPrimary} text-sm font-medium`}>{exercise.sets}</div>
                      <div className={`${textSecondary} text-xs`}>sets</div>
                    </div>
                    <div className={`${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'} p-3 rounded-xl text-center`}>
                      <div className="flex items-center justify-center gap-1 text-orange-400 mb-1">
                        <Timer className="w-3 h-3" />
                      </div>
                      <div className={`${textPrimary} text-sm font-medium`}>{exercise.reps}</div>
                      <div className={`${textSecondary} text-xs`}>reps</div>
                    </div>
                    <div className={`${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-100'} p-3 rounded-xl text-center`}>
                      <div className="flex items-center justify-center gap-1 text-cyan-400 mb-1">
                        <Clock className="w-3 h-3" />
                      </div>
                      <div className={`${textPrimary} text-sm font-medium`}>{exercise.rest}</div>
                      <div className={`${textSecondary} text-xs`}>rust</div>
                    </div>
                  </div>

                  {/* Tips - Collapsible */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className={`${theme === 'dark' ? 'bg-slate-700/30' : 'bg-slate-100'} rounded-xl p-3 mb-3`}>
                          <div className="text-rose-400 text-xs mb-1 uppercase tracking-wider">💡 Techniek</div>
                          <p className={`${textSecondary} text-sm`}>{exercise.tips}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => startRestTimer(exercise.rest)}
                      className={`flex-1 ${theme === 'dark' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-800'} py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2`}
                    >
                      <Play className="w-4 h-4" />
                      Start rust
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleComplete(index)}
                      className={`flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 ${
                        isCompleted
                          ? "bg-emerald-500 text-white"
                          : "bg-gradient-to-r from-blue-500 to-indigo-500 text-white"
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Voltooid
                        </>
                      ) : (
                        <>
                          <Circle className="w-4 h-4" />
                          Markeer klaar
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Completion Banner */}
        <AnimatePresence>
          {allCompleted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="mx-4 mb-6 bg-gradient-to-r from-green-500 to-emerald-600 p-6 rounded-2xl text-center shadow-lg"
            >
              <div className="text-5xl mb-3">🎉</div>
              <h3 className="text-2xl text-white mb-2">Workout Voltooid!</h3>
              <p className="text-white/90 text-sm mb-4">
                Geweldig gedaan! Vergeet niet te stretchen en hydrateren.
              </p>
              <div className="flex gap-3">
                <Link to="/workouts" className="flex-1">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="w-full bg-white text-green-600 px-5 py-3 rounded-xl font-semibold"
                  >
                    Alle workouts
                  </motion.button>
                </Link>
                <Link to="/nutrition" className="flex-1">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="w-full bg-white/20 backdrop-blur-sm text-white px-5 py-3 rounded-xl font-semibold"
                  >
                    Voeding
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rest Timer Modal */}
      {showRestTimer && (
        <RestTimer
          duration={currentRestDuration}
          onComplete={() => setShowRestTimer(false)}
          onClose={() => setShowRestTimer(false)}
        />
      )}

      <BottomNav />
    </>
  );
}