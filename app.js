let state = {
    score: 0,
    current: 0,
    timer: 15,
    questions: [],
    interval: null
};

// --- THEME ENGINE ---
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    localStorage.setItem('trivia-theme', isLight ? 'light' : 'dark');
}

// Load saved theme
if (localStorage.getItem('trivia-theme') === 'light') {
    document.body.classList.add('light-mode');
}

// --- CORE GAME LOGIC ---
function startQuiz() {
    const topic = document.getElementById('topic-input').value || "General Knowledge";
    
    // Placeholder AI Questions (Easily swappable for Fetch API)
    state.questions = [
        { q: `What is the most iconic part of ${topic}?`, options: ["The History", "The Culture", "The Innovation", "The Mystery"], correct: 2 },
        { q: `How has ${topic} changed the world?`, options: ["Socially", "Technologically", "Spiritually", "It hasn't"], correct: 1 },
        { q: `Which term best describes ${topic}?`, options: ["Complex", "Elegant", "Evolutionary", "Essential"], correct: 0 }
    ];

    document.getElementById('setup-view').classList.add('hidden');
    document.getElementById('quiz-view').classList.remove('hidden');
    renderQuestion();
}

function renderQuestion() {
    if (state.current >= state.questions.length) return endQuiz();

    clearInterval(state.interval);
    state.timer = 15;
    updateTimerDisplay();
    
    state.interval = setInterval(() => {
        state.timer--;
        updateTimerDisplay();
        if (state.timer <= 0) nextQuestion();
    }, 1000);

    const q = state.questions[state.current];
    document.getElementById('question-text').innerText = q.q;
    const grid = document.getElementById('options-grid');
    grid.innerHTML = '';

    q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = "w-full text-left p-4 rounded-xl border border-slate-700 bg-slate-700/50 hover:bg-cyan-500/10 hover:border-cyan-500 transition-all duration-200";
        btn.innerText = opt;
        btn.onclick = () => {
            if(i === q.correct) state.score += 100;
            document.getElementById('score-display').innerText = `Score: ${state.score}`;
            nextQuestion();
        };
        grid.appendChild(btn);
    });
}

function updateTimerDisplay() {
    const el = document.getElementById('timer');
    el.innerText = state.timer + 's';
    el.style.color = state.timer < 5 ? '#ef4444' : '#facc15';
}

function nextQuestion() {
    state.current++;
    renderQuestion();
}

function endQuiz() {
    clearInterval(state.interval);
    document.getElementById('quiz-view').classList.add('hidden');
    document.getElementById('result-view').classList.remove('hidden');
    document.getElementById('final-score').innerText = state.score;
    
    saveScore(state.score);
    displayLeaderboard();
}

function saveScore(newScore) {
    let scores = JSON.parse(localStorage.getItem('highscores') || "[]");
    scores.push({ score: newScore, date: new Date().toLocaleDateString() });
    scores.sort((a, b) => b.score - a.score);
    localStorage.setItem('highscores', JSON.stringify(scores.slice(0, 3)));
}

function displayLeaderboard() {
    const scores = JSON.parse(localStorage.getItem('highscores') || "[]");
    const container = document.getElementById('leaderboard');
    container.innerHTML = scores.map(s => `
        <div class="flex justify-between border-b border-slate-800 pb-1">
            <span>${s.date}</span>
            <span class="font-bold text-cyan-400">${s.score} pts</span>
        </div>
    `).join('') || "No scores yet!";
}