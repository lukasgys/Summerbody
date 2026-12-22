import type { Exercise } from '../lib/types';

/** Zachtere versie zonder sprongen, met dezelfde sets en rust. */
const LOW_IMPACT: Record<string, Pick<Exercise, 'name' | 'tip'> & { reps?: string }> = {
  'Jump Squats': { name: 'Squats met pauze', tip: 'Wacht onderin 2 tellen en kom rustig omhoog' },
  'Jumping Jacks': { name: 'Step Jacks', tip: 'Stap opzij in plaats van te springen, armen boven je hoofd' },
  'High Knees': { name: 'Marcheren op de plaats', tip: 'Til je knieën tot heuphoogte, één voet blijft op de grond' },
  Burpees: { name: 'Burpees zonder sprong', tip: 'Stap naar achter in plank, stap terug en strek je uit' },
  'Jump Lunges': { name: 'Lunges naar achter', tip: 'Stap naar achter en wissel rustig van been' },
  'Plank Jacks': { name: 'Plank met zijstap', tip: 'Tik om de beurt met één voet opzij' },
  'Mountain Climbers': { name: 'Trage Mountain Climbers', tip: 'Breng om de beurt een knie naar je borst, zonder te springen' },
};

export const applyImpact = (exercises: Exercise[], lowImpact: boolean): Exercise[] =>
  lowImpact ? exercises.map((e) => ({ ...e, ...LOW_IMPACT[e.name] })) : exercises;

/** Wat je kunt doen als een oefening nog te zwaar is. */
export const EASIER: Record<string, string> = {
  'Push-Ups': 'Zet je knieën op de grond, of duw je af tegen een muur.',
  'Push-Ups (Wide Grip)': 'Zet je knieën op de grond, of duw je af tegen een muur.',
  'Wide Push-Ups': 'Zet je knieën op de grond, of duw je af tegen een muur.',
  'Pike Push-Ups': 'Doe gewone push-ups met je handen op een stevige bank.',
  'Diamond Push-Ups': 'Zet je knieën op de grond en je handen iets verder uit elkaar.',
  Plank: 'Steun op je knieën, of hou het 20 seconden vol.',
  'Mountain Climbers': 'Zet je handen op een stevige bank en wissel traag.',
  'Leg Raises': 'Buig je knieën, of doe één been per keer.',
  Squats: 'Ga zitten op een stoel en sta weer op.',
  Lunges: 'Hou je vast aan een stoel en zak minder diep.',
  'Jump Squats': 'Laat de sprong weg.',
  'Bulgarian Split Squats': 'Doe gewone lunges met steun van een stoel.',
  'Calf Raises': 'Steun met je handen tegen de muur.',
  Burpees: 'Stap naar achter in plaats van te springen.',
  'Jump Lunges': 'Stap naar achter in plaats van te springen.',
  'High Knees': 'Marcheer op de plaats.',
  'Jumping Jacks': 'Stap opzij in plaats van te springen.',
  'Plank Jacks': 'Tik om de beurt met één voet opzij.',
  'Inverted Rows (onder tafel)': 'Buig je knieën en zet je voeten dichterbij.',
  'Superman Raises': 'Til alleen je armen op, of alleen je benen.',
  'Reverse Plank': 'Buig je knieën en maak een tafel met je lichaam.',
  'Doorway Rows': 'Sta rechter, dan trek je minder gewicht.',
  'Dips (tussen 2 stoelen)': 'Steun op één stevige bank achter je, met gebogen knieën.',
  'Tricep Dips': 'Zet je voeten dichterbij en buig je knieën.',
  'Bicycle Crunches': 'Hou één voet op de grond en ga trager.',
  'Glute Bridges': 'Til je heupen minder hoog en hou 1 tel vast.',
  'Foam Rolling': 'Geen roller? Rol met een tennisbal of rek gewoon wat langer.',
};
