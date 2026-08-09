// Gym Fitness App - App Controller

// Default mock datasets for premium feel on initial load
const DEFAULT_PRESET_WORKOUTS = [
  {
    id: "preset-fullbody",
    name: "Full Body Blast",
    duration: 45,
    calories: 380,
    level: "Beginner",
    exercises: ["Barbell Back Squat", "Bodyweight Pull-Up", "Barbell Bench Press", "Forearm Plank"]
  },
  {
    id: "preset-upperbody",
    name: "Upper Body Sculpt",
    duration: 55,
    calories: 420,
    level: "Intermediate",
    exercises: ["Barbell Bench Press", "Bodyweight Pull-Up", "Barbell Overhead Press", "Dumbbell Lateral Raise", "Cable Tricep Pushdown"]
  },
  {
    id: "preset-legs",
    name: "Lower Body Destroyer",
    duration: 40,
    calories: 350,
    level: "Intermediate",
    exercises: ["Barbell Back Squat", "Dumbbell Walking Lunges", "Barbell Conventional Deadlift"]
  },
  {
    id: "preset-core",
    name: "Core Shredder",
    duration: 25,
    calories: 180,
    level: "Beginner",
    exercises: ["Hanging Leg Raise", "Forearm Plank", "Dumbbell Walking Lunges"]
  }
];

const DEFAULT_MEALS = [
  { id: 1, name: "Whey Protein & Oatmeal", category: "Breakfast", calories: 420, protein: 35, carbs: 55, fats: 8 },
  { id: 2, name: "Grilled Chicken & Brown Rice", category: "Lunch", calories: 650, protein: 48, carbs: 70, fats: 12 }
];

const DEFAULT_WEIGHT_HISTORY = [
  { date: "May 15", weight: 75.2 },
  { date: "May 20", weight: 74.8 },
  { date: "May 25", weight: 74.5 },
  { date: "May 30", weight: 73.9 },
  { date: "Jun 02", weight: 73.5 },
  { date: "Jun 06", weight: 73.1 },
  { date: "Jun 08", weight: 72.8 }
];

// App State
let state = {
  calories: 1070, // Start pre-filled with breakfast+lunch
  water: 1250,
  duration: 0,
  sessions: 0,
  weightHistory: [...DEFAULT_WEIGHT_HISTORY],
  dailyChecklist: {
    weight: true,
    workout: false,
    water: false,
    meals: true,
    stretch: false
  },
  meals: [...DEFAULT_MEALS],
  customWorkouts: [],
  completedWorkoutsCount: 0
};

// Global variables for active modules
let activeWorkout = null;
let timerInterval = null;
let timerSeconds = 0;
let isTimerRunning = false;
let weightChart = null;

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  initRouter();
  initDateTime();
  renderPresetWorkouts();
  renderExercises("All");
  initCalculators();
  initChecklist();
  initModals();
  initHydration();
  initWeightChart();
  updateDashboard();
  initCustomWorkoutBuilder();
  
  // Attach general listeners
  document.getElementById("btn-reset-data").addEventListener("click", resetAllData);
  
  // Custom button action handlers
  document.getElementById("btn-open-add-meal").addEventListener("click", () => openModal("modal-add-meal"));
  document.getElementById("btn-open-log-weight").addEventListener("click", () => openModal("modal-log-weight"));
  document.getElementById("btn-open-custom-workout").addEventListener("click", () => openModal("modal-custom-workout"));
  document.getElementById("btn-notification").addEventListener("click", () => showToast("Tip: Stay hydrated! Drink 250ml water every 2 hours."));
});

// Load & Save State Local Storage
function saveState() {
  localStorage.setItem("apex_fit_state", JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem("apex_fit_state");
  if (saved) {
    try {
      state = JSON.parse(saved);
      // Ensure fallbacks for arrays/objects in case of old formats
      if (!state.meals) state.meals = [...DEFAULT_MEALS];
      if (!state.weightHistory) state.weightHistory = [...DEFAULT_WEIGHT_HISTORY];
      if (!state.dailyChecklist) state.dailyChecklist = { weight: false, workout: false, water: false, meals: false, stretch: false };
      if (!state.customWorkouts) state.customWorkouts = [];
    } catch (e) {
      console.error("Error reading local storage state", e);
    }
  }
}

function resetAllData() {
  if (confirm("Are you sure you want to clear your fitness tracking progress? This will reset all daily stats.")) {
    localStorage.removeItem("apex_fit_state");
    // Reload defaults
    state = {
      calories: 0,
      water: 0,
      duration: 0,
      sessions: 0,
      weightHistory: [...DEFAULT_WEIGHT_HISTORY],
      dailyChecklist: {
        weight: false,
        workout: false,
        water: false,
        meals: false,
        stretch: false
      },
      meals: [],
      customWorkouts: [],
      completedWorkoutsCount: 0
    };
    saveState();
    
    // Stop active timer if running
    resetWorkoutTimer();
    activeWorkout = null;
    document.getElementById("active-workout-exercises").innerHTML = "";
    document.getElementById("active-workout-title").innerHTML = `<i class="fa-solid fa-clock"></i> Gym Stopwatch`;
    
    // Reload widgets
    updateDashboard();
    initChecklist();
    renderMealLogs();
    renderPresetWorkouts();
    if (weightChart) {
      weightChart.data.labels = state.weightHistory.map(w => w.date);
      weightChart.data.datasets[0].data = state.weightHistory.map(w => w.weight);
      weightChart.update();
    }
    showToast("Profile metrics reset to default.");
  }
}

// 1. SPA Routing Handler
function initRouter() {
  const handleRouting = () => {
    let hash = window.location.hash.substring(1) || "dashboard";
    
    // Validate screen exists
    const targetScreen = document.getElementById(`screen-${hash}`);
    if (!targetScreen) {
      hash = "dashboard";
    }
    
    // Update navigation active states
    document.querySelectorAll(".nav-item, .mobile-nav-item").forEach(item => {
      if (item.getAttribute("data-screen") === hash) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
    
    // Switch active screen display
    document.querySelectorAll(".app-screen").forEach(screen => {
      screen.classList.remove("active");
    });
    document.getElementById(`screen-${hash}`).classList.add("active");
    
    // Specific screen callback hooks
    if (hash === "progress" && weightChart) {
      setTimeout(() => weightChart.resize(), 100); // Trigger resize to fit container on tab display
    }
  };

  // Add click routing
  document.querySelectorAll(".nav-item a, .mobile-nav-item a").forEach(link => {
    link.addEventListener("click", (e) => {
      const parent = link.parentElement;
      const targetScreen = parent.getAttribute("data-screen");
      window.location.hash = targetScreen;
    });
  });

  window.addEventListener("hashchange", handleRouting);
  // Run on initial load
  handleRouting();
}

function initDateTime() {
  const options = { weekday: 'long', month: 'short', day: 'numeric' };
  const today = new Date();
  document.getElementById("header-date").innerText = today.toLocaleDateString("en-US", options);
  
  // Set greeting based on time of day
  const hours = today.getHours();
  let greet = "Welcome back, Athlete!";
  if (hours < 12) greet = "Good Morning, Champion!";
  else if (hours < 18) greet = "Let's Crush It, Warrior!";
  else greet = "Finish the Day Strong!";
  
  document.getElementById("greeting-text").innerText = greet;
}

// 2. Dashboard Rendering & Ring Visuals
function updateDashboard() {
  // Simple values
  document.getElementById("dash-calories").innerText = state.calories;
  document.getElementById("dash-water").innerText = `${state.water} ml`;
  document.getElementById("dash-duration").innerText = `${state.duration} min`;
  document.getElementById("dash-sessions").innerText = state.sessions;
  
  // Targets percentages
  const calGoal = 2500;
  const waterGoal = 3000;
  
  const calPct = Math.min(100, Math.round((state.calories / calGoal) * 100));
  const waterPct = Math.min(100, Math.round((state.water / waterGoal) * 100));
  
  // Update linear progress bars
  document.getElementById("label-cal-pct").innerText = `${calPct}%`;
  document.getElementById("label-water-pct").innerText = `${waterPct}%`;
  document.getElementById("bar-fill-calories").style.width = `${calPct}%`;
  document.getElementById("bar-fill-water").style.width = `${waterPct}%`;
  
  // Update center Ring
  const totalAvgPct = Math.round((calPct + waterPct) / 2);
  document.getElementById("daily-active-pct").innerText = `${totalAvgPct}%`;
  
  // Circle math (Radius=60, Circumference=377)
  const ringFg = document.getElementById("daily-progress-ring");
  const offset = 377 - (377 * totalAvgPct) / 100;
  ringFg.style.strokeDashoffset = offset;
  
  // Achievements numbers
  document.getElementById("badge-workout-count").innerText = `${state.sessions}/5`;
  
  // Synchronize milestones
  updateMilestones();
}

function updateMilestones() {
  // Milestone 2: 5 Workouts
  const msWorkouts = document.getElementById("milestone-workouts");
  if (state.sessions >= 5) {
    msWorkouts.classList.add("achieved");
    msWorkouts.classList.remove("upcoming");
  } else {
    msWorkouts.classList.remove("achieved");
    msWorkouts.classList.add("upcoming");
  }
  
  // Milestone 3: Hydro King
  const msWater = document.getElementById("milestone-water");
  if (state.water >= 3000) {
    msWater.classList.add("achieved");
    msWater.classList.remove("upcoming");
  } else {
    msWater.classList.remove("achieved");
    msWater.classList.add("upcoming");
  }
  
  // Milestone 4: Macro Master (Check meals classes)
  const msNut = document.getElementById("milestone-nutrition");
  const hasBk = state.meals.some(m => m.category === "Breakfast");
  const hasLu = state.meals.some(m => m.category === "Lunch");
  const hasDn = state.meals.some(m => m.category === "Dinner");
  if (hasBk && hasLu && hasDn) {
    msNut.classList.add("achieved");
    msNut.classList.remove("upcoming");
  } else {
    msNut.classList.remove("achieved");
    msNut.classList.add("upcoming");
  }
}

// 3. Habit Tracker / Checklist
function initChecklist() {
  const container = document.getElementById("daily-checklist");
  
  // Set initial classes based on state
  Object.keys(state.dailyChecklist).forEach(key => {
    const item = container.querySelector(`[data-task="${key}"]`);
    if (item) {
      if (state.dailyChecklist[key]) {
        item.classList.add("checked");
      } else {
        item.classList.remove("checked");
      }
    }
  });
  
  // Set checklist event click toggle listener
  container.querySelectorAll(".checklist-item").forEach(item => {
    // Avoid cloning listeners, remove and replace instead
    const newItem = item.cloneNode(true);
    item.parentNode.replaceChild(newItem, item);
    
    newItem.addEventListener("click", () => {
      const task = newItem.getAttribute("data-task");
      state.dailyChecklist[task] = !state.dailyChecklist[task];
      saveState();
      
      if (state.dailyChecklist[task]) {
        newItem.classList.add("checked");
        showToast(`Habit completed: ${newItem.querySelector('.checklist-text').innerText}`);
      } else {
        newItem.classList.remove("checked");
      }
      
      updateDashboard();
    });
  });
}

// 4. Preset Workouts Panel
function renderPresetWorkouts() {
  const listContainer = document.getElementById("preset-workouts-list");
  listContainer.innerHTML = "";
  
  // Merge static presets and custom state routines
  const allWorkouts = [...DEFAULT_PRESET_WORKOUTS, ...state.customWorkouts];
  
  allWorkouts.forEach(workout => {
    const card = document.createElement("div");
    card.className = "workout-card glass-card";
    card.innerHTML = `
      <div class="workout-details">
        <h3>${workout.name}</h3>
        <div class="workout-meta">
          <span><i class="fa-solid fa-clock"></i> ${workout.duration} min</span>
          <span><i class="fa-solid fa-fire"></i> ${workout.calories} kcal</span>
          <span style="color: ${workout.level === 'Advanced' ? '#EF4444' : workout.level === 'Intermediate' ? '#F59E0B' : '#A3E635'}">
            <i class="fa-solid fa-gauge"></i> ${workout.level}
          </span>
        </div>
      </div>
      <button class="btn-primary btn-start-workout" data-id="${workout.id}">
        <i class="fa-solid fa-play"></i> Start
      </button>
    `;
    listContainer.appendChild(card);
  });
  
  // Attach event click to Start Workout buttons
  document.querySelectorAll(".btn-start-workout").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const workoutObj = allWorkouts.find(w => w.id === id);
      if (workoutObj) {
        startTrainingSession(workoutObj);
      }
    });
  });
}

// Workout Timer and Active Section
function startTrainingSession(workout) {
  // If a session is already active, prompt
  if (isTimerRunning) {
    if (!confirm(`Are you sure you want to stop your current routine and start "${workout.name}"?`)) {
      return;
    }
  }
  
  activeWorkout = workout;
  document.getElementById("active-workout-title").innerHTML = `<i class="fa-solid fa-dumbbell"></i> ${workout.name}`;
  
  // Render exercises included in active workout with checkboxes
  const exercisesDiv = document.getElementById("active-workout-exercises");
  exercisesDiv.innerHTML = `
    <h4 style="font-size:0.85rem; text-transform:uppercase; color:var(--color-primary); margin-bottom:0.75rem; letter-spacing:0.5px;">Exercise Checklist</h4>
    <div style="display:flex; flex-direction:column; gap:0.5rem;">
      ${workout.exercises.map((exName, index) => `
        <div class="checklist-item" style="padding: 0.5rem 0.75rem; border-radius:8px; margin-bottom:0;" onclick="this.classList.toggle('checked')">
          <div class="checkbox-custom" style="width:16px; height:16px; font-size:0.6rem;"><i class="fa-solid fa-check"></i></div>
          <span class="checklist-text" style="font-size:0.8rem;">${exName}</span>
        </div>
      `).join("")}
    </div>
    <button class="btn-primary" id="btn-timer-finish" style="width:100%; margin-top:1.25rem; justify-content:center; background:var(--color-primary); font-size:0.8rem; padding:0.5rem 1rem;">
      <i class="fa-solid fa-flag-checkered"></i> Finish Routine
    </button>
  `;
  
  // Re-bind click event to the new finish button
  document.getElementById("btn-timer-finish").addEventListener("click", finishTrainingSession);

  // Initialize timer values (Minutes target converted to seconds)
  resetWorkoutTimer();
  timerSeconds = 0; // Count-up timer
  updateTimerDisplay();
  
  // Auto-play training timer
  toggleWorkoutTimer();
  
  // Show toast notification
  showToast(`Active training session started: ${workout.name}`);
}

function toggleWorkoutTimer() {
  const btn = document.getElementById("btn-timer-start-pause");
  if (isTimerRunning) {
    // Pause Timer
    clearInterval(timerInterval);
    isTimerRunning = false;
    btn.innerHTML = `<i class="fa-solid fa-play"></i> Resume`;
    btn.classList.add("btn-success");
    btn.classList.remove("btn-danger");
    document.getElementById("timer-status").innerText = "Paused";
  } else {
    // Start Timer
    if (!activeWorkout) {
      showToast("Select a workout routine from the list first!");
      return;
    }
    isTimerRunning = true;
    btn.innerHTML = `<i class="fa-solid fa-pause"></i> Pause`;
    btn.classList.remove("btn-success");
    btn.classList.add("btn-danger");
    document.getElementById("timer-status").innerText = "Active";
    
    timerInterval = setInterval(() => {
      timerSeconds++;
      updateTimerDisplay();
    }, 1000);
  }
}

function resetWorkoutTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  timerSeconds = 0;
  updateTimerDisplay();
  const btn = document.getElementById("btn-timer-start-pause");
  btn.innerHTML = `<i class="fa-solid fa-play"></i> Start Session`;
  btn.className = "btn-success";
  document.getElementById("timer-status").innerText = "Ready";
}

function updateTimerDisplay() {
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  
  const displayMins = mins < 10 ? `0${mins}` : mins;
  const displaySecs = secs < 10 ? `0${secs}` : secs;
  
  document.getElementById("timer-text").innerText = `${displayMins}:${displaySecs}`;
  
  // SVG Ring Progress calculations
  // Rotate circle once every 60 seconds (secs / 60)
  const timerRing = document.getElementById("timer-progress-ring");
  const targetDurationSeconds = activeWorkout ? activeWorkout.duration * 60 : 60;
  
  // Make the ring outline complete based on elapsed time vs active workout duration
  const completionRatio = Math.min(1, timerSeconds / targetDurationSeconds);
  const offset = 502 - (502 * completionRatio);
  timerRing.style.strokeDashoffset = offset;
}

function finishTrainingSession() {
  if (!activeWorkout) return;
  
  clearInterval(timerInterval);
  isTimerRunning = false;
  
  // Log statistics to state
  const elapsedMinutes = Math.max(1, Math.round(timerSeconds / 60));
  // Calories pro-rated by time completed vs estimated duration
  const caloriesBurned = Math.round((elapsedMinutes / activeWorkout.duration) * activeWorkout.calories);
  
  state.duration += elapsedMinutes;
  state.calories += caloriesBurned;
  state.sessions += 1;
  
  // Mark daily checklist workout done
  state.dailyChecklist.workout = true;
  saveState();
  
  // Reload updates
  updateDashboard();
  initChecklist();
  
  showToast(`Congratulations! You completed ${activeWorkout.name} in ${elapsedMinutes} mins. Burned ${caloriesBurned} kcal.`);
  
  // Reset Timer states
  resetWorkoutTimer();
  activeWorkout = null;
  document.getElementById("active-workout-exercises").innerHTML = "";
  document.getElementById("active-workout-title").innerHTML = `<i class="fa-solid fa-clock"></i> Gym Stopwatch`;
}

// 5. Exercise Library Render and Search Engine
function renderExercises(filterCategory = "All", searchQuery = "") {
  const container = document.getElementById("exercises-library-container");
  container.innerHTML = "";
  
  const query = searchQuery.trim().toLowerCase();
  
  const filtered = EXERCISES.filter(ex => {
    const matchCategory = filterCategory === "All" || ex.category === filterCategory;
    const matchSearch = ex.name.toLowerCase().includes(query) || ex.description.toLowerCase().includes(query) || ex.equipment.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });
  
  if (filtered.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--color-text-muted); padding: 3rem;">No exercises found matching filters.</div>`;
    return;
  }
  
  filtered.forEach(ex => {
    const card = document.createElement("div");
    card.className = "exercise-card glass-card";
    
    // Class name mappings for aesthetic tags
    const badgeClass = `badge-${ex.category.toLowerCase()}`;
    
    card.innerHTML = `
      <div class="exercise-card-header">
        <span class="exercise-badge ${badgeClass}">${ex.category}</span>
        <span class="difficulty-indicator">${ex.difficulty}</span>
      </div>
      <h3 class="exercise-name">${ex.name}</h3>
      <p class="exercise-desc">${ex.description}</p>
      <button class="btn-card-action btn-view-exercise" data-id="${ex.id}">
        <i class="fa-solid fa-circle-info"></i> View Instructions
      </button>
    `;
    container.appendChild(card);
  });
  
  // Bind details click
  container.querySelectorAll(".btn-view-exercise").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const exObj = EXERCISES.find(e => e.id === id);
      if (exObj) {
        showExerciseModal(exObj);
      }
    });
  });
}

// Exercise filter tabs and Search bar hooks
document.querySelectorAll("#muscle-filters .filter-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll("#muscle-filters .filter-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    
    const filter = tab.getAttribute("data-filter");
    const searchVal = document.getElementById("exercise-search").value;
    renderExercises(filter, searchVal);
  });
});

document.getElementById("exercise-search").addEventListener("input", (e) => {
  const currentTab = document.querySelector("#muscle-filters .filter-tab.active");
  const filter = currentTab ? currentTab.getAttribute("data-filter") : "All";
  renderExercises(filter, e.target.value);
});

function showExerciseModal(exercise) {
  document.getElementById("modal-ex-name").innerText = exercise.name;
  document.getElementById("modal-ex-muscle").innerText = exercise.category;
  
  // Clear category tags and set relative styles
  const badge = document.getElementById("modal-ex-muscle");
  badge.className = `exercise-badge badge-${exercise.category.toLowerCase()}`;
  
  document.getElementById("modal-ex-diff").innerText = exercise.difficulty;
  document.getElementById("modal-ex-equip").innerText = exercise.equipment;
  document.getElementById("modal-ex-desc").innerText = exercise.description;
  
  // Render steps
  const stepsList = document.getElementById("modal-ex-steps");
  stepsList.innerHTML = "";
  exercise.steps.forEach(step => {
    const li = document.createElement("li");
    li.innerText = step;
    stepsList.appendChild(li);
  });
  
  openModal("modal-exercise-detail");
}

// 6. Calculators Engine Logic
function initCalculators() {
  // Navigation Tabs switching
  document.querySelectorAll(".calc-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".calc-tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      const calcType = btn.getAttribute("data-calc");
      document.querySelectorAll(".calculator-panel").forEach(p => p.classList.remove("active"));
      document.getElementById(`panel-calc-${calcType}`).classList.add("active");
    });
  });
  
  // --- BMI Form ---
  const bmiForm = document.getElementById("form-bmi");
  // Fill inputs if default details exist in state
  if (state.weightHistory.length > 0) {
    document.getElementById("bmi-weight").value = state.weightHistory[state.weightHistory.length - 1].weight;
    document.getElementById("bmi-height").value = 175; // Average default
  }
  
  bmiForm.addEventListener("submit", () => {
    const w = parseFloat(document.getElementById("bmi-weight").value);
    const h = parseFloat(document.getElementById("bmi-height").value) / 100; // to meters
    
    if (w > 0 && h > 0) {
      const bmi = w / (h * h);
      const bmiRounded = bmi.toFixed(1);
      
      document.getElementById("bmi-value-display").innerText = bmiRounded;
      
      let status = "NORMAL";
      let statusClass = "status-healthy";
      let textOffsetPercentage = 0; // Gauge calculations mapping (BMI range 15 to 35 -> 20 span)
      
      if (bmi < 18.5) {
        status = "UNDERWEIGHT";
        statusClass = "status-underweight";
        textOffsetPercentage = Math.max(5, ((bmi - 12) / 6.5) * 18); // Map 12-18.5 under blue
      } else if (bmi < 25) {
        status = "HEALTHY";
        statusClass = "status-healthy";
        textOffsetPercentage = 18.5 + ((bmi - 18.5) / 6.5) * 25; // Map 18.5-25 under green
      } else if (bmi < 30) {
        status = "OVERWEIGHT";
        statusClass = "status-overweight";
        textOffsetPercentage = 43.5 + ((bmi - 25) / 5) * 30; // Map 25-30 under orange
      } else {
        status = "OBESE";
        statusClass = "status-obese";
        textOffsetPercentage = 73.5 + Math.min(26.5, ((bmi - 30) / 10) * 26.5); // Map 30+ under red
      }
      
      // Update label texts & styles
      const displayElem = document.getElementById("bmi-status-display");
      displayElem.innerText = status;
      displayElem.className = `gauge-status ${statusClass}`;
      
      // Animate SVG arc stroke offset (Total dash length: 251.3)
      const fillOffset = 251.3 - (251.3 * textOffsetPercentage) / 100;
      document.getElementById("bmi-gauge-fill").style.strokeDashoffset = fillOffset;
      
      showToast(`BMI Calculated: ${bmiRounded} (${status})`);
    }
  });
  
  // --- BMR Form ---
  const bmrForm = document.getElementById("form-bmr");
  document.getElementById("bmr-weight").value = state.weightHistory[state.weightHistory.length - 1].weight;
  document.getElementById("bmr-height").value = 175;
  document.getElementById("bmr-age").value = 25;
  
  bmrForm.addEventListener("submit", () => {
    const age = parseInt(document.getElementById("bmr-age").value);
    const weight = parseFloat(document.getElementById("bmr-weight").value);
    const height = parseFloat(document.getElementById("bmr-height").value);
    const gender = document.getElementById("bmr-gender").value;
    const activity = parseFloat(document.getElementById("bmr-activity").value);
    
    let bmr = 0;
    if (gender === "male") {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
    
    const tdee = bmr * activity;
    const bmrRounded = Math.round(bmr);
    const tdeeRounded = Math.round(tdee);
    
    document.getElementById("bmr-value-display").innerText = tdeeRounded;
    document.getElementById("bmr-raw-val").innerText = bmrRounded;
    
    // Animate BMR gauge (Scale TDEE from 1000 to 4000 kcal)
    const pct = Math.max(0, Math.min(100, ((tdeeRounded - 1000) / 3000) * 100));
    const fillOffset = 251.3 - (251.3 * pct) / 100;
    document.getElementById("bmr-gauge-fill").style.strokeDashoffset = fillOffset;
    
    showToast(`BMR: ${bmrRounded} kcal, Daily Needs (TDEE): ${tdeeRounded} kcal calculated.`);
  });
  
  // --- 1RM Form ---
  const onermForm = document.getElementById("form-onerm");
  onermForm.addEventListener("submit", () => {
    const w = parseFloat(document.getElementById("onerm-weight").value);
    const r = parseInt(document.getElementById("onerm-reps").value);
    
    if (w > 0 && r > 0) {
      // Epley Formula: 1RM = w * (1 + r / 30)
      const onerm = w * (1 + r / 30);
      const onermRounded = Math.round(onerm);
      
      document.getElementById("onerm-value-display").innerText = onermRounded;
      
      // Target percentages table breakdown
      const listDiv = document.getElementById("onerm-percentage-list");
      listDiv.innerHTML = `
        <h4 style="color:#ffffff; margin-bottom: 0.5rem; font-weight:600;">Percentage Training Guide</h4>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:0.4rem;">
          <div><strong>95% (2 reps):</strong> ${Math.round(onerm * 0.95)} kg</div>
          <div><strong>90% (4 reps):</strong> ${Math.round(onerm * 0.90)} kg</div>
          <div><strong>85% (6 reps):</strong> ${Math.round(onerm * 0.85)} kg</div>
          <div><strong>80% (8 reps):</strong> ${Math.round(onerm * 0.80)} kg</div>
          <div><strong>75% (10 reps):</strong> ${Math.round(onerm * 0.75)} kg</div>
          <div><strong>70% (12 reps):</strong> ${Math.round(onerm * 0.70)} kg</div>
        </div>
      `;
      
      // Animate 1RM gauge (Weight range 20kg to 200kg)
      const pct = Math.max(0, Math.min(100, ((onermRounded - 20) / 180) * 100));
      const fillOffset = 251.3 - (251.3 * pct) / 100;
      document.getElementById("onerm-gauge-fill").style.strokeDashoffset = fillOffset;
      
      showToast(`1RM Estimated: ${onermRounded} kg.`);
    }
  });
}

// 7. Nutrition Engine & Meal Logs
function initHydration() {
  const updateWaterUI = () => {
    document.getElementById("water-val-display").innerText = `${state.water} / 3,000 ml`;
    
    // Animation cup heights (Goal = 3000 ml)
    const pct = Math.min(100, (state.water / 3000) * 100);
    document.getElementById("water-fill-level").style.height = `${pct}%`;
  };
  
  document.getElementById("btn-water-250").addEventListener("click", () => {
    state.water += 250;
    saveState();
    updateWaterUI();
    updateDashboard();
    showToast("Added 250ml water hydration!");
  });
  
  document.getElementById("btn-water-500").addEventListener("click", () => {
    state.water += 500;
    saveState();
    updateWaterUI();
    updateDashboard();
    showToast("Added 500ml water hydration!");
  });
  
  updateWaterUI();
}

function renderMealLogs() {
  const container = document.getElementById("meal-logs-container");
  container.innerHTML = "";
  
  let totalC = 0, totalP = 0, totalCarb = 0, totalF = 0;
  
  if (state.meals.length === 0) {
    container.innerHTML = `<p style="text-align:center; color:var(--color-text-muted); padding:1.5rem;">No meals logged today. Hit "Add Meal" to log details!</p>`;
  } else {
    state.meals.forEach((meal) => {
      totalC += meal.calories;
      totalP += meal.protein;
      totalCarb += meal.carbs;
      totalF += meal.fats;
      
      const item = document.createElement("div");
      item.className = "meal-item";
      item.innerHTML = `
        <div class="meal-info">
          <h4>${meal.name}</h4>
          <p>${meal.category} &bull; P: ${meal.protein}g, C: ${meal.carbs}g, F: ${meal.fats}g</p>
        </div>
        <div style="display:flex; align-items:center; gap:1rem;">
          <span class="meal-calories">${meal.calories} kcal</span>
          <button class="btn-icon btn-delete-meal" data-id="${meal.id}" style="width:30px; height:30px; border-radius:8px; font-size:0.8rem; border-color:transparent;">
            <i class="fa-solid fa-trash-can" style="color:#EF4444;"></i>
          </button>
        </div>
      `;
      container.appendChild(item);
    });
  }
  
  // Save logged calorie totals back to stats object
  state.calories = totalC;
  saveState();
  
  // Set Macro horizontal meters (Targets: C:300g, P:150g, F:80g)
  document.getElementById("nut-carbs").innerText = `${totalCarb}g`;
  document.getElementById("nut-protein").innerText = `${totalP}g`;
  document.getElementById("nut-fats").innerText = `${totalF}g`;
  
  const cPct = Math.min(100, (totalCarb / 300) * 100);
  const pPct = Math.min(100, (totalP / 150) * 100);
  const fPct = Math.min(100, (totalF / 80) * 100);
  
  document.getElementById("macro-fill-carbs").style.width = `${cPct}%`;
  document.getElementById("macro-fill-protein").style.width = `${pPct}%`;
  document.getElementById("macro-fill-fats").style.width = `${fPct}%`;
  
  // Attach Delete Meal listeners
  container.querySelectorAll(".btn-delete-meal").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.getAttribute("data-id"));
      state.meals = state.meals.filter(m => m.id !== id);
      saveState();
      renderMealLogs();
      updateDashboard();
      showToast("Meal entry removed.");
    });
  });
}

// 8. Progress charts engine (using CDN Chart.js)
function initWeightChart() {
  const chartCanvas = document.getElementById('weight-progress-chart');
  if (!chartCanvas) return;
  const ctx = chartCanvas.getContext('2d');
  
  // Creating vertical color fading gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, 240);
  gradient.addColorStop(0, 'rgba(163, 230, 53, 0.25)');
  gradient.addColorStop(1, 'rgba(163, 230, 53, 0.0)');

  weightChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: state.weightHistory.map(w => w.date),
      datasets: [{
        label: 'Weight (kg)',
        data: state.weightHistory.map(w => w.weight),
        borderColor: '#A3E635',
        borderWidth: 3,
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#22D3EE',
        pointBorderColor: '#0E1524',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: '#A3E635',
        pointHoverBorderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0E1524',
          titleColor: '#A3E635',
          bodyColor: '#F8FAFC',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          borderWidth: 1,
          padding: 10,
          displayColors: false,
          callbacks: {
            label: function(context) {
              return `Weight: ${context.parsed.y} kg`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.02)' },
          ticks: { color: '#94A3B8', font: { family: 'Inter', size: 10 } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.02)' },
          ticks: { color: '#94A3B8', font: { family: 'Inter', size: 10 } }
        }
      }
    }
  });
}

// 9. Modals Overlay Triggers
function initModals() {
  // Setup overlay closing handles
  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      // Close only if clicked outer container or explicit close button
      if (e.target === overlay || e.target.closest(".modal-close")) {
        closeModal(overlay.id);
      }
    });
  });
  
  // Submit Add Meal Form Handle
  const mealForm = document.getElementById("form-add-meal");
  mealForm.addEventListener("submit", () => {
    const name = document.getElementById("meal-name").value;
    const category = document.getElementById("meal-category").value;
    const calories = parseInt(document.getElementById("meal-cal").value);
    const protein = parseInt(document.getElementById("meal-protein").value);
    const carbs = parseInt(document.getElementById("meal-carbs").value);
    const fats = parseInt(document.getElementById("meal-fats").value);
    
    const newMeal = {
      id: Date.now(),
      name,
      category,
      calories,
      protein,
      carbs,
      fats
    };
    
    state.meals.push(newMeal);
    saveState();
    
    // Reload components
    renderMealLogs();
    updateDashboard();
    closeModal("modal-add-meal");
    mealForm.reset();
    showToast(`Logged meal entry: ${name}`);
  });
  
  // Submit weight Log Handle
  const weightForm = document.getElementById("form-log-weight");
  weightForm.addEventListener("submit", () => {
    const wt = parseFloat(document.getElementById("weight-input").value);
    
    if (wt > 0) {
      const today = new Date();
      const options = { month: 'short', day: 'numeric' };
      const dateLabel = today.toLocaleDateString("en-US", options);
      
      // Add or update today's weight
      const lastEntry = state.weightHistory[state.weightHistory.length - 1];
      if (lastEntry && lastEntry.date === dateLabel) {
        lastEntry.weight = wt;
      } else {
        state.weightHistory.push({ date: dateLabel, weight: wt });
      }
      
      // Limit list to last 10 entries to keep layout clean
      if (state.weightHistory.length > 10) {
        state.weightHistory.shift();
      }
      
      // Toggle weight Checklist Item
      state.dailyChecklist.weight = true;
      saveState();
      
      // Update components
      updateDashboard();
      initChecklist();
      
      // Reload weight chart values
      if (weightChart) {
        weightChart.data.labels = state.weightHistory.map(w => w.date);
        weightChart.data.datasets[0].data = state.weightHistory.map(w => w.weight);
        weightChart.update();
      }
      
      closeModal("modal-log-weight");
      weightForm.reset();
      showToast(`Recorded weight: ${wt} kg!`);
    }
  });
  
  // Load initially logged items
  renderMealLogs();
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add("active");
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove("active");
  }
}

// 10. Custom Workout Routine Builder
function initCustomWorkoutBuilder() {
  const checklistContainer = document.getElementById("cust-workout-exercises-checklist");
  checklistContainer.innerHTML = "";
  
  EXERCISES.forEach(ex => {
    const label = document.createElement("label");
    label.style.display = "flex";
    label.style.alignItems = "center";
    label.style.gap = "0.5rem";
    label.style.fontSize = "0.8rem";
    label.style.cursor = "pointer";
    label.innerHTML = `
      <input type="checkbox" value="${ex.name}" class="cust-ex-chk" style="accent-color:var(--color-primary);">
      <span>${ex.name} (${ex.category})</span>
    `;
    checklistContainer.appendChild(label);
  });
  
  const customForm = document.getElementById("form-custom-workout");
  customForm.addEventListener("submit", () => {
    const name = document.getElementById("cust-workout-name").value;
    const duration = parseInt(document.getElementById("cust-workout-duration").value);
    const calories = parseInt(document.getElementById("cust-workout-cal").value);
    
    // Get checked exercises
    const selectedEx = [];
    customForm.querySelectorAll(".cust-ex-chk:checked").forEach(chk => {
      selectedEx.push(chk.value);
    });
    
    if (selectedEx.length === 0) {
      alert("Please select at least one exercise from the checklist!");
      return;
    }
    
    const newRoutine = {
      id: `custom-${Date.now()}`,
      name,
      duration,
      calories,
      level: "Intermediate", // Standard fallback
      exercises: selectedEx
    };
    
    state.customWorkouts.push(newRoutine);
    saveState();
    
    renderPresetWorkouts();
    closeModal("modal-custom-workout");
    customForm.reset();
    showToast(`Added custom routine: ${name}`);
  });
}

// Toast Notifications System
function showToast(message) {
  const toast = document.getElementById("toast-notification");
  const text = document.getElementById("toast-text");
  
  text.innerText = message;
  toast.classList.add("show");
  
  // Sliding out handle after 3.5 seconds
  setTimeout(() => {
    toast.classList.remove("show");
  }, 3500);
}
