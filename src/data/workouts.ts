import type { DayKey, Workout } from '../lib/types';

export const workouts: Record<DayKey, Workout> = {
  monday: {
    title: "Borst & core",
    exercises: [
      {
        name: "Push-Ups",
        sets: 4,
        reps: "12-14 herhalingen",
        rest: 60,
        tip: "Houd je core strak, ellebogen 45° naar buiten"
      },
      {
        name: "Pike Push-Ups",
        sets: 3,
        reps: "10-12 herhalingen",
        rest: 60,
        tip: "Focus op schouders, billen omhoog"
      },
      {
        name: "Diamond Push-Ups",
        sets: 3,
        reps: "8-10 herhalingen",
        rest: 60,
        tip: "Handen dicht bij elkaar, focus op triceps"
      },
      {
        name: "Plank",
        sets: 3,
        reps: "45-60 sec vasthouden",
        rest: 45,
        tip: "Rechte lijn van hoofd tot voeten"
      },
      {
        name: "Mountain Climbers",
        sets: 4,
        reps: "20 per been",
        rest: 45,
        tip: "Snel tempo, span je core aan"
      },
      {
        name: "Leg Raises",
        sets: 3,
        reps: "14 herhalingen",
        rest: 60,
        tip: "Langzaam neerlaten, onderrug op de grond"
      }
    ]
  },
  tuesday: {
    title: "Benen & billen",
    exercises: [
      {
        name: "Squats",
        sets: 4,
        reps: "14-20 herhalingen",
        rest: 60,
        tip: "Knieën achter tenen, billen naar achteren"
      },
      {
        name: "Lunges",
        sets: 4,
        reps: "12 per been",
        rest: 60,
        tip: "Stap groot genoeg, knie 90°"
      },
      {
        name: "Jump Squats",
        sets: 3,
        reps: "14 herhalingen",
        rest: 60,
        tip: "Explosief springen, zacht landen"
      },
      {
        name: "Bulgarian Split Squats",
        sets: 3,
        reps: "10 per been",
        rest: 60,
        tip: "Achterbeen op verhoging, focus op voorbeen"
      },
      {
        name: "Glute Bridges",
        sets: 4,
        reps: "20 herhalingen",
        rest: 45,
        tip: "Druk heupen omhoog, span billen aan"
      },
      {
        name: "Calf Raises",
        sets: 3,
        reps: "24 herhalingen",
        rest: 45,
        tip: "Volledig op tenen, langzaam neerlaten"
      }
    ]
  },
  wednesday: {
    title: "Cardio & HIIT",
    exercises: [
      {
        name: "Jumping Jacks",
        sets: 4,
        reps: "30 herhalingen",
        rest: 30,
        tip: "Snel tempo, blijf op de tenen"
      },
      {
        name: "High Knees",
        sets: 4,
        reps: "40 (20 per been)",
        rest: 30,
        tip: "Knieën omhoog tot heuphoogte"
      },
      {
        name: "Burpees",
        sets: 4,
        reps: "12 herhalingen",
        rest: 60,
        tip: "Volledig naar beneden, explosief springen"
      },
      {
        name: "Mountain Climbers",
        sets: 4,
        reps: "30 herhalingen",
        rest: 45,
        tip: "Maximale snelheid, core strak"
      },
      {
        name: "Jump Lunges",
        sets: 3,
        reps: "20 (10 per been)",
        rest: 60,
        tip: "Wissel been in de lucht"
      },
      {
        name: "Plank Jacks",
        sets: 3,
        reps: "20 herhalingen",
        rest: 45,
        tip: "Plank positie, spring benen uit en in"
      }
    ]
  },
  thursday: {
    title: "Rug & biceps",
    exercises: [
      {
        name: "Inverted Rows (onder tafel)",
        sets: 4,
        reps: "10-12 herhalingen",
        rest: 90,
        tip: "Ga onder stevige tafel liggen, pak rand vast en trek jezelf omhoog"
      },
      {
        name: "Superman Raises",
        sets: 3,
        reps: "14 herhalingen",
        rest: 45,
        tip: "Op buik, til armen en benen tegelijk op, span je onderrug aan"
      },
      {
        name: "Reverse Plank",
        sets: 3,
        reps: "30-45 sec vasthouden",
        rest: 60,
        tip: "Zit met handen achter je, til heupen omhoog tot rechte lijn"
      },
      {
        name: "Wide Push-Ups",
        sets: 3,
        reps: "12 herhalingen",
        rest: 60,
        tip: "Handen breed uit elkaar, focus op borst en schouders"
      },
      {
        name: "Doorway Rows",
        sets: 3,
        reps: "12 herhalingen",
        rest: 45,
        tip: "Sta in deuropening, pak zijkanten vast, leun achterover en trek"
      },
      {
        name: "Prone Y-Raises",
        sets: 3,
        reps: "14 herhalingen",
        rest: 60,
        tip: "Op buik, armen in Y-vorm omhoog, span je bovenrug aan"
      }
    ]
  },
  friday: {
    title: "Full body & core",
    exercises: [
      {
        name: "Push-Ups",
        sets: 3,
        reps: "14 herhalingen",
        rest: 60,
        tip: "Gecontroleerd tempo"
      },
      {
        name: "Squats",
        sets: 3,
        reps: "20 herhalingen",
        rest: 60,
        tip: "Diep zakken, explosief omhoog"
      },
      {
        name: "Dips (tussen 2 stoelen)",
        sets: 3,
        reps: "12 herhalingen",
        rest: 60,
        tip: "Ellebogen achterwaarts, borst vooruit"
      },
      {
        name: "Lunges",
        sets: 3,
        reps: "12 per been",
        rest: 60,
        tip: "Alterneren, stabiele beweging"
      },
      {
        name: "Bicycle Crunches",
        sets: 4,
        reps: "20 per kant",
        rest: 45,
        tip: "Draai goed door, raak elleboog aan knie"
      },
      {
        name: "Plank",
        sets: 3,
        reps: "60 sec vasthouden",
        rest: 60,
        tip: "Laatste set tot je niet meer kunt"
      }
    ]
  },
  saturday: {
    title: "Bovenlichaam",
    exercises: [
      {
        name: "Push-Ups (Wide Grip)",
        sets: 4,
        reps: "14 herhalingen",
        rest: 60,
        tip: "Brede grip voor extra nadruk op de borst"
      },
      {
        name: "Pike Push-Ups",
        sets: 3,
        reps: "12 herhalingen",
        rest: 60,
        tip: "Focus op schouders"
      },
      {
        name: "Tricep Dips",
        sets: 3,
        reps: "14 herhalingen",
        rest: 60,
        tip: "Ellebogen naar achter"
      },
      {
        name: "Plank to Downward Dog",
        sets: 3,
        reps: "12 herhalingen",
        rest: 45,
        tip: "Vloeiende beweging"
      },
      {
        name: "Arm Circles",
        sets: 3,
        reps: "30 sec per richting",
        rest: 45,
        tip: "Houd je schouders warm"
      }
    ]
  },
  sunday: {
    title: "Actief herstel",
    exercises: [
      {
        name: "Yoga Flow",
        sets: 3,
        reps: "5 min per ronde",
        rest: 60,
        tip: "Rustige ademhaling"
      },
      {
        name: "Light Stretching",
        sets: 1,
        reps: "10 min",
        rest: 0,
        tip: "Alle spiergroepen"
      },
      {
        name: "Walking",
        sets: 1,
        reps: "20-30 min",
        rest: 0,
        tip: "Rustig tempo, buitenlucht"
      },
      {
        name: "Foam Rolling",
        sets: 1,
        reps: "10 min",
        rest: 0,
        tip: "Focus op stijve spieren"
      }
    ]
  }
};
