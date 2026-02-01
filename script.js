// Global Variables
let timerInterval, timeLeft = 1500;
let isPaused = false;
let motivationMode = false;
let isDarkMode = true;
let userProfile = JSON.parse(localStorage.getItem('profile') || '{}');
let streaks = JSON.parse(localStorage.getItem('streaks') || '{ "study": 0, "focus": 0, "resilience": 0 }');
let grades = JSON.parse(localStorage.getItem('grades') || '[]');
let sessionData = JSON.parse(localStorage.getItem('sessionData') || '[]');

// Initialize
window.onload = () => {
    try {
        createFlames();
        loadProfile();
        updateStreaks();
        updateRank();
        updateDataSummary();
        console.log('StudyPulse loaded successfully!');
    } catch (e) {
        console.error('Error loading:', e);
    }
};

// Create Flames
function createFlames() {
    const flamesContainer = document.getElementById('flames');
    if (!flamesContainer) {
        console.error('Flames container not found');
        return;
    }
    for (let i = 0; i < 30; i++) {
        const flame = document.createElement('div');
        flame.className = 'flame';
        flame.style.left = Math.random() * 100 + '%';
        flame.style.animationDelay = Math.random() * 6 + 's';
        flamesContainer.appendChild(flame);
    }
}

// Page Navigation
function showPage(pageId) {
    console.log('Navigating to:', pageId);
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    setTimeout(() => {
        const page = document.getElementById(pageId);
        if (page) {
            page.classList.add('active');
        } else {
            console.error('Page not found:', pageId);
        }
    }, 100);
}

// Auto-Save
let saveTimeout;
function autoSave() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        const data = {
            mood: document.getElementById('mood').value,
            reason: document.getElementById('mood-reason').value,
            time: document.getElementById('time').value,
            goal: document.getElementById('goal').value
        };
        localStorage.setItem('autoSave', JSON.stringify(data));
    }, 500);
}

// ... (rest of script.js remains the same)

// Updated Generate Plan with New Moods, Big Subjects, and Motivating Phrases
function generatePlan() {
    console.log('Generating plan...');
    const mood = document.getElementById('mood').value;
    const time = parseInt(document.getElementById('time').value);
    const reason = document.getElementById('mood-reason').value;
    const goal = document.getElementById('goal').value;
    if (!mood || !time) {
        alert('Please select mood and time!');
        return;
    }
    const sessions = Math.max(1, Math.floor(time / 30));
    
    // Big subjects check (case-insensitive)
    const bigSubjects = ['maths', 'math', 'physics', 'electronics', 'mechanics'];
    const isBigSubject = bigSubjects.some(sub => goal.toLowerCase().includes(sub));
    let extraSuggestion = '';
    if (isBigSubject) {
        extraSuggestion = ' Since this is a challenging subject, aim for 1-2 extra review sessions this week!';
    }
    
    // Mood-based insights with new options
    const insights = {
        'Happy': 'Ride that energy—dive into fun challenges!',
        'Tired': 'Take it easy; focus on light reviews.',
        'Stressed': 'Breathe and break it down step by step.',
        'Excited': 'Channel that buzz into productive flow!',
        'Focused': 'Perfect mindset—lock in and crush it.',
        'Anxious': 'Ground yourself; start small and build confidence.',
        'Relaxed': 'Enjoy the calm; use it for steady progress.'
    };
    
    // Add motivating phrase
    const motivatingPhrase = getMotivatingPhrase(mood, isBigSubject);
    
    document.getElementById('ai-insight').innerHTML = `<i class="fas fa-lightbulb"></i> ${insights[mood]} Plan: ${sessions} sessions.${extraSuggestion} ${motivatingPhrase}`;
    localStorage.setItem('plan', JSON.stringify({ mood, time, sessions, reason, goal }));
    updateMoodColor();
    sessionData.push({ mood, time, reason, goal, date: new Date() });
    localStorage.setItem('sessionData', JSON.stringify(sessionData));
    updateDataSummary();
}

// Updated Mood Color Update with New Moods
function updateMoodColor() {
    const mood = document.getElementById('mood').value;
    const colors = { 
        'Happy': '#00d4aa', 
        'Tired': '#ffd700', 
        'Stressed': '#ff7f50', 
        'Excited': '#ff6b35',  // Fiery for excitement
        'Focused': '#2d1b69',  // Deep for concentration
        'Anxious': '#ff4757',  // Alert red
        'Relaxed': '#4ecdc4'   // Calm blue
    };
    document.documentElement.style.setProperty('--accent', colors[mood] || '#ffd700');
}

// New Helper: Get Motivating Phrase
function getMotivatingPhrase(mood, isBigSubject) {
    const phrases = {
        'Happy': ['You\'ve got this spark—let it ignite your success!', 'Smile through the challenges; greatness awaits!'],
        'Tired': ['Rest fuels progress—small steps lead to big wins!', 'Even tired heroes conquer mountains.'],
        'Stressed': ['Pressure polishes diamonds—emerge stronger!', 'Breathe, believe, achieve.'],
        'Excited': ['Fuel that fire—turn excitement into excellence!', 'Your energy is unstoppable!'],
        'Focused': ['Laser-sharp focus = unstoppable results!', 'Precision pays off—stay locked in.'],
        'Anxious': ['Anxiety is temporary; your potential is forever!', 'Face it head-on; you\'re braver than you know.'],
        'Relaxed': ['Calm minds create miracles—enjoy the journey!', 'Relaxation breeds innovation.']
    };
    let selectedPhrases = phrases[mood] || ['Keep pushing—you\'re capable of amazing things!'];
    if (isBigSubject) {
        selectedPhrases.push('Big subjects build big brains—embrace the grind!');
    }
    return selectedPhrases[Math.floor(Math.random() * selectedPhrases.length)];
}

// ... (rest of script.js remains the same)

// Mood Color Update
function updateMoodColor() {
    const mood = document.getElementById('mood').value;
    const colors = { 'Happy': '#00d4aa', 'Tired': '#ffd700', 'Stressed': '#ff7f50' };
    document.documentElement.style.setProperty('--accent', colors[mood] || '#ffd700');
}

// Timer Functions
function startTimer() {
    console.log('Starting timer...');
    if (isPaused) {
        isPaused = false;
        document.getElementById('pause-timer').style.display = 'inline';
        document.getElementById('start-timer').style.display = 'none';
        timerInterval = setInterval(updateTimer, 1000);
        return;
    }
    const plan = JSON.parse(localStorage.getItem('plan') || '{}');
    if (!plan.mood) {
        alert('Generate a plan first!');
        return;
    }
    document.getElementById('session-mood').textContent = plan.mood;
    document.getElementById('session-time').textContent = plan.time;
    document.getElementById('session-goal').textContent = plan.goal || 'None set';
    document.getElementById('pomodoro-plan').innerHTML = `<i class="fas fa-list"></i> ${plan.sessions} sessions.`;
    timeLeft = 1500;
    timerInterval = setInterval(updateTimer, 1000);
    document.getElementById('pause-timer').style.display = 'inline';
    document.getElementById('start-timer').style.display = 'none';
}

function pauseTimer() {
    console.log('Pausing timer...');
    isPaused = true;
    clearInterval(timerInterval);
    document.getElementById('pause-timer').style.display = 'none';
    document.getElementById('start-timer').style.display = 'inline';
}

function updateTimer() {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    document.getElementById('timer').textContent = `${min}:${sec < 10 ? '0' : ''}${sec}`;
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        playSound();
        document.getElementById('reflection').style.display = 'block';
        if (motivationMode) alert('Great session! You\'re building unstoppable habits.');
    }
    timeLeft--;
}

// Placeholder Sound
function playSound() {
    console.log('Chime sound played!');
}

// Save Reflection
function saveReflection() {
    console.log('Saving reflection...');
    const focus = parseInt(document.getElementById('focus').value);
    const difficulty = parseInt(document.getElementById('difficulty').value);
    if (isNaN(focus) || isNaN(difficulty)) {
        alert('Please set focus and difficulty levels!');
        return;
    }
    streaks.study += 1;
    if (focus >= 4) streaks.focus += 1;
    if (difficulty >= 4) streaks.resilience += 1;
    localStorage.setItem('streaks', JSON.stringify(streaks));
    updateStreaks();
    updateRank();
    // Confetti
    for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.animation = 'fall 2s ease-in forwards';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 2000);
    }
    showPage('dashboard');
}

// Update Streaks
function updateStreaks() {
    document.getElementById('streak').textContent = streaks.study;
    document.getElementById('study-streak').textContent = `${streaks.study} days`;
    document.getElementById('focus-streak').textContent = `${streaks.focus} sessions`;
    document.getElementById('resilience-streak').textContent = `${streaks.resilience} tough days`;
}

// Update Rank
function updateRank() {
    const total = streaks.study + streaks.focus + streaks.resilience;
    let rank = 'Beginner';
    let progress = 0;
    if (total >= 50) { rank = 'Elite Learner'; progress = 100; }
    else if (total >= 30) { rank = 'Disciplined'; progress = 75; }
    else if (total >= 15) { rank = 'Consistent'; progress = 50; }
    else if (total >= 5) { rank = 'Focused'; progress = 25; }
    document.getElementById('rank').textContent = rank;
    document.getElementById('rank-bar').value = progress;
    document.getElementById('rank-tip').textContent = progress < 100 ? 'Keep going!' : 'You\'re elite!';
}

// Grades
function addGrade(subject) {
    console.log('Adding grade for:', subject);
    const gradeInput = document.getElementById(`${subject}-grade`);
    const grade = parseFloat(gradeInput.value);
    if (isNaN(grade) || grade < 0 || grade > 100) {
        alert('Please enter a valid grade (0-100)!');
        return;
    }   
    grades.push({ subject, grade, date: new Date() });
    localStorage.setItem('grades', JSON.stringify(grades));
    updateDataSummary();
    gradeInput.value = '';
}