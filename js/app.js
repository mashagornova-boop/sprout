import { state } from './data.js';

class SproutApp {
  constructor() {
    this.mainView = document.getElementById('main-view');
    this.xpCount = document.getElementById('xp-count');
    this.streakCount = document.getElementById('streak-count');
    this.navItems = document.querySelectorAll('.nav-item');
    
    this.init();
  }

  init() {
    this.updateHeaderStats();
    this.renderDashboard();
    this.setupNavigation();
  }

  updateHeaderStats() {
    this.xpCount.textContent = state.player.xp;
    this.streakCount.textContent = state.player.streakDays;
  }

  setupNavigation() {
    this.navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        // Update active class
        this.navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        // Handle routing
        const target = item.dataset.target;
        if (target === 'dashboard') this.renderDashboard();
        else if (target === 'leaderboard') this.renderLeaderboard();
        else if (target === 'profile') this.renderProfile();
      });
    });
  }

  renderDashboard() {
    const progressPercent = (state.player.xp / state.player.xpForNextLevel) * 100;
    
    let html = `
      <div class="card profile-card animate-slide-up" style="animation-delay: 0.1s">
        <div class="level-info">
          <h2>Hello, ${state.player.name.split(' ')[0]}!</h2>
          <span class="badge" style="background: rgba(255,255,255,0.2); padding: 0.25rem 0.5rem; border-radius: 8px;">Level ${state.player.level}</span>
        </div>
        <p style="margin-bottom: 1rem; opacity: 0.9; font-size: 0.875rem;">
          You need ${state.player.xpForNextLevel - state.player.xp} more XP to reach Level ${state.player.level + 1}.
        </p>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
        </div>
      </div>

      <div class="card daily-challenge-card animate-slide-up" style="animation-delay: 0.2s">
        <div class="daily-title">
          <span>⚡</span> DAILY CHALLENGE
        </div>
        <div class="daily-content">
          ${state.dailyChallenge.description}
        </div>
        <button class="btn btn-primary" onclick="alert('Challenge accepted! +${state.dailyChallenge.xpReward} XP')">
          Complete Challenge (+${state.dailyChallenge.xpReward} XP)
        </button>
      </div>

      <h3 class="section-title animate-slide-up" style="animation-delay: 0.3s">Your Path</h3>
      <div class="units-list animate-slide-up" style="animation-delay: 0.4s">
        ${state.units.map(unit => `
          <div class="unit-item" onclick="window.app.openUnit('${unit.id}')">
            <div class="unit-icon" style="background-color: ${unit.color}">
              ${unit.icon}
            </div>
            <div class="unit-details">
              <div class="unit-title">${unit.title}</div>
              <div class="unit-progress">${unit.progress}% Complete • ${unit.totalLessons} Lessons</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    this.mainView.innerHTML = html;
  }

  renderLeaderboard() {
    this.mainView.innerHTML = `
      <div class="card animate-slide-up">
        <h2>Global Leaderboard</h2>
        <p style="margin-top: 1rem; font-size: 1.125rem;">You are currently Rank <strong>#${state.player.rank}</strong>.</p>
        
        <div style="margin-top: 2rem;">
          <div style="display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #E2E8F0;">
            <span>1. Sarah W.</span> <span>1200 XP</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #E2E8F0;">
            <span>2. David L.</span> <span>950 XP</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 1rem; border-bottom: 1px solid #E2E8F0;">
            <span>3. Maya J.</span> <span>780 XP</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 1rem; background: #E0F2FE; font-weight: bold; border-radius: 8px;">
            <span>4. Alex Green (You)</span> <span>${state.player.xp} XP</span>
          </div>
        </div>
      </div>
    `;
  }

  renderProfile() {
    const badgesHtml = state.player.badges.map(b => `<span class="stat-badge" style="margin-right: 0.5rem; margin-bottom: 0.5rem; background: #FEF3C7; border-color: #FCD34D;">🎖️ ${b}</span>`).join('');
    this.mainView.innerHTML = `
      <div class="card animate-slide-up">
        <h2 style="font-size: 2rem;">${state.player.name}</h2>
        <p style="color: var(--color-primary); font-weight: bold; margin-bottom: 1.5rem;">Level ${state.player.level} Explorer</p>
        
        <h3>Your Badges</h3>
        <div style="display: flex; flex-wrap: wrap; margin-top: 1rem;">
          ${badgesHtml}
        </div>
      </div>
    `;
  }

  openUnit(unitId) {
    const unit = state.units.find(u => u.id === unitId);
    if (!unit) return;
    
    // Hide bottom nav in lesson mode
    document.querySelector('.bottom-nav').style.display = 'none';
    
    // If progress is less than 100, show lesson (if any), else show quiz
    if (unit.progress < 100 && unit.lessons && unit.lessons.length > 0) {
      this.renderLesson(unit, unit.lessons[0]);
    } else {
      this.renderQuiz(unit);
    }
  }

  renderLesson(unit, lesson) {
    this.mainView.innerHTML = `
      <div class="card animate-slide-up" style="background-color: ${unit.color}; color: white; margin-bottom: 0; border-radius: 0 0 24px 24px; padding-top: 3rem;">
        <h2 style="color: white; font-size: 1rem; margin-bottom: 0.5rem; opacity: 0.9;">${unit.title} • Lesson</h2>
        <h1 style="color: white; font-size: 1.5rem;">${lesson.title}</h1>
      </div>
      
      <div style="padding: 1.5rem;" class="animate-slide-up">
        <div class="card" style="margin-bottom: 1rem;">
          <h3 style="color: var(--color-primary-dark); font-size: 0.875rem; text-transform: uppercase;">1. Learn</h3>
          <p style="margin-top: 0.5rem; font-size: 1.125rem; line-height: 1.5;">${lesson.learn}</p>
        </div>

        <div class="card" style="margin-bottom: 1rem;">
          <h3 style="color: var(--color-secondary); font-size: 0.875rem; text-transform: uppercase;">2. Interact</h3>
          <p style="margin-top: 0.5rem; margin-bottom: 1rem; font-weight: 600;">${lesson.interact.question}</p>
          <div style="display: flex; flex-direction: column; gap: 0.5rem;">
            ${lesson.interact.options.map((opt, idx) => `
              <button class="btn" style="background: var(--color-background); border: 2px solid #E2E8F0; color: var(--color-text-main); text-align: left;" onclick="window.app.checkAnswer(this, ${idx}, ${lesson.interact.correct}, ${lesson.xp})">${opt}</button>
            `).join('')}
          </div>
        </div>

        <div class="card" style="background: linear-gradient(135deg, #FFFBEB, #FEF3C7); border: 2px solid #FCD34D;">
          <h3 style="color: #D97706; font-size: 0.875rem; text-transform: uppercase;">3. Mini Action</h3>
          <p style="margin-top: 0.5rem; font-weight: 600;">${lesson.action}</p>
          <button class="btn btn-primary" style="margin-top: 1rem; background: #D97706;" onclick="window.app.completeLesson()">Mark Complete</button>
        </div>

        <button class="btn" style="background: transparent; color: var(--color-text-muted); margin-top: 1rem;" onclick="window.app.exitLesson()">❌ Exit Lesson</button>
      </div>
    `;
  }

  checkAnswer(btn, selectedIdx, correctIdx, xp) {
    if (selectedIdx === correctIdx) {
      btn.style.backgroundColor = '#D1FAE5';
      btn.style.borderColor = '#10B981';
      btn.style.color = '#065F46';
      if (!btn.innerHTML.includes('✅')) btn.innerHTML += ' ✅ Correct!';
    } else {
      btn.style.backgroundColor = '#FEE2E2';
      btn.style.borderColor = '#EF4444';
      btn.style.color = '#991B1B';
      if (!btn.innerHTML.includes('❌')) btn.innerHTML += ' ❌ Try again.';
    }
  }

  completeLesson() {
    state.player.xp += 10;
    this.updateHeaderStats();
    alert('Lesson complete! You gained 10 XP. Uploading a photo could grant a badge!');
    this.exitLesson();
  }

  exitLesson() {
    document.querySelector('.bottom-nav').style.display = 'flex';
    this.renderDashboard();
  }

  renderQuiz(unit) {
    if (!unit.quiz || !unit.quiz.questions || unit.quiz.questions.length === 0) {
      alert("No quiz available for this unit yet! Keep exploring.");
      this.exitLesson();
      return;
    }
    
    this.currentQuiz = {
      unit: unit,
      questions: unit.quiz.questions,
      currentIndex: 0,
      score: 0
    };
    
    this.showNextQuizQuestion();
  }

  showNextQuizQuestion() {
    const q = this.currentQuiz.questions[this.currentQuiz.currentIndex];
    
    if (!q) {
      const totalXp = this.currentQuiz.score * 10;
      state.player.xp += totalXp;
      this.updateHeaderStats();
      this.mainView.innerHTML = `
        <div style="padding: 2rem; text-align: center; margin-top: 2rem;" class="animate-slide-up">
          <div style="font-size: 4rem; margin-bottom: 1rem;">🎉</div>
          <h1 style="color: var(--color-primary-dark);">Quiz Complete!</h1>
          <p style="font-size: 1.25rem; margin-top: 1rem;">You scored ${this.currentQuiz.score} / ${this.currentQuiz.questions.length}</p>
          <p style="color: var(--color-primary); font-weight: bold; margin-bottom: 2rem; font-size: 1.5rem;">+${totalXp} XP</p>
          <button class="btn btn-primary" onclick="window.app.exitLesson()">Back to Dashboard</button>
        </div>
      `;
      return;
    }

    this.mainView.innerHTML = `
      <div class="card animate-slide-up" style="background-color: ${this.currentQuiz.unit.color}; color: white; margin-bottom: 1rem; border-radius: 0 0 24px 24px; padding-top: 3rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h2 style="color: white; font-size: 1rem; opacity: 0.9;">Quiz • Q${this.currentQuiz.currentIndex + 1}/${this.currentQuiz.questions.length}</h2>
          <button class="btn" style="padding: 0.25rem 0.75rem; width: auto; background: rgba(0,0,0,0.2); color: white;" onclick="window.app.exitLesson()">Exit</button>
        </div>
        <p style="font-size: 1.25rem; font-weight: 600; line-height: 1.4;">${q.q}</p>
      </div>
      
      <div style="padding: 0 1.5rem;" class="animate-slide-up">
        <div style="display: flex; flex-direction: column; gap: 0.75rem;">
          ${q.options.map((opt, idx) => `
            <button class="btn quiz-option" style="background: white; border: 2px solid #E2E8F0; color: var(--color-text-main); text-align: left; padding: 1.25rem; font-size: 1.125rem;" onclick="window.app.answerQuiz(this, ${idx}, ${q.correct})">${opt}</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  answerQuiz(btn, selectedIdx, correctIdx) {
    const allBtns = this.mainView.querySelectorAll('.quiz-option');
    allBtns.forEach(b => b.disabled = true);

    if (selectedIdx === correctIdx) {
      btn.style.backgroundColor = '#D1FAE5';
      btn.style.borderColor = '#10B981';
      btn.style.color = '#065F46';
      this.currentQuiz.score++;
    } else {
      btn.style.backgroundColor = '#FEE2E2';
      btn.style.borderColor = '#EF4444';
      btn.style.color = '#991B1B';
    }

    setTimeout(() => {
      this.currentQuiz.currentIndex++;
      this.showNextQuizQuestion();
    }, 1500);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new SproutApp();
});
