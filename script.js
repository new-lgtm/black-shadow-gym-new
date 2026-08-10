// ===== THE BLACK SHADOW GYM APP =====
// Complete self-guided gym companion

// ===== DATA STORE =====
const APP_KEY = 'blackShadowGym';

const defaultData = {
    profile: { name: '', weight: 0, height: 0, goal: '' },
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: null,
    totalWorkouts: 0,
    totalCalories: 0,
    totalMinutes: 0,
    repLogs: [],
    personalRecords: {},
    tasks: [],
    completedChallenges: {},
    habits: {},
    waterIntake: {},
    history: [],
    achievements: [],
    customWorkouts: [],
    blitzRecords: {},
    plankBest: 0,
    workoutDays: {}
};

let appData = {};

function loadData() {
    try {
        const saved = localStorage.getItem(APP_KEY);
        appData = saved ? { ...defaultData, ...JSON.parse(saved) } : { ...defaultData };
    } catch (e) {
        appData = { ...defaultData };
    }
}

function saveData() {
    localStorage.setItem(APP_KEY, JSON.stringify(appData));
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    loadData();

    setTimeout(() => {
        document.getElementById('app').classList.remove('hidden');
        initApp();
    }, 2800);
});

function initApp() {
    checkStreak();
    updateGreeting();
    updateDashboard();
    updateProfileUI();
    generateWeeklyCalendar();
    newMotivation();
    selectWorkoutDay('push', document.querySelector('.day-btn.active'));
    generateDailyChallenges();
    loadTasks();
    loadHabits();
    loadWater();
    loadRepLog();
    loadPRs();
    loadVolumeChart();
    loadHistory();
    loadBadges();
    generateAMRAPCircuit();
    loadBlitzRecords();
    updatePlankBest();
}

// ===== STREAK SYSTEM =====
function checkStreak() {
    const today = getToday();
    const yesterday = getDateStr(new Date(Date.now() - 86400000));

    if (appData.lastActiveDate === today) return;

    if (appData.lastActiveDate === yesterday) {
        appData.streak++;
    } else if (appData.lastActiveDate !== today) {
        appData.streak = appData.lastActiveDate ? 0 : 0;
    }

    appData.lastActiveDate = today;
    saveData();
}

function markActive() {
    const today = getToday();
    if (appData.lastActiveDate !== today) {
        appData.lastActiveDate = today;
        checkStreak();
    }
    appData.workoutDays[today] = true;
    saveData();
}

// ===== XP & LEVEL SYSTEM =====
function addXP(amount) {
    appData.xp += amount;
    const xpPerLevel = 100 * appData.level;

    while (appData.xp >= xpPerLevel) {
        appData.xp -= xpPerLevel;
        appData.level++;
        showToast(`🎉 Level Up! You're now Level ${appData.level}!`);
    }

    saveData();
    updateProfileUI();
    checkAchievements();
}

// ===== NAVIGATION =====
function switchPage(page, btn) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (page === 'history') loadHistory();
    if (page === 'reps') { loadRepLog(); loadPRs(); loadVolumeChart(); }
    if (page === 'dashboard') updateDashboard();
}

// ===== PROFILE =====
function toggleProfile() {
    document.getElementById('profileModal').classList.toggle('hidden');
}

function saveProfile() {
    appData.profile.name = document.getElementById('userName').value;
    appData.profile.weight = parseFloat(document.getElementById('userWeight').value) || 0;
    appData.profile.height = parseFloat(document.getElementById('userHeight').value) || 0;
    appData.profile.goal = document.getElementById('userGoal').value;
    saveData();
    updateGreeting();
    updateProfileUI();
    showToast('Profile saved!');
}

function updateProfileUI() {
    const { xp, level, totalWorkouts, totalCalories, totalMinutes } = appData;
    const xpNeeded = 100 * level;

    document.getElementById('levelBadge').textContent = `LVL ${level}`;
    document.getElementById('xpBarFill').style.width = `${(xp / xpNeeded) * 100}%`;
    document.getElementById('xpText').textContent = `${xp} / ${xpNeeded} XP`;
    document.getElementById('totalXP').textContent = `${xp} XP`;
    document.getElementById('totalWorkouts').textContent = totalWorkouts;
    document.getElementById('totalCalories').textContent = totalCalories;
    document.getElementById('totalMinutes').textContent = totalMinutes;
    document.getElementById('totalAchievements').textContent = appData.achievements.length;
    document.getElementById('streakCount').textContent = appData.streak;
    document.getElementById('profileName').textContent = appData.profile.name || 'Shadow Warrior';

    document.getElementById('userName').value = appData.profile.name;
    document.getElementById('userWeight').value = appData.profile.weight || '';
    document.getElementById('userHeight').value = appData.profile.height || '';
    document.getElementById('userGoal').value = appData.profile.goal;
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greet = 'Good Evening';
    if (hour < 12) greet = 'Good Morning';
    else if (hour < 17) greet = 'Good Afternoon';
    const name = appData.profile.name || 'Warrior';
    document.getElementById('greeting').textContent = `${greet}, ${name}`;
}

function resetAllData() {
    if (confirm('Are you sure? This will delete all your progress!')) {
        localStorage.removeItem(APP_KEY);
        location.reload();
    }
}

// ===== DASHBOARD =====
function updateDashboard() {
    const today = getToday();

    // Today's date
    document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-US', {
        weekday: 'long', month: 'short', day: 'numeric'
    });

    // Count today's workouts
    const todayWorkouts = appData.history.filter(h => h.date === today && h.type === 'workout').length;
    document.getElementById('todayWorkoutCount').textContent = todayWorkouts;
    document.getElementById('workoutCircle').setAttribute('stroke-dasharray', `${Math.min(todayWorkouts * 33, 100)}, 100`);

    // Count today's tasks
    const todayTasks = appData.tasks.filter(t => t.done).length;
    const totalTasks = appData.tasks.length || 1;
    document.getElementById('todayTaskCount').textContent = `${todayTasks}/${appData.tasks.length}`;
    document.getElementById('taskCircle').setAttribute('stroke-dasharray', `${(todayTasks / totalTasks) * 100}, 100`);

    // Games
    const todayGames = appData.history.filter(h => h.date === today && h.type === 'game').length;
    document.getElementById('todayGameScore').textContent = todayGames;
    document.getElementById('gameCircle').setAttribute('stroke-dasharray', `${Math.min(todayGames * 25, 100)}, 100`);

    document.getElementById('streakCount').textContent = appData.streak;
}

// ===== WEEKLY CALENDAR =====
function generateWeeklyCalendar() {
    const container = document.getElementById('weeklyCalendar');
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    container.innerHTML = '';
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + mondayOffset + i);
        const dateStr = getDateStr(date);
        const isToday = dateStr === getToday();
        const isCompleted = appData.workoutDays[dateStr];

        container.innerHTML += `
            <div class="week-day ${isToday ? 'today' : ''} ${isCompleted ? 'completed' : ''}">
                <span class="day-label">${dayNames[i]}</span>
                <span class="day-num">${date.getDate()}</span>
                <div class="day-dot"></div>
            </div>
        `;
    }
}

// ===== MOTIVATION =====
const motivationalQuotes = [
    "The only bad workout is the one you didn't do.",
    "Your body can stand almost anything. It's your mind you have to convince.",
    "No trainer? No problem. The shadow trains alone.",
    "Discipline is choosing between what you want now and what you want most.",
    "The pain you feel today will be the strength you feel tomorrow.",
    "Be stronger than your excuses.",
    "Don't stop when you're tired. Stop when you're done.",
    "The iron never lies to you. — Henry Rollins",
    "Success isn't always about greatness. It's about consistency.",
    "Train insane or remain the same.",
    "The only person you are destined to become is the person you decide to be.",
    "Shadows don't follow — they lead.",
    "Fall in love with the process, and the results will come.",
    "You don't have to be extreme, just consistent.",
    "One more rep. One more set. One more day. That's all it takes.",
    "Strength does not come from the body. It comes from the will.",
    "Champions aren't made in gyms. They're made from something deep inside.",
    "Today I will do what others won't, so tomorrow I can do what others can't.",
    "The Black Shadow doesn't rest — it rises.",
    "Be your own trainer. Be your own motivation. Be unstoppable."
];

function newMotivation() {
    const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    document.getElementById('motivationQuote').textContent = `"${quote}"`;
}

// ===== WORKOUT PROGRAMS =====
const workoutPrograms = {
    push: [
        {
            name: 'Chest & Triceps Destroyer',
            difficulty: 'intermediate',
            duration: '45 min',
            calories: 350,
            exercises: [
                { name: 'Flat Bench Press', sets: 4, reps: '8-10', muscle: 'Chest' },
                { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', muscle: 'Upper Chest' },
                { name: 'Dumbbell Flyes', sets: 3, reps: '12-15', muscle: 'Chest' },
                { name: 'Cable Crossover', sets: 3, reps: '12-15', muscle: 'Chest' },
                { name: 'Tricep Pushdown', sets: 3, reps: '12-15', muscle: 'Triceps' },
                { name: 'Overhead Tricep Extension', sets: 3, reps: '10-12', muscle: 'Triceps' },
                { name: 'Push Ups to Failure', sets: 2, reps: 'Max', muscle: 'Chest' }
            ]
        },
        {
            name: 'Beginner Push Day',
            difficulty: 'beginner',
            duration: '30 min',
            calories: 200,
            exercises: [
                { name: 'Push Ups', sets: 3, reps: '10-15', muscle: 'Chest' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: '10-12', muscle: 'Chest' },
                { name: 'Incline Push Ups', sets: 3, reps: '12-15', muscle: 'Upper Chest' },
                { name: 'Tricep Dips (Bench)', sets: 3, reps: '10-12', muscle: 'Triceps' },
                { name: 'Diamond Push Ups', sets: 2, reps: '8-10', muscle: 'Triceps' }
            ]
        },
        {
            name: 'Advanced Push Annihilation',
            difficulty: 'advanced',
            duration: '60 min',
            calories: 500,
            exercises: [
                { name: 'Heavy Bench Press', sets: 5, reps: '5-6', muscle: 'Chest' },
                { name: 'Incline Barbell Press', sets: 4, reps: '6-8', muscle: 'Upper Chest' },
                { name: 'Weighted Dips', sets: 4, reps: '8-10', muscle: 'Chest/Triceps' },
                { name: 'Decline Dumbbell Press', sets: 3, reps: '10-12', muscle: 'Lower Chest' },
                { name: 'Pec Deck Flyes', sets: 3, reps: '12-15', muscle: 'Chest' },
                { name: 'Close Grip Bench Press', sets: 4, reps: '8-10', muscle: 'Triceps' },
                { name: 'Skull Crushers', sets: 3, reps: '10-12', muscle: 'Triceps' },
                { name: 'Tricep Kickbacks', sets: 3, reps: '12-15', muscle: 'Triceps' }
            ]
        }
    ],
    pull: [
        {
            name: 'Back & Biceps Builder',
            difficulty: 'intermediate',
            duration: '45 min',
            calories: 350,
            exercises: [
                { name: 'Deadlift', sets: 4, reps: '6-8', muscle: 'Back' },
                { name: 'Pull Ups', sets: 4, reps: '8-10', muscle: 'Lats' },
                { name: 'Barbell Row', sets: 4, reps: '8-10', muscle: 'Back' },
                { name: 'Seated Cable Row', sets: 3, reps: '10-12', muscle: 'Mid Back' },
                { name: 'Face Pulls', sets: 3, reps: '15', muscle: 'Rear Delts' },
                { name: 'Barbell Curl', sets: 3, reps: '10-12', muscle: 'Biceps' },
                { name: 'Hammer Curls', sets: 3, reps: '10-12', muscle: 'Biceps' }
            ]
        },
        {
            name: 'Beginner Pull Day',
            difficulty: 'beginner',
            duration: '30 min',
            calories: 200,
            exercises: [
                { name: 'Lat Pulldown', sets: 3, reps: '10-12', muscle: 'Lats' },
                { name: 'Dumbbell Row', sets: 3, reps: '10-12', muscle: 'Back' },
                { name: 'Seated Row Machine', sets: 3, reps: '12', muscle: 'Mid Back' },
                { name: 'Dumbbell Curl', sets: 3, reps: '12', muscle: 'Biceps' },
                { name: 'Reverse Flyes', sets: 2, reps: '15', muscle: 'Rear Delts' }
            ]
        }
    ],
    legs: [
        {
            name: 'Leg Day Massacre',
            difficulty: 'intermediate',
            duration: '50 min',
            calories: 400,
            exercises: [
                { name: 'Barbell Squat', sets: 4, reps: '8-10', muscle: 'Quads' },
                { name: 'Romanian Deadlift', sets: 4, reps: '10-12', muscle: 'Hamstrings' },
                { name: 'Leg Press', sets: 3, reps: '12', muscle: 'Quads' },
                { name: 'Walking Lunges', sets: 3, reps: '12 each', muscle: 'Quads/Glutes' },
                { name: 'Leg Curl', sets: 3, reps: '12-15', muscle: 'Hamstrings' },
                { name: 'Leg Extension', sets: 3, reps: '12-15', muscle: 'Quads' },
                { name: 'Calf Raises', sets: 4, reps: '15-20', muscle: 'Calves' }
            ]
        },
        {
            name: 'Bodyweight Leg Blast',
            difficulty: 'beginner',
            duration: '25 min',
            calories: 250,
            exercises: [
                { name: 'Bodyweight Squats', sets: 4, reps: '15-20', muscle: 'Quads' },
                { name: 'Lunges', sets: 3, reps: '12 each', muscle: 'Quads/Glutes' },
                { name: 'Glute Bridges', sets: 3, reps: '15', muscle: 'Glutes' },
                { name: 'Wall Sit', sets: 3, reps: '30 sec', muscle: 'Quads' },
                { name: 'Calf Raises', sets: 3, reps: '20', muscle: 'Calves' },
                { name: 'Jump Squats', sets: 2, reps: '10', muscle: 'Quads' }
            ]
        }
    ],
    upper: [
        {
            name: 'Upper Body Power',
            difficulty: 'intermediate',
            duration: '50 min',
            calories: 380,
            exercises: [
                { name: 'Overhead Press', sets: 4, reps: '8-10', muscle: 'Shoulders' },
                { name: 'Bench Press', sets: 4, reps: '8-10', muscle: 'Chest' },
                { name: 'Barbell Row', sets: 4, reps: '8-10', muscle: 'Back' },
                { name: 'Lateral Raises', sets: 3, reps: '12-15', muscle: 'Shoulders' },
                { name: 'Dumbbell Curl', sets: 3, reps: '10-12', muscle: 'Biceps' },
                { name: 'Tricep Pushdown', sets: 3, reps: '10-12', muscle: 'Triceps' },
                { name: 'Shrugs', sets: 3, reps: '12-15', muscle: 'Traps' }
            ]
        }
    ],
    full: [
        {
            name: 'Full Body Blitz',
            difficulty: 'intermediate',
            duration: '55 min',
            calories: 450,
            exercises: [
                { name: 'Squat', sets: 4, reps: '8-10', muscle: 'Quads' },
                { name: 'Bench Press', sets: 4, reps: '8-10', muscle: 'Chest' },
                { name: 'Barbell Row', sets: 3, reps: '10-12', muscle: 'Back' },
                { name: 'Overhead Press', sets: 3, reps: '10-12', muscle: 'Shoulders' },
                { name: 'Romanian Deadlift', sets: 3, reps: '10-12', muscle: 'Hamstrings' },
                { name: 'Pull Ups', sets: 3, reps: '8-10', muscle: 'Lats' },
                { name: 'Plank', sets: 3, reps: '45 sec', muscle: 'Core' }
            ]
        },
        {
            name: 'Beginner Full Body',
            difficulty: 'beginner',
            duration: '35 min',
            calories: 280,
            exercises: [
                { name: 'Goblet Squat', sets: 3, reps: '12', muscle: 'Quads' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: '10', muscle: 'Chest' },
                { name: 'Lat Pulldown', sets: 3, reps: '10', muscle: 'Back' },
                { name: 'Dumbbell Shoulder Press', sets: 3, reps: '10', muscle: 'Shoulders' },
                { name: 'Leg Curl', sets: 3, reps: '12', muscle: 'Hamstrings' },
                { name: 'Plank', sets: 2, reps: '30 sec', muscle: 'Core' }
            ]
        }
    ],
    cardio: [
        {
            name: 'HIIT Cardio Burn',
            difficulty: 'advanced',
            duration: '30 min',
            calories: 400,
            exercises: [
                { name: 'Burpees', sets: 4, reps: '12', muscle: 'Full Body' },
                { name: 'Mountain Climbers', sets: 4, reps: '20 each', muscle: 'Core' },
                { name: 'Jump Squats', sets: 4, reps: '15', muscle: 'Legs' },
                { name: 'High Knees', sets: 4, reps: '30 sec', muscle: 'Cardio' },
                { name: 'Box Jumps', sets: 3, reps: '12', muscle: 'Legs' },
                { name: 'Battle Ropes', sets: 3, reps: '30 sec', muscle: 'Arms' },
                { name: 'Jumping Lunges', sets: 3, reps: '10 each', muscle: 'Legs' }
            ]
        },
        {
            name: 'Steady State Cardio',
            difficulty: 'beginner',
            duration: '40 min',
            calories: 300,
            exercises: [
                { name: 'Treadmill Walk/Jog', sets: 1, reps: '15 min', muscle: 'Cardio' },
                { name: 'Stationary Bike', sets: 1, reps: '10 min', muscle: 'Cardio' },
                { name: 'Elliptical', sets: 1, reps: '10 min', muscle: 'Full Body' },
                { name: 'Rowing Machine', sets: 1, reps: '5 min', muscle: 'Full Body' }
            ]
        }
    ]
};

function selectWorkoutDay(day, btn) {
    document.querySelectorAll('.day-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const list = document.getElementById('workoutList');
    const workouts = [...(workoutPrograms[day] || []), ...appData.customWorkouts.filter(w => w.day === day)];

    if (workouts.length === 0) {
        list.innerHTML = '<div class="empty-state"><i class="fas fa-dumbbell"></i><p>No workouts for this category yet.</p></div>';
        return;
    }

    list.innerHTML = workouts.map((w, i) => `
        <div class="workout-item" onclick="openWorkout('${day}', ${i})">
            <div class="workout-item-header">
                <h4>${w.name}</h4>
                <span class="workout-difficulty diff-${w.difficulty}">${w.difficulty}</span>
            </div>
            <div class="workout-item-info">
                <span><i class="fas fa-clock"></i> ${w.duration}</span>
                <span><i class="fas fa-fire"></i> ~${w.calories} cal</span>
                <span><i class="fas fa-list"></i> ${w.exercises.length} exercises</span>
            </div>
        </div>
    `).join('');
}

function startQuickWorkout(muscle) {
    switchPage('workouts', document.querySelectorAll('.nav-btn')[1]);
    const mapping = { chest: 'push', back: 'pull', legs: 'legs', arms: 'pull', shoulders: 'upper', core: 'full' };
    const day = mapping[muscle] || 'push';
    const btn = document.querySelector(`.day-btn[onclick*="${day}"]`);
    if (btn) selectWorkoutDay(day, btn);
}

// ===== ACTIVE WORKOUT =====
let activeWorkout = null;
let workoutTimerInterval = null;
let workoutStartTime = null;

function openWorkout(day, index) {
    const allWorkouts = [...(workoutPrograms[day] || []), ...appData.customWorkouts.filter(w => w.day === day)];
    activeWorkout = allWorkouts[index];
    if (!activeWorkout) return;

    document.getElementById('activeWorkoutName').textContent = activeWorkout.name;
    document.getElementById('workoutModal').classList.remove('hidden');

    const list = document.getElementById('activeExerciseList');
    list.innerHTML = activeWorkout.exercises.map((ex, i) => `
        <div class="exercise-item" id="exercise-${i}">
            <div class="exercise-item-header">
                <h5>${ex.name}</h5>
                <span class="exercise-target">${ex.muscle} • ${ex.reps} reps</span>
            </div>
            <div class="set-tracker">
                ${Array.from({ length: ex.sets }, (_, s) => `
                    <button class="set-btn" onclick="toggleSet(${i}, ${s}, this)" data-exercise="${i}" data-set="${s}">${s + 1}</button>
                `).join('')}
            </div>
        </div>
    `).join('');

    // Start timer
    workoutStartTime = Date.now();
    workoutTimerInterval = setInterval(updateWorkoutTimer, 1000);
}

function updateWorkoutTimer() {
    if (!workoutStartTime) return;
    const elapsed = Math.floor((Date.now() - workoutStartTime) / 1000);
    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const secs = String(elapsed % 60).padStart(2, '0');
    document.getElementById('workoutTimer').textContent = `${mins}:${secs}`;
}

function toggleSet(exerciseIndex, setIndex, btn) {
    btn.classList.toggle('done');

    // Check if all sets for this exercise are done
    const exerciseEl = document.getElementById(`exercise-${exerciseIndex}`);
    const allSets = exerciseEl.querySelectorAll('.set-btn');
    const allDone = [...allSets].every(s => s.classList.contains('done'));

    if (allDone) {
        exerciseEl.classList.add('completed');
    } else {
        exerciseEl.classList.remove('completed');
    }

    // Show rest timer
    if (btn.classList.contains('done')) {
        showRestTimer();
    }
}

function completeWorkout() {
    clearInterval(workoutTimerInterval);
    const elapsed = Math.floor((Date.now() - workoutStartTime) / 1000);
    const minutes = Math.floor(elapsed / 60);

    appData.totalWorkouts++;
    appData.totalCalories += activeWorkout.calories || 0;
    appData.totalMinutes += minutes;

    markActive();

    addHistory('workout', `Completed: ${activeWorkout.name}`, `${minutes} min • ~${activeWorkout.calories} cal`);
    addXP(30);
    showToast(`💪 Workout Complete! +30 XP`);

    closeWorkoutModal();
    updateDashboard();
    generateWeeklyCalendar();
    checkAchievements();
}

function closeWorkoutModal() {
    document.getElementById('workoutModal').classList.add('hidden');
    clearInterval(workoutTimerInterval);
    activeWorkout = null;
    workoutStartTime = null;
}

// ===== CUSTOM WORKOUT BUILDER =====
let tempCustomExercises = [];

function addCustomExercise() {
    const name = document.getElementById('customExName').value.trim();
    const sets = parseInt(document.getElementById('customExSets').value) || 3;
    const reps = parseInt(document.getElementById('customExReps').value) || 10;

    if (!name) { showToast('Enter exercise name!'); return; }

    tempCustomExercises.push({ name, sets, reps: String(reps), muscle: 'Custom' });

    document.getElementById('customExName').value = '';
    document.getElementById('customExSets').value = '';
    document.getElementById('customExReps').value = '';

    renderCustomExercises();
}

function renderCustomExercises() {
    const container = document.getElementById('customExercises');
    container.innerHTML = tempCustomExercises.map((ex, i) => `
        <div class="custom-exercise-item">
            <span>${ex.name} — ${ex.sets}×${ex.reps}</span>
            <button onclick="tempCustomExercises.splice(${i}, 1); renderCustomExercises();">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function saveCustomWorkout() {
    const name = document.getElementById('customWorkoutName').value.trim();
    if (!name || tempCustomExercises.length === 0) {
        showToast('Add a name and at least one exercise!');
        return;
    }

    appData.customWorkouts.push({
        name,
        difficulty: 'intermediate',
        duration: `${tempCustomExercises.length * 5} min`,
        calories: tempCustomExercises.length * 30,
        exercises: [...tempCustomExercises],
        day: 'full'
    });

    tempCustomExercises = [];
    document.getElementById('customWorkoutName').value = '';
    document.getElementById('customExercises').innerHTML = '';
    saveData();
    showToast('Custom workout saved!');
    addXP(10);
}

// ===== REP TRACKER =====
function checkCustomExercise() {
    const select = document.getElementById('repExercise');
    const customInput = document.getElementById('customRepExercise');
    if (select.value === 'custom') {
        customInput.classList.remove('hidden');
    } else {
        customInput.classList.add('hidden');
    }
}

function adjustValue(id, delta) {
    const input = document.getElementById(id);
    let val = parseFloat(input.value) + delta;
    if (val < 0) val = 0;
    input.value = val;
}

function logReps() {
    let exercise = document.getElementById('repExercise').value;
    if (exercise === 'custom') {
        exercise = document.getElementById('customRepExercise').value.trim();
    }
    const weight = parseFloat(document.getElementById('repWeight').value) || 0;
    const reps = parseInt(document.getElementById('repCount').value) || 0;
    const sets = parseInt(document.getElementById('repSets').value) || 1;

    if (!exercise) { showToast('Select an exercise!'); return; }
    if (reps <= 0) { showToast('Enter reps!'); return; }

    const log = {
        exercise,
        weight,
        reps,
        sets,
        date: getToday(),
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    appData.repLogs.push(log);

    // Update PR
    if (!appData.personalRecords[exercise] || weight > appData.personalRecords[exercise].weight) {
        if (weight > 0) {
            appData.personalRecords[exercise] = { weight, reps, date: getToday() };
            showToast(`🏆 New PR! ${exercise}: ${weight}kg × ${reps}`);
            addHistory('achievement', `New PR: ${exercise}`, `${weight}kg × ${reps} reps`);
        }
    }

    markActive();
    addXP(5);
    saveData();

    loadRepLog();
    loadPRs();
    loadVolumeChart();
    showToast(`Logged: ${exercise} ${weight}kg × ${reps} reps × ${sets} sets`);
    showRestTimer();
}

function loadRepLog() {
    const today = getToday();
    const todayLogs = appData.repLogs.filter(l => l.date === today);
    const container = document.getElementById('todayRepLog');

    if (todayLogs.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-clipboard-list"></i><p>No reps logged today. Start lifting!</p></div>';
        return;
    }

    container.innerHTML = todayLogs.map((log, i) => `
        <div class="rep-log-item">
            <span class="exercise-name">${log.exercise}</span>
            <div class="rep-details">
                <span><i class="fas fa-weight-hanging"></i> ${log.weight}kg</span>
                <span><i class="fas fa-redo"></i> ${log.reps} × ${log.sets}</span>
                <span><i class="fas fa-clock"></i> ${log.time}</span>
            </div>
            <button onclick="deleteRepLog(${i})" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
}

function deleteRepLog(index) {
    const today = getToday();
    let todayCount = 0;
    for (let i = 0; i < appData.repLogs.length; i++) {
        if (appData.repLogs[i].date === today) {
            if (todayCount === index) {
                appData.repLogs.splice(i, 1);
                break;
            }
            todayCount++;
        }
    }
    saveData();
    loadRepLog();
    loadVolumeChart();
}

function loadPRs() {
    const container = document.getElementById('prList');
    const prs = Object.entries(appData.personalRecords);

    if (prs.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-medal"></i><p>Log some reps to see your PRs!</p></div>';
        return;
    }

    container.innerHTML = prs.map(([exercise, pr]) => `
        <div class="pr-item">
            <div>
                <span class="pr-exercise">${exercise}</span>
                <span style="font-size:0.75rem;color:var(--text-muted);display:block">${pr.date}</span>
            </div>
            <span class="pr-record">${pr.weight}kg × ${pr.reps}</span>
        </div>
    `).join('');
}

function loadVolumeChart() {
    const container = document.getElementById('volumeChart');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    let maxVolume = 1;
    const volumes = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + mondayOffset + i);
        const dateStr = getDateStr(date);

        const dayLogs = appData.repLogs.filter(l => l.date === dateStr);
        const volume = dayLogs.reduce((sum, l) => sum + (l.weight * l.reps * l.sets), 0);
        volumes.push(volume);
        if (volume > maxVolume) maxVolume = volume;
    }

    container.innerHTML = volumes.map((vol, i) => `
        <div class="chart-bar-wrapper">
            <span class="chart-value">${vol > 0 ? vol : ''}</span>
            <div class="chart-bar" style="height: ${(vol / maxVolume) * 100}%"></div>
            <span class="chart-label">${days[i]}</span>
        </div>
    `).join('');
}

// ===== DAILY TASKS & CHALLENGES =====
const challengePool = [
    { title: 'Morning Warrior', desc: 'Complete a workout before noon', xp: 20 },
    { title: '100 Push Ups', desc: 'Do 100 push ups throughout the day', xp: 25 },
    { title: '50 Squats', desc: 'Complete 50 bodyweight squats', xp: 20 },
    { title: 'Plank Master', desc: 'Hold a plank for 2 minutes total', xp: 20 },
    { title: 'Hydration King', desc: 'Drink 8 glasses of water', xp: 15 },
    { title: 'No Rest Challenge', desc: 'Complete a workout with <60s rest', xp: 30 },
    { title: 'Double Trouble', desc: 'Complete 2 different workouts', xp: 35 },
    { title: 'Rep Crusher', desc: 'Log at least 5 different exercises', xp: 25 },
    { title: 'Core Blaster', desc: 'Do 100 crunches total', xp: 20 },
    { title: '200 Jumping Jacks', desc: 'Complete 200 jumping jacks', xp: 15 },
    { title: 'Stretch It Out', desc: 'Do a 10-minute stretching routine', xp: 10 },
    { title: 'Walk 5000 Steps', desc: 'Get your daily steps in', xp: 15 },
    { title: 'Burpee Challenge', desc: 'Do 30 burpees', xp: 25 },
    { title: 'Shadow Boxing', desc: '5 rounds of 3-minute shadow boxing', xp: 20 },
    { title: 'Meditation', desc: 'Meditate for 10 minutes post-workout', xp: 10 }
];

function generateDailyChallenges() {
    const today = getToday();

    if (!appData.completedChallenges[today]) {
        appData.completedChallenges[today] = {};
    }

    // Pick 4 random challenges with seed from today
    const seed = hashCode(today);
    const shuffled = [...challengePool].sort((a, b) => {
        return hashCode(a.title + today) - hashCode(b.title + today);
    });
    const dailyChallenges = shuffled.slice(0, 4);

    const container = document.getElementById('challengeList');
    container.innerHTML = dailyChallenges.map((ch, i) => {
        const done = appData.completedChallenges[today][i];
        return `
            <div class="challenge-item ${done ? 'completed' : ''}">
                <button class="challenge-check" onclick="toggleChallenge(${i}, ${ch.xp})">
                    ${done ? '<i class="fas fa-check"></i>' : ''}
                </button>
                <div class="challenge-info">
                    <h4>${ch.title}</h4>
                    <p>${ch.desc}</p>
                </div>
                <span class="challenge-xp">${ch.xp} XP</span>
            </div>
        `;
    }).join('');
}

function toggleChallenge(index, xp) {
    const today = getToday();
    if (!appData.completedChallenges[today]) appData.completedChallenges[today] = {};

    if (appData.completedChallenges[today][index]) {
        return; // Already done
    }

    appData.completedChallenges[today][index] = true;
    saveData();
    addXP(xp);
    showToast(`Challenge complete! +${xp} XP`);
    generateDailyChallenges();
    updateDashboard();
}

// Custom Tasks
function addTask() {
    const input = document.getElementById('newTaskInput');
    const priority = document.getElementById('taskPriority').value;
    const text = input.value.trim();

    if (!text) return;

    appData.tasks.push({
        text,
        priority,
        done: false,
        date: getToday()
    });

    input.value = '';
    saveData();
    loadTasks();
}

function loadTasks() {
    const container = document.getElementById('taskList');

    // Clean old tasks (keep only today and undone)
    appData.tasks = appData.tasks.filter(t => t.date === getToday() || !t.done);

    if (appData.tasks.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-clipboard-check"></i><p>No tasks yet. Add your first task!</p></div>';
        return;
    }

    container.innerHTML = appData.tasks.map((task, i) => `
        <div class="task-item ${task.priority === 'high' ? 'high' : ''} ${task.done ? 'done' : ''}">
            <button class="task-check" onclick="toggleTask(${i})">
                ${task.done ? '<i class="fas fa-check"></i>' : ''}
            </button>
            <span class="task-text">${task.text}</span>
            <button class="task-delete" onclick="deleteTask(${i})"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
}

function toggleTask(index) {
    appData.tasks[index].done = !appData.tasks[index].done;
    if (appData.tasks[index].done) {
        addXP(5);
        showToast('Task completed! +5 XP');
    }
    saveData();
    loadTasks();
    updateDashboard();
}

function deleteTask(index) {
    appData.tasks.splice(index, 1);
    saveData();
    loadTasks();
}

// Habits
const defaultHabits = [
    { id: 'workout', name: 'Complete a Workout', icon: '💪', color: '#e63946' },
    { id: 'protein', name: 'Hit Protein Goal', icon: '🥩', color: '#ff6b35' },
    { id: 'sleep', name: '7+ Hours Sleep', icon: '😴', color: '#a855f7' },
    { id: 'stretch', name: 'Stretch / Mobility', icon: '🧘', color: '#00d4ff' },
    { id: 'nosugar', name: 'No Added Sugar', icon: '🚫', color: '#f7b731' },
    { id: 'steps', name: '8000+ Steps', icon: '🚶', color: '#00ff88' }
];

function loadHabits() {
    const today = getToday();
    if (!appData.habits[today]) appData.habits[today] = {};

    const container = document.getElementById('habitList');
    container.innerHTML = defaultHabits.map(h => {
        const active = appData.habits[today][h.id];
        return `
            <div class="habit-item">
                <div class="habit-icon" style="background: ${h.color}20; color: ${h.color}">
                    ${h.icon}
                </div>
                <div class="habit-info">
                    <h4>${h.name}</h4>
                    <p>${active ? '✅ Done today' : 'Not yet'}</p>
                </div>
                <div class="habit-toggle ${active ? 'active' : ''}" onclick="toggleHabit('${h.id}', this)"></div>
            </div>
        `;
    }).join('');
}

function toggleHabit(id, el) {
    const today = getToday();
    if (!appData.habits[today]) appData.habits[today] = {};

    appData.habits[today][id] = !appData.habits[today][id];

    if (appData.habits[today][id]) {
        el.classList.add('active');
        addXP(5);
        showToast('Habit tracked! +5 XP');
    } else {
        el.classList.remove('active');
    }

    saveData();
    loadHabits();
}

// Water Tracker
function loadWater() {
    const today = getToday();
    const glasses = appData.waterIntake[today] || 0;
    document.getElementById('waterCount').textContent = `${glasses} / 8 glasses`;
    document.getElementById('waterFill').style.height = `${Math.min((glasses / 8) * 100, 100)}%`;
}

function addWater() {
    const today = getToday();
    if (!appData.waterIntake[today]) appData.waterIntake[today] = 0;
    appData.waterIntake[today]++;

    if (appData.waterIntake[today] === 8) {
        addXP(10);
        showToast('💧 Hydration goal reached! +10 XP');
    }

    saveData();
    loadWater();
}

function removeWater() {
    const today = getToday();
    if (appData.waterIntake[today] > 0) {
        appData.waterIntake[today]--;
        saveData();
        loadWater();
    }
}

// ===== GAMES =====

// Rep Blitz
let blitzInterval = null;
let blitzTimeLeft = 60;
let blitzReps = 0;

function startRepBlitz() {
    blitzTimeLeft = 60;
    blitzReps = 0;

    document.getElementById('blitzDisplay').classList.remove('hidden');
    document.getElementById('startBlitz').classList.add('hidden');
    document.getElementById('blitzTimer').textContent = '60';
    document.getElementById('blitzCount').textContent = '0';

    blitzInterval = setInterval(() => {
        blitzTimeLeft--;
        document.getElementById('blitzTimer').textContent = blitzTimeLeft;

        if (blitzTimeLeft <= 0) {
            clearInterval(blitzInterval);
            endRepBlitz();
        }
    }, 1000);
}

function countBlitzRep() {
    if (blitzTimeLeft <= 0) return;
    blitzReps++;
    document.getElementById('blitzCount').textContent = blitzReps;
}

function endRepBlitz() {
    const exercise = document.getElementById('blitzExercise').value;
    document.getElementById('blitzDisplay').classList.add('hidden');
    document.getElementById('startBlitz').classList.remove('hidden');

    if (!appData.blitzRecords[exercise] || blitzReps > appData.blitzRecords[exercise]) {
        appData.blitzRecords[exercise] = blitzReps;
        showToast(`🏆 New Blitz Record! ${exercise}: ${blitzReps} reps!`);
    }

    addHistory('game', `Rep Blitz: ${exercise}`, `${blitzReps} reps in 60 seconds`);
    addXP(15);
    saveData();
    loadBlitzRecords();
    updateDashboard();
}

function loadBlitzRecords() {
    const container = document.getElementById('blitzRecords');
    const records = Object.entries(appData.blitzRecords);

    if (records.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = '<h4 style="margin-bottom:8px;color:var(--text-secondary);">Your Records:</h4>' +
        records.map(([ex, reps]) => `
            <div class="blitz-record-item">
                <span>${ex}</span>
                <span style="color:var(--accent3);font-weight:700">${reps} reps</span>
            </div>
        `).join('');
}

// Workout Roulette
const rouletteExercises = [
    { name: 'Push Ups', reps: [15, 20, 25, 30] },
    { name: 'Squats', reps: [20, 25, 30, 40] },
    { name: 'Burpees', reps: [10, 15, 20, 25] },
    { name: 'Plank', reps: ['30s', '45s', '60s', '90s'] },
    { name: 'Lunges', reps: [10, 15, 20, 25] },
    { name: 'Mountain Climbers', reps: [20, 30, 40, 50] },
    { name: 'Jumping Jacks', reps: [30, 40, 50, 60] },
    { name: 'Sit Ups', reps: [20, 25, 30, 40] },
    { name: 'High Knees', reps: ['20s', '30s', '45s', '60s'] },
    { name: 'Tricep Dips', reps: [10, 15, 20, 25] }
];

function spinRoulette() {
    const wheel = document.getElementById('rouletteWheel');
    const inner = document.getElementById('wheelInner');
    const resultDiv = document.getElementById('rouletteResult');
    const completeBtn = document.getElementById('rouletteComplete');

    // Spin animation
    wheel.style.transform = `rotate(${720 + Math.random() * 360}deg)`;

    setTimeout(() => {
        const exercise = rouletteExercises[Math.floor(Math.random() * rouletteExercises.length)];
        const reps = exercise.reps[Math.floor(Math.random() * exercise.reps.length)];

        inner.innerHTML = `
            <div class="exercise-text">${exercise.name}</div>
            <div class="rep-text">${reps} reps</div>
        `;

        resultDiv.innerHTML = `<i class="fas fa-fire"></i> Do <strong>${reps}</strong> ${exercise.name}!`;
        resultDiv.classList.remove('hidden');
        completeBtn.classList.remove('hidden');
        completeBtn.setAttribute('data-exercise', exercise.name);
        completeBtn.setAttribute('data-reps', reps);
    }, 1000);
}

function completeRoulette() {
    const exercise = document.getElementById('rouletteComplete').getAttribute('data-exercise');
    const reps = document.getElementById('rouletteComplete').getAttribute('data-reps');

    addHistory('game', `Roulette: ${exercise}`, `${reps} reps`);
    addXP(15);
    showToast('Roulette challenge done! +15 XP');
    document.getElementById('rouletteResult').classList.add('hidden');
    document.getElementById('rouletteComplete').classList.add('hidden');
    document.getElementById('wheelInner').innerHTML = '<i class="fas fa-question"></i>';
    document.getElementById('rouletteWheel').style.transform = 'rotate(0deg)';
    updateDashboard();
}

// Fitness Dice
function rollDice() {
    const dice = document.getElementById('dice');
    const value = Math.floor(Math.random() * 6) + 1;
    const exercise = document.getElementById('diceExercise').value;
    const totalReps = value * 5;

    dice.classList.add('rolling');
    setTimeout(() => {
        dice.classList.remove('rolling');
        document.getElementById('diceValue').textContent = value;

        document.getElementById('diceResult').textContent = `Do ${totalReps} ${exercise}! (${value} × 5)`;
        document.getElementById('diceResult').classList.remove('hidden');
        document.getElementById('diceComplete').classList.remove('hidden');
        document.getElementById('diceComplete').setAttribute('data-exercise', exercise);
        document.getElementById('diceComplete').setAttribute('data-reps', totalReps);
    }, 500);
}

function completeDice() {
    const exercise = document.getElementById('diceComplete').getAttribute('data-exercise');
    const reps = document.getElementById('diceComplete').getAttribute('data-reps');

    addHistory('game', `Dice Roll: ${exercise}`, `${reps} reps`);
    addXP(10);
    showToast('Dice challenge done! +10 XP');
    document.getElementById('diceResult').classList.add('hidden');
    document.getElementById('diceComplete').classList.add('hidden');
    document.getElementById('diceValue').textContent = '?';
    updateDashboard();
}

// Plank Challenge
let plankInterval = null;
let plankSeconds = 0;
let plankRunning = false;

function togglePlank() {
    const btn = document.getElementById('plankBtn');

    if (!plankRunning) {
        plankRunning = true;
        plankSeconds = 0;
        btn.innerHTML = '<i class="fas fa-stop"></i> Stop';
        btn.style.background = 'linear-gradient(135deg, #e63946, #c2232f)';

        plankInterval = setInterval(() => {
            plankSeconds++;
            document.getElementById('plankTimerDisplay').textContent = formatPlankTime(plankSeconds);
        }, 1000);
    } else {
        plankRunning = false;
        clearInterval(plankInterval);
        btn.innerHTML = '<i class="fas fa-play"></i> Start Plank';
        btn.style.background = '';

        if (plankSeconds > appData.plankBest) {
            appData.plankBest = plankSeconds;
            showToast(`🏆 New Plank Record: ${formatPlankTime(plankSeconds)}!`);
        }

        addHistory('game', 'Plank Holdout', formatPlankTime(plankSeconds));
        addXP(Math.floor(plankSeconds / 10));
        saveData();
        updatePlankBest();
        updateDashboard();
    }
}

function formatPlankTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

function updatePlankBest() {
    document.getElementById('plankBest').textContent = formatPlankTime(appData.plankBest);
}

// AMRAP
let amrapInterval = null;
let amrapTimeLeft = 0;
let amrapRoundsCount = 0;

const amrapCircuits = [
    [
        { name: '10 Push Ups', icon: 'fas fa-arrows-alt' },
        { name: '15 Squats', icon: 'fas fa-walking' },
        { name: '10 Sit Ups', icon: 'fas fa-child' },
        { name: '20 Jumping Jacks', icon: 'fas fa-star' }
    ],
    [
        { name: '5 Burpees', icon: 'fas fa-bolt' },
        { name: '10 Lunges (each)', icon: 'fas fa-walking' },
        { name: '15 Mountain Climbers', icon: 'fas fa-mountain' },
        { name: '20 High Knees', icon: 'fas fa-running' }
    ],
    [
        { name: '8 Push Ups', icon: 'fas fa-arrows-alt' },
        { name: '12 Dumbbell Rows', icon: 'fas fa-dumbbell' },
        { name: '10 Goblet Squats', icon: 'fas fa-walking' },
        { name: '30s Plank', icon: 'fas fa-hourglass-half' }
    ]
];

function generateAMRAPCircuit() {
    const circuit = amrapCircuits[Math.floor(Math.random() * amrapCircuits.length)];
    document.getElementById('amrapCircuit').innerHTML = circuit.map(ex => `
        <div class="amrap-exercise"><i class="${ex.icon}"></i> ${ex.name}</div>
    `).join('');
}

function startAMRAP() {
    amrapTimeLeft = parseInt(document.getElementById('amrapTime').value);
    amrapRoundsCount = 0;

    document.getElementById('amrapActive').classList.remove('hidden');
    document.getElementById('amrapBtn').classList.add('hidden');
    document.getElementById('amrapRounds').textContent = '0';

    amrapInterval = setInterval(() => {
        amrapTimeLeft--;
        const m = Math.floor(amrapTimeLeft / 60);
        const s = amrapTimeLeft % 60;
        document.getElementById('amrapTimer').textContent = `${m}:${String(s).padStart(2, '0')}`;

        if (amrapTimeLeft <= 0) {
            stopAMRAP();
        }
    }, 1000);
}

function addAMRAPRound() {
    amrapRoundsCount++;
    document.getElementById('amrapRounds').textContent = amrapRoundsCount;
}

function stopAMRAP() {
    clearInterval(amrapInterval);
    document.getElementById('amrapActive').classList.add('hidden');
    document.getElementById('amrapBtn').classList.remove('hidden');

    addHistory('game', 'AMRAP Circuit', `${amrapRoundsCount} rounds`);
    addXP(20 + amrapRoundsCount * 5);
    showToast(`AMRAP Done! ${amrapRoundsCount} rounds! +${20 + amrapRoundsCount * 5} XP`);
    generateAMRAPCircuit();
    updateDashboard();
}

// ===== REST TIMER =====
let restTimerInterval = null;
let restTimeLeft = 90;
let restRunning = false;

function showRestTimer() {
    restTimeLeft = 90;
    restRunning = false;
    document.getElementById('restTimerWidget').classList.remove('hidden');
    updateRestDisplay();
}

function closeRestTimer() {
    document.getElementById('restTimerWidget').classList.add('hidden');
    clearInterval(restTimerInterval);
    restRunning = false;
}

function toggleRestTimer() {
    const btn = document.getElementById('restTimerBtn');
    if (restRunning) {
        clearInterval(restTimerInterval);
        restRunning = false;
        btn.innerHTML = '<i class="fas fa-play"></i>';
    } else {
        restRunning = true;
        btn.innerHTML = '<i class="fas fa-pause"></i>';
        restTimerInterval = setInterval(() => {
            restTimeLeft--;
            updateRestDisplay();
            if (restTimeLeft <= 0) {
                clearInterval(restTimerInterval);
                restRunning = false;
                btn.innerHTML = '<i class="fas fa-play"></i>';
                showToast('⏰ Rest time is up! Go again!');
                // Vibrate if supported
                if (navigator.vibrate) navigator.vibrate(500);
            }
        }, 1000);
    }
}

function adjustRestTimer(delta) {
    restTimeLeft = Math.max(0, restTimeLeft + delta);
    updateRestDisplay();
}

function updateRestDisplay() {
    const m = Math.floor(restTimeLeft / 60);
    const s = restTimeLeft % 60;
    document.getElementById('restTimerDisplay').textContent = `${m}:${String(s).padStart(2, '0')}`;
}

// ===== HISTORY =====
function addHistory(type, title, detail) {
    appData.history.unshift({
        type,
        title,
        detail,
        date: getToday(),
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        timestamp: Date.now()
    });

    // Keep last 100
    if (appData.history.length > 100) appData.history.length = 100;
    saveData();
}

function loadHistory(filter = 'all') {
    const container = document.getElementById('historyList');
    let items = [...appData.history];

    if (filter !== 'all') {
        items = items.filter(h => h.type === filter);
    }

    if (items.length === 0) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-clock"></i><p>No history yet. Start your first workout!</p></div>';
        return;
    }

    const iconMap = {
        workout: 'fas fa-dumbbell',
        game: 'fas fa-gamepad',
        achievement: 'fas fa-trophy',
        rep: 'fas fa-redo'
    };

    container.innerHTML = items.map(h => `
        <div class="history-item">
            <div class="history-icon ${h.type}">
                <i class="${iconMap[h.type] || 'fas fa-circle'}"></i>
            </div>
            <div class="history-info">
                <h4>${h.title}</h4>
                <p>${h.detail || ''}</p>
            </div>
            <span class="history-time">${h.date}<br>${h.time}</span>
        </div>
    `).join('');
}

function filterHistory(filter, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadHistory(filter);
}

// ===== ACHIEVEMENTS =====
const achievementList = [
    { id: 'first_workout', name: 'First Blood', desc: 'Complete your first workout', xp: 50, check: () => appData.totalWorkouts >= 1 },
    { id: 'streak_3', name: 'On Fire', desc: '3-day workout streak', xp: 50, check: () => appData.streak >= 3 },
    { id: 'streak_7', name: 'Week Warrior', desc: '7-day workout streak', xp: 100, check: () => appData.streak >= 7 },
    { id: 'streak_30', name: 'Shadow Legend', desc: '30-day workout streak', xp: 300, check: () => appData.streak >= 30 },
    { id: 'workouts_10', name: 'Getting Serious', desc: 'Complete 10 workouts', xp: 75, check: () => appData.totalWorkouts >= 10 },
    { id: 'workouts_50', name: 'Iron Addict', desc: 'Complete 50 workouts', xp: 150, check: () => appData.totalWorkouts >= 50 },
    { id: 'workouts_100', name: 'Century Club', desc: 'Complete 100 workouts', xp: 300, check: () => appData.totalWorkouts >= 100 },
    { id: 'level_5', name: 'Rising Shadow', desc: 'Reach Level 5', xp: 50, check: () => appData.level >= 5 },
    { id: 'level_10', name: 'Dark Knight', desc: 'Reach Level 10', xp: 100, check: () => appData.level >= 10 },
    { id: 'pr_count_5', name: 'Record Breaker', desc: 'Set 5 personal records', xp: 75, check: () => Object.keys(appData.personalRecords).length >= 5 },
    { id: 'calories_1000', name: 'Calorie Inferno', desc: 'Burn 1000 total calories', xp: 100, check: () => appData.totalCalories >= 1000 },
    { id: 'plank_60', name: 'Iron Core', desc: 'Hold a plank for 60 seconds', xp: 50, check: () => appData.plankBest >= 60 },
    { id: 'plank_180', name: 'Plank God', desc: 'Hold a plank for 3 minutes', xp: 150, check: () => appData.plankBest >= 180 },
    { id: 'rep_master', name: 'Rep Machine', desc: 'Log 100 sets total', xp: 100, check: () => appData.repLogs.length >= 100 }
];

function checkAchievements() {
    achievementList.forEach(ach => {
        if (!appData.achievements.includes(ach.id) && ach.check()) {
            appData.achievements.push(ach.id);
            saveData();
            showAchievement(ach);
            addHistory('achievement', `Badge: ${ach.name}`, ach.desc);
        }
    });
    loadBadges();
}

function showAchievement(ach) {
    document.getElementById('achievementName').textContent = ach.name;
    document.getElementById('achievementXP').textContent = `+${ach.xp} XP`;
    document.getElementById('achievementPopup').classList.remove('hidden');
    addXP(ach.xp);
}

function closeAchievement() {
    document.getElementById('achievementPopup').classList.add('hidden');
}

function loadBadges() {
    const container = document.getElementById('recentBadges');
    const recent = achievementList.filter(a => appData.achievements.includes(a.id)).slice(-3);
    const locked = achievementList.filter(a => !appData.achievements.includes(a.id)).slice(0, 3 - recent.length);

    const all = [...recent.map(a => ({ ...a, unlocked: true })), ...locked.map(a => ({ ...a, unlocked: false }))];

    container.innerHTML = all.map(a => `
        <div class="badge ${a.unlocked ? 'unlocked' : 'locked'}">
            <i class="fas ${a.unlocked ? 'fa-trophy' : 'fa-lock'}"></i>
            <span>${a.name}</span>
        </div>
    `).join('');
}

// ===== UTILITIES =====
function getToday() {
    return getDateStr(new Date());
}

function getDateStr(date) {
    return date.toISOString().split('T')[0];
}

function hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash |= 0;
    }
    return hash;
}

function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toastText').textContent = message;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}