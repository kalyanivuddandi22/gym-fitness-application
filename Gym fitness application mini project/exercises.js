// Gym Fitness App - Exercises Database
// Defined globally for simple static HTML loading without CORS issues

const EXERCISES = [
  {
    id: "chest-bench-press",
    name: "Barbell Bench Press",
    category: "Chest",
    difficulty: "Intermediate",
    equipment: "Barbell",
    caloriesPerMin: 8,
    description: "The classic upper-body compound exercise that builds chest, shoulder, and tricep strength.",
    steps: [
      "Lie flat on the bench with your feet flat on the floor.",
      "Grip the barbell with hands slightly wider than shoulder-width.",
      "Unrack the barbell and lower it slowly to your mid-chest.",
      "Press the barbell straight up, locking your elbows at the top.",
      "Exhale as you press, and inhale as you lower the weight."
    ]
  },
  {
    id: "chest-db-flyes",
    name: "Dumbbell Chest Flyes",
    category: "Chest",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    caloriesPerMin: 6,
    description: "An isolation movement that targets the pectoral muscles, promoting chest width and definition.",
    steps: [
      "Lie on a flat bench holding dumbbells directly above your chest, palms facing each other.",
      "With a slight bend in your elbows, lower your arms out to the sides in a wide arc.",
      "Stop when your elbows are even with your shoulders.",
      "Squeeze your chest muscles to bring the dumbbells back to the starting position."
    ]
  },
  {
    id: "back-deadlift",
    name: "Barbell Conventional Deadlift",
    category: "Back",
    difficulty: "Advanced",
    equipment: "Barbell",
    caloriesPerMin: 11,
    description: "A premier powerlifting movement targeting the entire posterior chain, including lower back, hamstrings, and glutes.",
    steps: [
      "Stand with feet hip-width apart, mid-foot directly under the barbell.",
      "Bend at the hips and knees to grab the bar with a shoulder-width grip.",
      "Flatten your back, engage your core, and lower your hips.",
      "Drive through your heels, pulling the bar up along your shins while extending hips and knees.",
      "Stand tall, locking out your hips, then lower the bar with control."
    ]
  },
  {
    id: "back-pullup",
    name: "Bodyweight Pull-Up",
    category: "Back",
    difficulty: "Intermediate",
    equipment: "Bodyweight",
    caloriesPerMin: 9,
    description: "A fundamental vertical pulling exercise targeting the latissimus dorsi and upper back.",
    steps: [
      "Hang from a pull-up bar with an overhand grip, hands slightly wider than shoulder-width.",
      "Engage your shoulder blades by pulling them down and back.",
      "Pull your chest up toward the bar, driving your elbows down toward your ribs.",
      "Clear the bar with your chin, pause, then lower yourself slowly to the dead hang position."
    ]
  },
  {
    id: "legs-squat",
    name: "Barbell Back Squat",
    category: "Legs",
    difficulty: "Intermediate",
    equipment: "Barbell",
    caloriesPerMin: 10,
    description: "The king of lower-body exercises. Builds quads, hamstrings, glutes, and core stability.",
    steps: [
      "Rest the barbell on your upper back muscles, feet shoulder-width apart, toes pointed slightly out.",
      "Engage your core and bend at your hips and knees to lower your body.",
      "Squat down until your thighs are parallel to the floor (or lower if mobile).",
      "Drive through your mid-foot to return to the standing position.",
      "Keep your chest up and knees aligned with your toes throughout."
    ]
  },
  {
    id: "legs-lunges",
    name: "Dumbbell Walking Lunges",
    category: "Legs",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    caloriesPerMin: 7,
    description: "A unilateral leg exercise that improves balance, coordination, and single-leg strength.",
    steps: [
      "Stand tall holding dumbbells at your sides.",
      "Step forward with your right leg and lower your hips until your back knee is just above the floor.",
      "Ensure your front knee does not extend past your toes, and your torso remains upright.",
      "Push off your front foot and step forward with your left leg to repeat."
    ]
  },
  {
    id: "shoulders-overhead-press",
    name: "Barbell Overhead Press",
    category: "Shoulder",
    difficulty: "Intermediate",
    equipment: "Barbell",
    caloriesPerMin: 8,
    description: "A fundamental vertical press that develops shoulder mass, triceps strength, and core stability.",
    steps: [
      "Stand with feet shoulder-width apart, resting the barbell on your front shoulders.",
      "Brace your core, squeeze your glutes, and press the bar straight up overhead.",
      "Pull your head back slightly as the bar passes your face, then push your head forward at the top.",
      "Shrug your shoulders at the peak, lock your elbows, and lower the bar back to your collarbone."
    ]
  },
  {
    id: "shoulders-lateral-raise",
    name: "Dumbbell Lateral Raise",
    category: "Shoulder",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    caloriesPerMin: 5,
    description: "Targets the lateral head of the deltoids to create shoulder width and the classic V-taper silhouette.",
    steps: [
      "Stand holding dumbbells at your sides, torso tilted slightly forward.",
      "Raise your arms out to the sides with a slight bend in your elbows.",
      "Lift until your arms are parallel to the floor, palms facing down.",
      "Lower the weights slowly back to the starting position."
    ]
  },
  {
    id: "arms-bicep-curl",
    name: "Dumbbell Hammer Curl",
    category: "Arms",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    caloriesPerMin: 5,
    description: "Develops the biceps brachii and brachioradialis (forearm), boosting arm thickness and grip strength.",
    steps: [
      "Stand holding dumbbells with a neutral grip (palms facing each other).",
      "Keep your elbows tucked close to your torso.",
      "Curl the weights up while keeping your palms facing inward.",
      "Squeeze your biceps at the peak, then lower back down slowly."
    ]
  },
  {
    id: "arms-tricep-pushdown",
    name: "Cable Tricep Pushdown",
    category: "Arms",
    difficulty: "Beginner",
    equipment: "Cable",
    caloriesPerMin: 5,
    description: "Isolates the triceps, focusing on extension strength and lateral/medial head definition.",
    steps: [
      "Face a cable machine, gripping a rope attachment at chest height.",
      "Keep elbows tucked tightly to your sides, feet shoulder-width apart.",
      "Push the rope down, extending your arms fully and flaring the rope outward at the bottom.",
      "Squeeze your triceps, then return to the starting position with control."
    ]
  },
  {
    id: "core-leg-raise",
    name: "Hanging Leg Raise",
    category: "Core",
    difficulty: "Intermediate",
    equipment: "Bodyweight",
    caloriesPerMin: 6,
    description: "An intense core exercise that targets the lower abdominals, hip flexors, and grip strength.",
    steps: [
      "Hang from a pull-up bar with hands shoulder-width apart, arms fully extended.",
      "Keep your legs straight and engage your lower abs.",
      "Raise your legs until they are parallel to the floor (creating an L-shape).",
      "Lower your legs slowly, avoiding swinging or using momentum."
    ]
  },
  {
    id: "core-plank",
    name: "Forearm Plank",
    category: "Core",
    difficulty: "Beginner",
    equipment: "Bodyweight",
    caloriesPerMin: 4,
    description: "An isometric core exercise that builds deep abdominal endurance, lower back stability, and shoulder strength.",
    steps: [
      "Place forearms on the floor, elbows aligned under shoulders, and feet hip-width apart.",
      "Lift your body to form a straight line from your head to your heels.",
      "Tuck your pelvis, engage your core, and squeeze your glutes.",
      "Hold this position, breathing steadily, without letting your hips sag."
    ]
  }
];
