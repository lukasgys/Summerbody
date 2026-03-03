import { useState } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, Flame, Beef, Wheat, Droplet, ChevronLeft, ChevronRight, Settings } from "lucide-react";
import { nutritionData } from "../data/workoutData";
import { BottomNav } from "../components/BottomNav";
import { useTheme } from "../context/ThemeContext";
import { useTraining } from "../context/TrainingContext";

export function NutritionPlan() {
  const [selectedDay, setSelectedDay] = useState<keyof typeof nutritionData.weekdays>("monday");
  const { weekdays, tips } = nutritionData;
  const meals = weekdays[selectedDay];
  const { theme } = useTheme();
  const { nutritionTarget, userProfile } = useTraining();

  const days = [
    { key: "monday" as const, name: "Ma", fullName: "Maandag" },
    { key: "tuesday" as const, name: "Di", fullName: "Dinsdag" },
    { key: "wednesday" as const, name: "Wo", fullName: "Woensdag" },
    { key: "thursday" as const, name: "Do", fullName: "Donderdag" },
    { key: "friday" as const, name: "Vr", fullName: "Vrijdag" },
    { key: "saturday" as const, name: "Za", fullName: "Zaterdag" },
    { key: "sunday" as const, name: "Zo", fullName: "Zondag" },
  ];

  const currentDay = days.find(d => d.key === selectedDay)!;
  
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-slate-800/50 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';

  return (
    <>
      <div className={`min-h-screen ${bgClass} pb-24`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-600 px-4 pt-12 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl text-white mb-2">Voedingsplan</h1>
            <p className="text-base text-white/90">
              Optimaal maaltijdschema
            </p>
          </motion.div>
        </div>

        <div className="px-4 py-6">
          {/* Daily Macros */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${cardBg} backdrop-blur-sm border rounded-2xl p-5 mb-6`}
          >
            <h2 className={`text-lg ${textPrimary} mb-4 text-center font-medium`}>Dagelijkse Macro's</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-rose-500 to-pink-500 p-4 rounded-xl text-center">
                <Flame className="w-6 h-6 text-white mx-auto mb-1" />
                <div className="text-white/80 text-xs mb-1">Calorieën</div>
                <div className="text-2xl text-white font-bold">{nutritionTarget.calories}</div>
              </div>
              <div className="bg-gradient-to-br from-red-500 to-orange-500 p-4 rounded-xl text-center">
                <Beef className="w-6 h-6 text-white mx-auto mb-1" />
                <div className="text-white/80 text-xs mb-1">Proteïne</div>
                <div className="text-2xl text-white font-bold">{nutritionTarget.protein}</div>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-yellow-500 p-4 rounded-xl text-center">
                <Wheat className="w-6 h-6 text-white mx-auto mb-1" />
                <div className="text-white/80 text-xs mb-1">Koolhydraten</div>
                <div className="text-2xl text-white font-bold">{nutritionTarget.carbs}</div>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-4 rounded-xl text-center">
                <Droplet className="w-6 h-6 text-white mx-auto mb-1" />
                <div className="text-white/80 text-xs mb-1">Vetten</div>
                <div className="text-2xl text-white font-bold">{nutritionTarget.fats}</div>
              </div>
            </div>
          </motion.div>

          {/* Day Selector Pills */}
          <div className="mb-6">
            <h2 className={`text-lg ${textPrimary} font-medium mb-3`}>Dag selectie</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {days.map((day) => (
                <motion.button
                  key={day.key}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDay(day.key)}
                  className={`flex-shrink-0 px-5 py-3 rounded-xl font-medium transition-all ${
                    selectedDay === day.key
                      ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg"
                      : theme === 'dark' 
                        ? "bg-slate-800/50 text-slate-400 border border-slate-700"
                        : "bg-white text-slate-600 border border-slate-200 shadow-sm"
                  }`}
                >
                  <div className="text-xs mb-1">{day.name}</div>
                  <div className={`text-sm ${selectedDay === day.key ? "font-bold" : ""}`}>
                    {day.fullName}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Meals */}
          <motion.div
            key={selectedDay}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4 mb-6"
          >
            <MobileMealCard
              title="Ontbijt (7:00)"
              meal={meals.breakfast}
              gradient="from-amber-500 to-orange-500"
              delay={0.1}
            />
            <MobileMealCard
              title="Snack 1 (10:00)"
              meal={meals.snack1}
              gradient="from-blue-500 to-cyan-500"
              delay={0.2}
            />
            <MobileMealCard
              title="Lunch (12:30)"
              meal={meals.lunch}
              gradient="from-green-500 to-emerald-500"
              delay={0.3}
            />
            <MobileMealCard
              title="Snack 2 (16:00)"
              meal={meals.snack2}
              gradient="from-purple-500 to-fuchsia-500"
              delay={0.4}
            />
            <MobileMealCard
              title="Diner (19:00)"
              meal={meals.dinner}
              gradient="from-rose-500 to-pink-500"
              delay={0.5}
            />
          </motion.div>

          {/* Tips Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className={`${cardBg} backdrop-blur-sm border rounded-2xl p-5 mb-6`}
          >
            <h3 className={`text-lg ${textPrimary} mb-4 font-medium`}>🎯 Voedingstips</h3>
            <div className="space-y-3">
              {tips.map((tip, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.05 }}
                  className="flex items-start gap-3 text-sm"
                >
                  <span className="text-lg flex-shrink-0">✅</span>
                  <p className={textSecondary}>{tip}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className={`${theme === 'dark' ? 'bg-slate-800/30 border-slate-700' : 'bg-white border-slate-200 shadow-sm'} border rounded-xl p-4`}
          >
            <p className={`${textSecondary} text-sm text-center`}>
              💡 <span className={`${textPrimary} font-medium`}>Tip:</span> Pas calorieën aan op basis van je gewicht en activiteitsniveau.
            </p>
          </motion.div>
        </div>
      </div>

      <BottomNav />
    </>
  );
}

interface MobileMealCardProps {
  title: string;
  meal: {
    name: string;
    calories: string;
    protein: string;
    carbs: string;
    fats: string;
    items: string[];
    image: string;
  };
  gradient: string;
  delay: number;
}

function MobileMealCard({ title, meal, gradient, delay }: MobileMealCardProps) {
  const { theme } = useTheme();
  
  const cardBg = theme === 'dark'
    ? 'bg-slate-800/50 backdrop-blur-sm border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';
  const headerBg = theme === 'dark'
    ? 'bg-slate-700/30'
    : 'bg-slate-50';
  const macroBg = theme === 'dark'
    ? 'bg-slate-700/50'
    : 'bg-slate-50';
  const textColor = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const itemsTextColor = theme === 'dark' ? 'text-slate-200' : 'text-slate-700';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`${cardBg} border rounded-2xl overflow-hidden`}
    >
      {/* Header */}
      <div className={`relative p-4 ${headerBg}`}>
        <div className={`inline-block bg-gradient-to-r ${gradient} text-white px-4 py-2 rounded-lg text-sm font-medium mb-2`}>
          {title}
        </div>
        <h3 className={`text-xl ${textColor}`}>{meal.name}</h3>
      </div>

      {/* Details */}
      <div className="p-4">
        {/* Macros */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className={`${macroBg} p-2 rounded-lg text-center`}>
            <div className="text-rose-400 text-xs mb-1">Kcal</div>
            <div className={`${textColor} text-sm`}>{meal.calories}</div>
          </div>
          <div className={`${macroBg} p-2 rounded-lg text-center`}>
            <div className="text-red-400 text-xs mb-1">Eiwit</div>
            <div className={`${textColor} text-sm`}>{meal.protein}</div>
          </div>
          <div className={`${macroBg} p-2 rounded-lg text-center`}>
            <div className="text-amber-400 text-xs mb-1">KH</div>
            <div className={`${textColor} text-sm`}>{meal.carbs}</div>
          </div>
          <div className={`${macroBg} p-2 rounded-lg text-center`}>
            <div className="text-blue-400 text-xs mb-1">Vet</div>
            <div className={`${textColor} text-sm`}>{meal.fats}</div>
          </div>
        </div>

        {/* Ingredients */}
        <div className={`bg-gradient-to-r ${gradient}/20 border ${
          theme === 'dark' ? 'border-white/10' : 'border-slate-200'
        } rounded-xl p-3`}>
          <div className={`${textColor} text-sm mb-2`}>📋 Ingrediënten:</div>
          <ul className="space-y-1">
            {meal.items.map((item, index) => (
              <li key={index} className={`${itemsTextColor} text-sm flex items-start gap-2`}>
                <span className="text-green-400 mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
}