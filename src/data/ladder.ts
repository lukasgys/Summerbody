import type { Exercise, Line, Rung, Rungs } from '../lib/types';

export const LINES: Line[] = ['push', 'pull', 'legs', 'core'];
export const TOP: Rung = 5;
/** Waar iedereen begint die al een beetje traint: de gewone oefeningen uit het schema. */
export const NORMAL: Rungs = { push: 2, pull: 2, legs: 2, core: 2 };
export const BEGINNER: Rungs = { push: 1, pull: 1, legs: 1, core: 1 };

export interface Step extends Pick<Exercise, 'name' | 'reps' | 'tip'> {
  /** Zoveel moet je in twee sets van dezelfde training halen voor het volgende level. Op het hoogste level staat hier niets. */
  goal?: number;
}

/** Vijf oefeningen per beweging, telkens iets zwaarder. Level 2 is de oefening uit het schema zelf. */
export const LADDER: Record<Line, [Step, Step, Step, Step, Step]> = {
  push: [
    { name: 'Push-Ups op je knieën', reps: '10-12 herhalingen', tip: 'Rechte lijn van je knieën tot je hoofd', goal: 14 },
    { name: 'Push-Ups', reps: '12-14 herhalingen', tip: 'Houd je core strak, ellebogen 45° naar buiten', goal: 16 },
    { name: 'Push-Ups met voeten hoog', reps: '8-10 herhalingen', tip: 'Zet je stoel tegen de muur, zodat ze niet wegschuift', goal: 14 },
    { name: 'Archer Push-Ups', reps: '6-8 herhalingen', tip: 'Eén arm werkt, de andere blijft bijna gestrekt', goal: 12 },
    { name: 'Push-Ups met één arm', reps: '4-6 per arm', tip: 'Zet je voeten ver uit elkaar voor je evenwicht' },
  ],
  pull: [
    { name: 'Rows met gebogen knieën', reps: '10-12 herhalingen', tip: 'Test eerst of je tafel stevig staat. Duw mee met je voeten', goal: 14 },
    { name: 'Inverted Rows (onder tafel)', reps: '10-12 herhalingen', tip: 'Ga onder stevige tafel liggen, pak rand vast en trek jezelf omhoog', goal: 14 },
    { name: 'Rows met voeten hoog', reps: '8-10 herhalingen', tip: 'Test eerst of je tafel stevig staat. Hou je lichaam recht', goal: 12 },
    { name: 'Rows met pauze', reps: '6-8 herhalingen', tip: 'Hou je borst 2 tellen tegen de rand', goal: 10 },
    { name: 'Rows met één arm', reps: '4-6 per arm', tip: 'Hou je schouders recht en draai niet mee' },
  ],
  legs: [
    { name: 'Squats naar een stoel', reps: '12-14 herhalingen', tip: 'Tik de zitting zacht aan en sta meteen weer op', goal: 16 },
    { name: 'Squats', reps: '14-20 herhalingen', tip: 'Knieën achter tenen, billen naar achteren', goal: 24 },
    { name: 'Cossack Squats', reps: '6-8 per been', tip: 'Hou de hiel van je gebogen been op de grond', goal: 10 },
    { name: 'Squats op één been naar een stoel', reps: '6-8 per been', tip: 'Zak traag en hou je knie boven je voet', goal: 10 },
    { name: 'Pistol Squats', reps: '4-6 per been', tip: 'Hou je vast aan een deurpost als je evenwicht zoekt' },
  ],
  core: [
    { name: 'Plank op je knieën', reps: '30-45 sec vasthouden', tip: 'Span je buik aan en laat je rug niet doorzakken', goal: 55 },
    { name: 'Plank', reps: '45-60 sec vasthouden', tip: 'Rechte lijn van hoofd tot voeten', goal: 75 },
    { name: 'Plank op één been', reps: '30-40 sec vasthouden', tip: 'Wissel halverwege van been en hou je heupen recht', goal: 50 },
    { name: 'Lange Plank', reps: '20-30 sec vasthouden', tip: 'Hoe verder je ellebogen naar voren, hoe zwaarder', goal: 40 },
    { name: 'L-Sit (tussen 2 stoelen)', reps: '10-20 sec vasthouden', tip: 'Gebruik zware, stevige stoelen en hou je benen gestrekt' },
  ],
};

/** De oefeningen uit het schema die met je level meegroeien. */
const ANCHOR: Record<string, Line> = {
  'Push-Ups': 'push', 'Push-Ups (Wide Grip)': 'push', 'Inverted Rows (onder tafel)': 'pull', Squats: 'legs', Plank: 'core',
};
export const lineOf = (name: string): Line | undefined =>
  ANCHOR[name] ?? LINES.find((line) => LADDER[line].some((step) => step.name === name));

/** Zet de oefening van je level in de training. Op level 2 blijft alles zoals in het schema. */
export const climb = (exercises: Exercise[], rungs: Rungs): Exercise[] =>
  exercises.map((e) => {
    const line = ANCHOR[e.name], rung = line && rungs[line];
    if (!line || !rung || rung === 2) return e;
    const { name, reps, tip } = LADDER[line][rung - 1];
    return { ...e, name, reps, tip };
  });
