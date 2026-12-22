import type { DayKey, DayMenu } from '../lib/types';

export const menus: Record<DayKey, DayMenu> = {
  monday: {
    breakfast: {
      name: "Power Oatmeal Bowl",
      kcal: 450,
      protein: 20,
      carbs: 65,
      fat: 12,
      items: [
        "80g havermout",
        "1 banaan",
        "20g amandelen",
        "1 eetlepel honing",
        "200ml amandelmelk"
      ]
    },
    snack1: {
      name: "Greek Yogurt & Berries",
      kcal: 200,
      protein: 15,
      carbs: 25,
      fat: 5,
      items: [
        "200g Griekse yoghurt 0%",
        "100g gemengde bessen",
        "1 theelepel honing"
      ]
    },
    lunch: {
      name: "Grilled Chicken Salad",
      kcal: 550,
      protein: 45,
      carbs: 40,
      fat: 20,
      items: [
        "150g kipfilet",
        "Gemengde sla",
        "1/2 avocado",
        "Cherry tomaten",
        "Olijfolie dressing"
      ]
    },
    snack2: {
      name: "Protein Smoothie",
      kcal: 250,
      protein: 25,
      carbs: 30,
      fat: 5,
      items: [
        "1 scoop proteïne",
        "1 banaan",
        "Spinazie",
        "Amandelmelk"
      ]
    },
    dinner: {
      name: "Kip met Rijst & Groenten",
      kcal: 600,
      protein: 42,
      carbs: 55,
      fat: 18,
      items: [
        "150g kipfilet",
        "150g bruine rijst",
        "Broccoli",
        "Paprika",
        "Sojasaus"
      ]
    }
  },
  tuesday: {
    breakfast: {
      name: "Eieren met Volkoren Toast",
      kcal: 420,
      protein: 28,
      carbs: 45,
      fat: 15,
      items: [
        "3 eieren",
        "2 sneetjes volkoren brood",
        "1/2 avocado",
        "Cherry tomaten"
      ]
    },
    snack1: {
      name: "Appel met Pindakaas",
      kcal: 210,
      protein: 8,
      carbs: 28,
      fat: 9,
      items: [
        "1 grote appel",
        "25g pindakaas"
      ]
    },
    lunch: {
      name: "Volkoren Pasta met Gehaktballen",
      kcal: 620,
      protein: 40,
      carbs: 65,
      fat: 20,
      items: [
        "100g volkoren pasta",
        "150g kalkoen gehakt",
        "Tomatensaus",
        "Basilicum",
        "Parmezaan"
      ]
    },
    snack2: {
      name: "Cottage Cheese met Fruit",
      kcal: 180,
      protein: 20,
      carbs: 22,
      fat: 3,
      items: [
        "200g cottage cheese",
        "80g ananasschijfjes",
        "Kaneel"
      ]
    },
    dinner: {
      name: "Zalm met Quinoa & Asperges",
      kcal: 580,
      protein: 40,
      carbs: 50,
      fat: 20,
      items: [
        "150g zalm",
        "120g quinoa",
        "Groene asperges",
        "Citroen",
        "Dille"
      ]
    }
  },
  wednesday: {
    breakfast: {
      name: "Griekse Yoghurt Parfait",
      kcal: 440,
      protein: 25,
      carbs: 60,
      fat: 12,
      items: [
        "250g Griekse yoghurt",
        "50g granola",
        "100g bessen",
        "1 eetlepel honing",
        "Chiazaad"
      ]
    },
    snack1: {
      name: "Noten Mix",
      kcal: 200,
      protein: 7,
      carbs: 18,
      fat: 14,
      items: [
        "30g gemengde noten",
        "15g rozijnen"
      ]
    },
    lunch: {
      name: "Rundvlees Roerbak met Rijst",
      kcal: 580,
      protein: 38,
      carbs: 48,
      fat: 22,
      items: [
        "150g rundvlees",
        "Diverse groenten",
        "75g rijst",
        "Gember",
        "Knoflook"
      ]
    },
    snack2: {
      name: "Berry Protein Shake",
      kcal: 240,
      protein: 28,
      carbs: 26,
      fat: 4,
      items: [
        "1 scoop proteïne",
        "150g bevroren bessen",
        "200ml amandelmelk",
        "1 theelepel lijnzaad"
      ]
    },
    dinner: {
      name: "Kalkoen met Zoete Aardappel",
      kcal: 590,
      protein: 42,
      carbs: 55,
      fat: 16,
      items: [
        "150g kalkoenschnitzel",
        "200g zoete aardappel",
        "Groene bonen",
        "Knoflookboter"
      ]
    }
  },
  thursday: {
    breakfast: {
      name: "Proteïne Pannenkoeken",
      kcal: 470,
      protein: 30,
      carbs: 52,
      fat: 14,
      items: [
        "2 eieren",
        "1 banaan",
        "50g havermout",
        "1 scoop proteïne",
        "Bosbes",
        "Agave siroop"
      ]
    },
    snack1: {
      name: "Hummus met Groenten",
      kcal: 190,
      protein: 8,
      carbs: 24,
      fat: 8,
      items: [
        "80g hummus",
        "Wortels",
        "Komkommer",
        "Paprika"
      ]
    },
    lunch: {
      name: "Tonijn Quinoa Bowl",
      kcal: 590,
      protein: 44,
      carbs: 50,
      fat: 18,
      items: [
        "150g tonijn (blik)",
        "100g quinoa",
        "Avocado",
        "Edamame",
        "Sesamzaad"
      ]
    },
    snack2: {
      name: "Kwark met Noten",
      kcal: 230,
      protein: 24,
      carbs: 20,
      fat: 8,
      items: [
        "200g magere kwark",
        "20g walnoten",
        "1 theelepel honing"
      ]
    },
    dinner: {
      name: "Vegetarische Burrito Bowl",
      kcal: 570,
      protein: 28,
      carbs: 70,
      fat: 20,
      items: [
        "100g bruine rijst",
        "150g zwarte bonen",
        "Guacamole",
        "Salsa",
        "Maïs",
        "Rode ui"
      ]
    }
  },
  friday: {
    breakfast: {
      name: "Smoothie Bowl",
      kcal: 460,
      protein: 22,
      carbs: 68,
      fat: 14,
      items: [
        "1 bevroren banaan",
        "150g bevroren mango",
        "1 scoop proteïne",
        "Granola",
        "Kokosvlokken",
        "Chiazaad"
      ]
    },
    snack1: {
      name: "Rijstwafel met Avocado",
      kcal: 210,
      protein: 6,
      carbs: 26,
      fat: 10,
      items: [
        "2 rijstwafels",
        "1/2 avocado",
        "Sesamzaad",
        "Peper & zout"
      ]
    },
    lunch: {
      name: "Kip Pesto Wrap",
      kcal: 560,
      protein: 40,
      carbs: 50,
      fat: 22,
      items: [
        "Volkoren wrap",
        "120g kipfilet",
        "Pesto",
        "Rucola",
        "Cherry tomaten",
        "Mozzarella"
      ]
    },
    snack2: {
      name: "Eiwitrijke Chocolade Mousse",
      kcal: 220,
      protein: 25,
      carbs: 18,
      fat: 6,
      items: [
        "200g Griekse yoghurt",
        "1 scoop chocolade proteïne",
        "Cacaopoeder",
        "Stevia"
      ]
    },
    dinner: {
      name: "Gegrilde Zeebaars met Groenten",
      kcal: 600,
      protein: 46,
      carbs: 42,
      fat: 24,
      items: [
        "180g zeebaars",
        "200g zoete aardappel",
        "Courgette",
        "Aubergine",
        "Olijfolie",
        "Citroen"
      ]
    }
  },
  saturday: {
    breakfast: {
      name: "Protein Pannenkoeken",
      kcal: 480,
      protein: 25,
      carbs: 60,
      fat: 15,
      items: [
        "2 eieren",
        "1 banaan",
        "50g havermout",
        "1 scoop proteïne",
        "Blauwe bessen"
      ]
    },
    snack1: {
      name: "Noten & Fruit Mix",
      kcal: 220,
      protein: 8,
      carbs: 28,
      fat: 10,
      items: [
        "30g gemengde noten",
        "1 appel",
        "10g rozijnen"
      ]
    },
    lunch: {
      name: "Tonijn Wrap",
      kcal: 520,
      protein: 40,
      carbs: 45,
      fat: 18,
      items: [
        "150g tonijn",
        "Volkoren wrap",
        "Sla",
        "Komkommer",
        "Light mayonaise"
      ]
    },
    snack2: {
      name: "Kwark met Granola",
      kcal: 240,
      protein: 22,
      carbs: 32,
      fat: 4,
      items: [
        "200g magere kwark",
        "30g granola",
        "1 theelepel honing"
      ]
    },
    dinner: {
      name: "Kalkoen Burger met Zoete Aardappel Friet",
      kcal: 620,
      protein: 42,
      carbs: 58,
      fat: 20,
      items: [
        "150g kalkoen burger",
        "Volkoren broodje",
        "250g zoete aardappel friet",
        "Sla",
        "Tomaat"
      ]
    }
  },
  sunday: {
    breakfast: {
      name: "Omelet met Groenten",
      kcal: 420,
      protein: 28,
      carbs: 35,
      fat: 18,
      items: [
        "3 eieren",
        "Paprika",
        "Champignons",
        "Spinazie",
        "2 sneetjes volkoren brood"
      ]
    },
    snack1: {
      name: "Cottage Cheese & Ananas",
      kcal: 190,
      protein: 18,
      carbs: 22,
      fat: 4,
      items: [
        "200g cottage cheese",
        "100g verse ananas",
        "Kaneel"
      ]
    },
    lunch: {
      name: "Mediterrane Quinoa Salade",
      kcal: 540,
      protein: 35,
      carbs: 52,
      fat: 18,
      items: [
        "120g quinoa",
        "100g kip",
        "Feta",
        "Olijven",
        "Cherry tomaten",
        "Komkommer"
      ]
    },
    snack2: {
      name: "Pindakaas met Rijstwafel",
      kcal: 260,
      protein: 12,
      carbs: 28,
      fat: 12,
      items: [
        "3 rijstwafels",
        "30g pindakaas",
        "1/2 banaan"
      ]
    },
    dinner: {
      name: "Biefstuk met Zoete Aardappel",
      kcal: 610,
      protein: 45,
      carbs: 48,
      fat: 24,
      items: [
        "150g biefstuk",
        "200g zoete aardappel",
        "Sperziebonen",
        "Cherry tomaten",
        "Kruidenboter"
      ]
    }
  }
};
