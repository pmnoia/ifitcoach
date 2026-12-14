
export type Exercise = {
  id: string;
  name: string;
  category: 'Lower Body' | 'Upper Body' | 'Core';
  difficulty: string;
  trackingMode: 'ai' | 'manual';
  description: string;
  instructions: string[];
  sets: number;
  reps?: number;
  duration?: number;
};

export const exercises: Exercise[] = [
  {
    id: 'squat',
    name: 'Bodyweight Squat',
    category: 'Lower Body',
    difficulty: 'Beginner',
    trackingMode: 'ai',
    description: 'Strengthens your legs and glutes.',
    instructions: [
      'Stand with your feet shoulder-width apart.',
      'Bend your knees and lower your hips.',
      'Keep your chest lifted.',
      'Return to the standing position.',
    ],
    sets: 3,
    reps: 12,
  },
  {
    id: 'push-up',
    name: 'Push-up',
    category: 'Upper Body',
    difficulty: 'Beginner',
    trackingMode: 'ai',
    description: 'Strengthens your chest, shoulders and triceps.',
    instructions: [
      'Place your hands on the floor.',
      'Keep your body in a straight line.',
      'Bend your elbows to lower your body.',
      'Push back to the starting position.',
    ],
    sets: 3,
    reps: 10,
  },
  {
    id: 'plank',
    name: 'Front Plank',
    category: 'Core',
    difficulty: 'Beginner',
    trackingMode: 'ai',
    description: 'Improves core strength and stability.',
    instructions: [
      'Place your forearms on the floor.',
      'Keep your elbows below your shoulders.',
      'Maintain a straight body position.',
      'Hold the position while breathing normally.',
    ],
    sets: 3,
    duration: 30,
  },
  {
    id: 'reverse-lunge',
    name: 'Reverse Lunge',
    category: 'Lower Body',
    difficulty: 'Beginner',
    trackingMode: 'manual',
    description: 'Improves leg strength and balance.',
    instructions: [
      'Stand upright.',
      'Step backward with one leg.',
      'Bend both knees within a comfortable range.',
      'Return to standing and alternate legs.',
    ],
    sets: 3,
    reps: 12,
  },
  {
    id: 'bicep-curl',
    name: 'Bicep Curl',
    category: 'Upper Body',
    difficulty: 'Beginner',
    trackingMode: 'manual',
    description: 'Strengthens your biceps.',
    instructions: [
      'Hold a dumbbell in each hand.',
      'Keep your elbows close to your body.',
      'Curl the dumbbells upward.',
      'Slowly lower them.',
    ],
    sets: 3,
    reps: 12,
  },
  {
    id: 'shoulder-press',
    name: 'Shoulder Press',
    category: 'Upper Body',
    difficulty: 'Intermediate',
    trackingMode: 'manual',
    description: 'Strengthens your shoulders and triceps.',
    instructions: [
      'Hold dumbbells at shoulder height.',
      'Press the weights overhead.',
      'Avoid excessive back arching.',
      'Slowly return to shoulder height.',
    ],
    sets: 3,
    reps: 10,
  },
  {
    id: 'crunch',
    name: 'Crunch',
    category: 'Core',
    difficulty: 'Beginner',
    trackingMode: 'manual',
    description: 'Strengthens your abdominal muscles.',
    instructions: [
      'Lie on your back with your knees bent.',
      'Gently lift your shoulders.',
      'Avoid pulling on your neck.',
      'Slowly return to the floor.',
    ],
    sets: 3,
    reps: 15,
  },
  {
    id: 'calf-raise',
    name: 'Calf Raise',
    category: 'Lower Body',
    difficulty: 'Beginner',
    trackingMode: 'manual',
    description: 'Strengthens your calf muscles.',
    instructions: [
      'Stand upright with your feet parallel.',
      'Slowly raise your heels.',
      'Maintain your balance.',
      'Lower your heels slowly.',
    ],
    sets: 3,
    reps: 15,
  },
];
