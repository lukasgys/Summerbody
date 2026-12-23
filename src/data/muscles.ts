/** De spieren die de tekeningen kunnen kleuren. De naam is meteen de tekst in de app. */
export const MUSCLES = ['borst', 'schouders', 'triceps', 'biceps', 'buik', 'schuine buikspieren', 'rug', 'bovenrug', 'onderrug', 'billen', 'bovenbenen', 'hamstrings', 'kuiten'] as const;
export type Muscle = (typeof MUSCLES)[number];

export interface Work {
  /** Doet het meeste werk. */
  main: Muscle[];
  /** Helpt mee. */
  help: Muscle[];
}

const push: Work = { main: ['borst'], help: ['schouders', 'triceps'] };
const legs: Work = { main: ['bovenbenen', 'billen'], help: ['hamstrings'] };
const jump: Work = { main: ['bovenbenen', 'billen'], help: ['hamstrings', 'kuiten'] };
const climb: Work = { main: ['buik'], help: ['schouders', 'bovenbenen'] };
const plankOut: Work = { main: ['buik'], help: ['schouders', 'billen'] };
const row: Work = { main: ['rug'], help: ['biceps', 'bovenrug'] };
const dip: Work = { main: ['triceps'], help: ['borst', 'schouders'] };
const burpee: Work = { main: ['bovenbenen', 'borst'], help: ['schouders', 'triceps', 'buik'] };
const knees: Work = { main: ['bovenbenen'], help: ['buik', 'kuiten'] };

/** Rekken, yoga en rollen staan er niet bij: daar doet geen enkele spier het zware werk. */
const WORK: Record<string, Work> = {
  'Push-Ups': push,
  'Push-Ups (Wide Grip)': push,
  'Wide Push-Ups': push,
  'Diamond Push-Ups': dip,
  'Push-Ups op je knieën': push,
  'Push-Ups met voeten hoog': { main: ['borst', 'schouders'], help: ['triceps', 'buik'] },
  'Archer Push-Ups': push,
  'Push-Ups met één arm': { main: ['borst', 'triceps'], help: ['schouders', 'buik'] },
  'Rows met gebogen knieën': row,
  'Rows met voeten hoog': row,
  'Rows met pauze': row,
  'Rows met één arm': row,
  'Squats naar een stoel': legs,
  'Cossack Squats': legs,
  'Squats op één been naar een stoel': legs,
  'Pistol Squats': legs,
  'Plank op je knieën': { main: ['buik'], help: ['schuine buikspieren', 'schouders'] },
  'Plank op één been': { main: ['buik'], help: ['billen', 'schouders'] },
  'Lange Plank': { main: ['buik'], help: ['schuine buikspieren', 'schouders'] },
  'L-Sit (tussen 2 stoelen)': { main: ['buik'], help: ['bovenbenen', 'triceps'] },
  'Pike Push-Ups': { main: ['schouders'], help: ['triceps', 'bovenrug'] },
  Plank: { main: ['buik'], help: ['schuine buikspieren', 'schouders'] },
  'Mountain Climbers': climb,
  'Trage Mountain Climbers': climb,
  'Leg Raises': { main: ['buik'], help: ['bovenbenen'] },
  'Bicycle Crunches': { main: ['buik', 'schuine buikspieren'], help: ['bovenbenen'] },
  Squats: legs,
  'Squats met pauze': legs,
  Lunges: legs,
  'Lunges naar achter': legs,
  'Bulgarian Split Squats': legs,
  'Jump Squats': jump,
  'Jump Lunges': jump,
  'Glute Bridges': { main: ['billen'], help: ['hamstrings', 'onderrug'] },
  'Calf Raises': { main: ['kuiten'], help: [] },
  'Jumping Jacks': { main: ['kuiten', 'schouders'], help: ['bovenbenen', 'billen'] },
  'Step Jacks': { main: ['schouders'], help: ['bovenbenen', 'billen'] },
  'High Knees': knees,
  'Marcheren op de plaats': knees,
  Burpees: burpee,
  'Burpees zonder sprong': burpee,
  'Plank Jacks': plankOut,
  'Plank met zijstap': plankOut,
  'Inverted Rows (onder tafel)': row,
  'Doorway Rows': row,
  'Superman Raises': { main: ['onderrug'], help: ['billen', 'schouders'] },
  'Reverse Plank': { main: ['billen', 'hamstrings'], help: ['onderrug', 'schouders'] },
  'Prone Y-Raises': { main: ['bovenrug'], help: ['schouders', 'onderrug'] },
  'Dips (tussen 2 stoelen)': dip,
  'Tricep Dips': dip,
  'Plank to Downward Dog': { main: ['schouders'], help: ['buik', 'hamstrings'] },
  'Arm Circles': { main: ['schouders'], help: ['bovenrug'] },
  Walking: { main: ['bovenbenen', 'kuiten'], help: ['billen', 'hamstrings'] },
};

const NONE: Work = { main: [], help: [] };
export const workOf = (name: string): Work => WORK[name] ?? NONE;

/** Oefeningen voor dezelfde spieren, de beste keuze eerst. */
export const SWAPS: Record<string, string[]> = {
  'Push-Ups': ['Wide Push-Ups', 'Diamond Push-Ups', 'Dips (tussen 2 stoelen)'],
  'Push-Ups (Wide Grip)': ['Push-Ups', 'Diamond Push-Ups', 'Dips (tussen 2 stoelen)'],
  'Wide Push-Ups': ['Push-Ups', 'Diamond Push-Ups', 'Dips (tussen 2 stoelen)'],
  'Diamond Push-Ups': ['Tricep Dips', 'Dips (tussen 2 stoelen)', 'Wide Push-Ups'],
  'Pike Push-Ups': ['Plank to Downward Dog', 'Arm Circles', 'Wide Push-Ups'],
  'Push-Ups op je knieën': ['Push-Ups', 'Tricep Dips'],
  'Push-Ups met voeten hoog': ['Push-Ups', 'Wide Push-Ups', 'Diamond Push-Ups'],
  'Archer Push-Ups': ['Push-Ups', 'Wide Push-Ups', 'Diamond Push-Ups'],
  'Push-Ups met één arm': ['Push-Ups', 'Diamond Push-Ups', 'Dips (tussen 2 stoelen)'],
  'Rows met gebogen knieën': ['Doorway Rows', 'Prone Y-Raises'],
  'Rows met voeten hoog': ['Inverted Rows (onder tafel)', 'Doorway Rows', 'Prone Y-Raises'],
  'Rows met pauze': ['Inverted Rows (onder tafel)', 'Doorway Rows', 'Prone Y-Raises'],
  'Rows met één arm': ['Inverted Rows (onder tafel)', 'Doorway Rows', 'Prone Y-Raises'],
  'Squats naar een stoel': ['Squats', 'Lunges naar achter', 'Glute Bridges'],
  'Cossack Squats': ['Squats', 'Squats met pauze', 'Lunges naar achter'],
  'Squats op één been naar een stoel': ['Squats', 'Bulgarian Split Squats', 'Lunges naar achter'],
  'Pistol Squats': ['Squats', 'Bulgarian Split Squats', 'Lunges naar achter'],
  'Plank op je knieën': ['Plank', 'Leg Raises', 'Trage Mountain Climbers'],
  'Plank op één been': ['Plank', 'Leg Raises', 'Bicycle Crunches'],
  'Lange Plank': ['Plank', 'Leg Raises', 'Bicycle Crunches'],
  'L-Sit (tussen 2 stoelen)': ['Plank', 'Leg Raises', 'Bicycle Crunches'],
  Plank: ['Leg Raises', 'Bicycle Crunches', 'Trage Mountain Climbers'],
  'Mountain Climbers': ['Trage Mountain Climbers', 'Bicycle Crunches', 'Plank'],
  'Trage Mountain Climbers': ['Bicycle Crunches', 'Plank', 'Leg Raises'],
  'Leg Raises': ['Bicycle Crunches', 'Plank', 'Trage Mountain Climbers'],
  'Bicycle Crunches': ['Leg Raises', 'Trage Mountain Climbers', 'Plank'],
  Squats: ['Squats met pauze', 'Lunges naar achter', 'Bulgarian Split Squats'],
  'Squats met pauze': ['Lunges naar achter', 'Squats', 'Bulgarian Split Squats'],
  Lunges: ['Lunges naar achter', 'Bulgarian Split Squats', 'Squats met pauze'],
  'Lunges naar achter': ['Lunges', 'Squats', 'Bulgarian Split Squats'],
  'Bulgarian Split Squats': ['Lunges naar achter', 'Lunges', 'Squats met pauze'],
  'Jump Squats': ['Squats met pauze', 'Jump Lunges', 'Lunges naar achter'],
  'Jump Lunges': ['Lunges naar achter', 'Jump Squats', 'Squats'],
  'Glute Bridges': ['Reverse Plank', 'Lunges naar achter', 'Squats met pauze'],
  'Calf Raises': ['Jumping Jacks', 'High Knees', 'Marcheren op de plaats'],
  'Jumping Jacks': ['Step Jacks', 'Arm Circles', 'Calf Raises'],
  'Step Jacks': ['Arm Circles', 'Plank to Downward Dog', 'Pike Push-Ups'],
  'High Knees': ['Marcheren op de plaats', 'Jump Squats', 'Squats'],
  'Marcheren op de plaats': ['Squats', 'Lunges', 'Squats met pauze'],
  Burpees: ['Burpees zonder sprong', 'Jump Squats', 'Squats'],
  'Burpees zonder sprong': ['Squats', 'Push-Ups', 'Lunges'],
  'Plank Jacks': ['Plank met zijstap', 'Plank', 'Bicycle Crunches'],
  'Plank met zijstap': ['Plank', 'Bicycle Crunches', 'Leg Raises'],
  'Inverted Rows (onder tafel)': ['Prone Y-Raises', 'Doorway Rows'],
  'Doorway Rows': ['Inverted Rows (onder tafel)', 'Prone Y-Raises'],
  'Superman Raises': ['Glute Bridges', 'Reverse Plank', 'Prone Y-Raises'],
  'Reverse Plank': ['Glute Bridges', 'Lunges naar achter', 'Superman Raises'],
  'Prone Y-Raises': ['Arm Circles', 'Pike Push-Ups', 'Doorway Rows'],
  'Dips (tussen 2 stoelen)': ['Tricep Dips', 'Diamond Push-Ups', 'Wide Push-Ups'],
  'Tricep Dips': ['Dips (tussen 2 stoelen)', 'Diamond Push-Ups', 'Push-Ups'],
  'Plank to Downward Dog': ['Pike Push-Ups', 'Step Jacks', 'Push-Ups'],
  'Arm Circles': ['Plank to Downward Dog', 'Prone Y-Raises', 'Step Jacks'],
};
