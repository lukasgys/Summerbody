import { useState, useEffect } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, Calendar, Target, Award, Trophy, Zap, Scale, Ruler, Edit2, X, Save, ChevronLeft, ChevronRight } from "lucide-react";
import { BottomNav } from "../components/BottomNav";
import { useTheme } from "../context/ThemeContext";
import { useTraining } from "../context/TrainingContext";

interface Measurement {
  start: string;
  current: string;
  target: string;
}

interface Measurements {
  weight: Measurement;
  waist: Measurement;
  chest: Measurement;
}

export function Progress() {
  const { theme } = useTheme();
  const {
    preferences,
    getCurrentWeek,
    getWeekProgress,
    isWorkoutCompleted,
    toggleWorkoutCompletion,
    completedWorkouts
  } = useTraining();

  const currentWeek = getCurrentWeek();
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [editingMeasurement, setEditingMeasurement] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<Measurements>(() => {
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('measurements') : null;
      return saved ? JSON.parse(saved) : {
        weight: { start: "", current: "", target: "" },
        waist: { start: "", current: "", target: "" },
        chest: { start: "", current: "", target: "" }
      };
    } catch (error) {
      console.warn('Error loading measurements:', error);
      return {
        weight: { start: "", current: "", target: "" },
        waist: { start: "", current: "", target: "" },
        chest: { start: "", current: "", target: "" }
      };
    }
  });
  const [tempMeasurement, setTempMeasurement] = useState<Measurement>({ start: "", current: "", target: "" });

  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('measurements', JSON.stringify(measurements));
      }
    } catch (error) {
      console.warn('Error saving measurements:', error);
    }
  }, [measurements]);

  const weekProgress = getWeekProgress(selectedWeek);
  const totalWorkoutsCompleted = completedWorkouts.length;
  
  // Calculate streak
  const streak = completedWorkouts.length > 0 
    ? Math.max(...completedWorkouts.map(w => {
        const workoutDate = new Date(w.date);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - workoutDate.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      }))
    : 0;
  
  const weeks = Array.from({ length: preferences.totalWeeks }, (_, i) => i + 1);
  
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-slate-800/50 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';
  const cardBgSolid = theme === 'dark'
    ? 'bg-slate-700'
    : 'bg-slate-200';
    
  const phases = [
    { weeks: [1, 2, 3, 4], title: "Basis & Conditie", color: "from-blue-500 to-cyan-500", icon: Target, focus: "Foundation" },
    { weeks: [5, 6, 7, 8], title: "Kracht & Spieropbouw", color: "from-purple-500 to-pink-500", icon: Zap, focus: "Strength" },
    { weeks: [9, 10, 11, 12], title: "Definitie & Uithouding", color: "from-orange-500 to-rose-500", icon: TrendingUp, focus: "Definition" },
  ];

  const currentPhase = phases.find(p => p.weeks.includes(selectedWeek)) || phases[0];

  const workoutDays = [
    "Maandag - Chest & Core",
    "Dinsdag - Legs & Glutes",
    "Woensdag - Cardio & HIIT",
    "Donderdag - Back & Biceps",
    "Vrijdag - Full Body",
    "Zaterdag - Upper Body",
    "Zondag - Lower Body"
  ].slice(0, preferences.daysPerWeek);

  return (
    <>
      <div className={`min-h-screen ${bgClass} pb-24`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-4 pt-12 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white/20 backdrop-blur-sm p-2 rounded-xl">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl text-white">Progressie</h1>
                <p className="text-white/90 text-sm">Track je transformatie</p>
              </div>
            </div>

            {/* Overall Progress */}
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white text-sm font-medium">{preferences.totalWeeks}-Weken Plan</span>
                <span className="text-white text-sm font-medium">Week {currentWeek}/{preferences.totalWeeks}</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden mb-4">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(currentWeek / preferences.totalWeeks) * 100}%` }}
                  transition={{ duration: 1 }}
                  className="h-full bg-white rounded-full"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="text-white text-2xl font-bold">{totalWorkoutsCompleted}</div>
                  <div className="text-white/80 text-xs">Workouts</div>
                </div>
                <div className="text-center">
                  <div className="text-white text-2xl font-bold">{streak}</div>
                  <div className="text-white/80 text-xs">Dagen streak</div>
                </div>
                <div className="text-center">
                  <div className="text-white text-2xl font-bold">{preferences.totalWeeks - currentWeek}</div>
                  <div className="text-white/80 text-xs">Weken nog</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="px-4 py-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <StatCard
              icon={<Zap className="w-6 h-6" />}
              title="Calorieën"
              value="~6,200"
              subtitle="verbrand"
              color="from-rose-500 to-pink-500"
              delay={0.1}
            />
            <StatCard
              icon={<Trophy className="w-6 h-6" />}
              title="Prestaties"
              value="Gold"
              subtitle="niveau"
              color="from-amber-500 to-orange-500"
              delay={0.2}
            />
          </div>

          {/* Week Timeline */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className={`text-lg ${textPrimary} font-medium`}>Week Selectie</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedWeek(Math.max(1, selectedWeek - 1))}
                  disabled={selectedWeek === 1}
                  className={`${cardBgSolid} ${textPrimary} p-2 rounded-lg disabled:opacity-30`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedWeek(Math.min(preferences.totalWeeks, selectedWeek + 1))}
                  disabled={selectedWeek === preferences.totalWeeks}
                  className={`${cardBgSolid} ${textPrimary} p-2 rounded-lg disabled:opacity-30`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {weeks.map((week) => {
                const phase = phases.find(p => p.weeks.includes(week)) || phases[0];
                const isCompleted = week < currentWeek;
                const isCurrent = week === currentWeek;
                
                return (
                  <motion.button
                    key={week}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedWeek(week)}
                    className={`relative flex-shrink-0 w-16 h-16 rounded-xl font-bold text-lg transition-all ${
                      selectedWeek === week
                        ? `bg-gradient-to-br ${phase.color} text-white shadow-lg`
                        : isCompleted
                        ? theme === 'dark'
                          ? "bg-green-500/20 text-green-400 border border-green-500/50"
                          : "bg-green-500/10 text-green-600 border border-green-500/30"
                        : isCurrent
                        ? theme === 'dark'
                          ? "bg-slate-700 text-white border-2 border-rose-400"
                          : "bg-white text-slate-900 border-2 border-rose-400 shadow-sm"
                        : theme === 'dark'
                          ? "bg-slate-800/50 text-slate-500 border border-slate-700"
                          : "bg-white text-slate-400 border border-slate-300 shadow-sm"
                    }`}
                  >
                    {week}
                    {isCompleted && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">
                        ✓
                      </div>
                    )}
                    {isCurrent && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-rose-400 rounded-full animate-pulse" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Current Phase */}
          <motion.div
            key={selectedWeek}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-gradient-to-br ${currentPhase.color} p-6 rounded-2xl mb-6 relative overflow-hidden`}
          >
            <div className="absolute top-0 right-0 opacity-10 -mt-8 -mr-4">
              <currentPhase.icon className="w-32 h-32" />
            </div>
            <div className="relative">
              <div className="text-white/80 text-sm mb-1 uppercase tracking-wider">
                Week {currentPhase.weeks[0]}-{currentPhase.weeks[3]}
              </div>
              <h3 className="text-2xl text-white mb-2 font-bold">{currentPhase.title}</h3>
              <div className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm inline-block">
                Focus: {currentPhase.focus}
              </div>
            </div>
          </motion.div>

          {/* Body Measurements */}
          <div className="mb-6">
            <h2 className={`text-lg ${textPrimary} font-medium mb-3`}>Metingen</h2>
            <div className="space-y-3">
              <MeasurementCard
                theme={theme}
                icon={<Scale className="w-5 h-5" />}
                label="Gewicht"
                unit="kg"
                color="from-blue-500 to-cyan-500"
                measurement={measurements.weight}
                onEdit={() => {
                  setTempMeasurement(measurements.weight);
                  setEditingMeasurement('weight');
                }}
                onSave={() => {
                  setMeasurements(prev => ({ ...prev, weight: tempMeasurement }));
                  setEditingMeasurement(null);
                }}
                onCancel={() => setEditingMeasurement(null)}
                isEditing={editingMeasurement === 'weight'}
                tempMeasurement={tempMeasurement}
                onInputChange={setTempMeasurement}
              />
              <MeasurementCard
                theme={theme}
                icon={<Ruler className="w-5 h-5" />}
                label="Taille"
                unit="cm"
                color="from-purple-500 to-pink-500"
                measurement={measurements.waist}
                onEdit={() => {
                  setTempMeasurement(measurements.waist);
                  setEditingMeasurement('waist');
                }}
                onSave={() => {
                  setMeasurements(prev => ({ ...prev, waist: tempMeasurement }));
                  setEditingMeasurement(null);
                }}
                onCancel={() => setEditingMeasurement(null)}
                isEditing={editingMeasurement === 'waist'}
                tempMeasurement={tempMeasurement}
                onInputChange={setTempMeasurement}
              />
              <MeasurementCard
                theme={theme}
                icon={<Ruler className="w-5 h-5" />}
                label="Borstomvang"
                unit="cm"
                color="from-rose-500 to-orange-500"
                measurement={measurements.chest}
                onEdit={() => {
                  setTempMeasurement(measurements.chest);
                  setEditingMeasurement('chest');
                }}
                onSave={() => {
                  setMeasurements(prev => ({ ...prev, chest: tempMeasurement }));
                  setEditingMeasurement(null);
                }}
                onCancel={() => setEditingMeasurement(null)}
                isEditing={editingMeasurement === 'chest'}
                tempMeasurement={tempMeasurement}
                onInputChange={setTempMeasurement}
              />
            </div>
          </div>

          {/* Weekly Checklist */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`${cardBg} backdrop-blur-sm border rounded-2xl p-5 mb-6`}
          >
            <h3 className={`text-lg ${textPrimary} font-medium mb-4`}>Week {selectedWeek} Status</h3>
            <div className="space-y-2">
              {workoutDays.map((day, index) => {
                const isCompleted = isWorkoutCompleted(selectedWeek, index);
                
                return (
                  <button
                    key={index}
                    onClick={() => toggleWorkoutCompletion(selectedWeek, index)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer hover:opacity-80 ${
                      isCompleted
                        ? theme === 'dark'
                          ? "bg-green-500/20 border border-green-500/50"
                          : "bg-green-500/10 border border-green-500/30"
                        : theme === 'dark'
                          ? "bg-slate-700/30 border border-slate-600"
                          : "bg-slate-100 border border-slate-200"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        isCompleted
                          ? "bg-green-500 border-green-500"
                          : theme === 'dark'
                            ? "border-slate-500 hover:border-slate-400"
                            : "border-slate-400 hover:border-slate-500"
                      }`}
                    >
                      {isCompleted && <span className="text-white text-xs">✓</span>}
                    </div>
                    <span className={`text-sm flex-1 text-left ${isCompleted ? "text-green-400" : textSecondary}`}>
                      {day}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Achievement Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className={`${cardBg} backdrop-blur-sm border rounded-2xl p-5 mb-6`}
          >
            <div className="flex items-center gap-2 mb-4">
              <Trophy className={`w-5 h-5 ${textPrimary}`} />
              <h3 className={`text-lg ${textPrimary} font-medium`}>Behaalde Badges</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 p-4 rounded-xl text-center">
                <Zap className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-white text-xs font-medium">First Week</div>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-4 rounded-xl text-center">
                <Award className="w-8 h-8 text-white mx-auto mb-2" />
                <div className="text-white text-xs font-medium">5 Workouts</div>
              </div>
              <div className={`${theme === 'dark' ? 'bg-slate-700/50' : 'bg-slate-200'} p-4 rounded-xl text-center opacity-50`}>
                <Target className={`w-8 h-8 ${textSecondary} mx-auto mb-2`} />
                <div className={`${textSecondary} text-xs font-medium`}>Week 4</div>
              </div>
            </div>
          </motion.div>

          {/* Motivation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="bg-gradient-to-br from-rose-500 to-pink-500 p-6 rounded-2xl text-center"
          >
            <TrendingUp className="w-12 h-12 text-white mx-auto mb-3" />
            <h3 className="text-xl text-white mb-2 font-bold">Keep Going!</h3>
            <p className="text-white/90 text-sm">
              Je bent {Math.round((currentWeek / preferences.totalWeeks) * 100)}% van je doel. Elke workout telt!
            </p>
          </motion.div>
        </div>
      </div>

      <BottomNav />
    </>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  subtitle: string;
  color: string;
  delay: number;
}

function StatCard({ icon, title, value, subtitle, color, delay }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`bg-gradient-to-br ${color} p-5 rounded-2xl`}
    >
      <div className="text-white mb-2">{icon}</div>
      <div className="text-white/80 text-xs mb-1 uppercase tracking-wider">{title}</div>
      <div className="text-2xl text-white font-bold mb-1">{value}</div>
      <div className="text-white/70 text-xs">{subtitle}</div>
    </motion.div>
  );
}

interface MeasurementCardProps {
  theme: string;
  icon: React.ReactNode;
  label: string;
  unit: string;
  color: string;
  measurement: Measurement;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  isEditing: boolean;
  tempMeasurement: Measurement;
  onInputChange: (measurement: Measurement) => void;
}

function MeasurementCard({ theme, icon, label, unit, color, measurement, onEdit, onSave, onCancel, isEditing, tempMeasurement, onInputChange }: MeasurementCardProps) {
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const inputBg = theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100';
  const cardBg = theme === 'dark'
    ? 'bg-slate-800/50 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';
  
  return (
    <div className={`${cardBg} border rounded-xl p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`bg-gradient-to-br ${color} p-2 rounded-lg text-white`}>
            {icon}
          </div>
          <h4 className={`${textPrimary} font-medium`}>{label}</h4>
        </div>
        {!isEditing && (
          <button
            className="text-blue-400 hover:text-blue-300 transition-colors"
            onClick={onEdit}
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {isEditing ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className={`${textSecondary} text-xs w-12`}>Start</div>
            <input
              type="number"
              value={tempMeasurement.start}
              onChange={(e) => onInputChange({ ...tempMeasurement, start: e.target.value })}
              placeholder="0"
              className={`flex-1 ${inputBg} ${textPrimary} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            <span className={`${textSecondary} text-sm`}>{unit}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`${textSecondary} text-xs w-12`}>Nu</div>
            <input
              type="number"
              value={tempMeasurement.current}
              onChange={(e) => onInputChange({ ...tempMeasurement, current: e.target.value })}
              placeholder="0"
              className={`flex-1 ${inputBg} ${textPrimary} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            <span className={`${textSecondary} text-sm`}>{unit}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`${textSecondary} text-xs w-12`}>Doel</div>
            <input
              type="number"
              value={tempMeasurement.target}
              onChange={(e) => onInputChange({ ...tempMeasurement, target: e.target.value })}
              placeholder="0"
              className={`flex-1 ${inputBg} ${textPrimary} px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            <span className={`${textSecondary} text-sm`}>{unit}</span>
          </div>
          <div className="flex gap-2 pt-2">
            <button
              className={`flex-1 ${theme === 'dark' ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-200 hover:bg-slate-300'} ${textPrimary} px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2`}
              onClick={onCancel}
            >
              <X className="w-4 h-4" />
              Annuleer
            </button>
            <button
              className="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
              onClick={onSave}
            >
              <Save className="w-4 h-4" />
              Opslaan
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <div className={`${textSecondary} text-xs mb-1`}>Start</div>
            <div className={textSecondary}>
              {measurement.start || "--"} {unit}
            </div>
          </div>
          <div>
            <div className={`${textSecondary} text-xs mb-1`}>Nu</div>
            <div className={`${textPrimary} font-medium`}>
              {measurement.current || "--"} {unit}
            </div>
          </div>
          <div>
            <div className={`${textSecondary} text-xs mb-1`}>Doel</div>
            <div className="text-green-400">
              {measurement.target || "--"} {unit}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}