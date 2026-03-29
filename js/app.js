import { state, getPlayerLevelInfo, fetchLeaderboard, syncPlayerProgress } from './data.js';

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type, duration, vol=0.1) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const sounds = {
  click: () => playTone(600, 'sine', 0.1, 0.05),
  correct: () => {
    playTone(600, 'sine', 0.1, 0.1);
    setTimeout(() => playTone(800, 'sine', 0.15, 0.1), 100);
  },
  error: () => playTone(300, 'sawtooth', 0.2, 0.1),
  tada: () => {
    playTone(400, 'sine', 0.1, 0.1);
    setTimeout(() => playTone(500, 'sine', 0.1, 0.1), 100);
    setTimeout(() => playTone(600, 'sine', 0.4, 0.1), 200);
  }
};

class SproutApp {
  constructor() {
    this.mainView = document.getElementById('main-view');
    this.xpCount = document.getElementById('xp-count');
    this.streakCount = document.getElementById('streak-count');
    this.navItems = document.querySelectorAll('.nav-item');
    this.themeToggle = document.getElementById('theme-toggle');
    
    this.currentLessonState = { interactPassed: false, photoUploaded: false };
    
    this.init();
  }

  init() {
    this.updateHeaderStats();
    this.renderDashboard();
    this.setupNavigation();
    
    this.themeToggle.addEventListener('click', () => {
      sounds.click();
      document.body.classList.toggle('dark-mode');
      this.themeToggle.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    });

    // Initial background sync
    syncPlayerProgress().catch(console.error);
  }

  updateHeaderStats() {
    this.xpCount.textContent = state.player.xp;
    this.streakCount.textContent = state.player.streakDays;
    this.checkBadges();
  }
  
  checkBadges() {
    const b = state.player.badges;
    if (state.player.impact.photosUploaded >= 1 && !b.includes("Shutterbug")) {
      b.push("Shutterbug");
      sounds.tada();
    }
  }

  setupNavigation() {
    this.navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        sounds.click();
        this.navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        const target = item.dataset.target;
        if (target === 'dashboard') this.renderDashboard();
        else if (target === 'leaderboard') this.renderLeaderboard();
        else if (target === 'profile') this.renderProfile();
      });
    });
  }

  getTreeAsciiArt(progress) {
    if (progress === 0) return "🌱<br><span style='font-size: 0.5em'>A tiny seed</span>";
    if (progress < 40) return "🌿<br><span style='font-size: 0.5em'>A young sprout</span>";
    if (progress < 80) return "🌳<br><span style='font-size: 0.5em'>A strong sapling</span>";
    return "🌳🌺🦅<br><span style='font-size: 0.5em'>A thriving ecosystem</span>";
  }

  renderDashboard() {
    document.querySelector('.bottom-nav').style.display = 'flex';
    
    const pInfo = getPlayerLevelInfo(state.player.xp);
    const progressPercent = (state.player.xp / pInfo.nextLevelXp) * 100;
    
    let totalProgress = 0;
    state.units.forEach(u => totalProgress += u.progress);
    const avgProgress = totalProgress / state.units.length;

    let html = `
      <div class="card profile-card animate-slide-up" style="animation-delay: 0.1s">
        <div class="level-info">
          <h2>Hello, ${state.player.name.split(' ')[0]}!</h2>
          <span class="badge level-badge">Level ${pInfo.level}: ${pInfo.title}</span>
        </div>
        <p class="xp-sub">
          ${pInfo.nextLevelXp - state.player.xp} XP to ${getPlayerLevelInfo(pInfo.nextLevelXp).title}
        </p>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
        </div>
      </div>

      <div class="card tree-card animate-slide-up" style="animation-delay: 0.15s; text-align: center;">
        <h3 style="color: var(--color-primary-dark); margin-bottom: 0.5rem; text-transform: uppercase; font-size: 0.8rem; letter-spacing: 1px;">World Tree Progress</h3>
        <div class="tree-visual" style="font-size: 4rem; margin: 1rem 0; line-height: 1.2;">
           ${this.getTreeAsciiArt(avgProgress)}
        </div>
      </div>
      
      <div class="impact-grid animate-slide-up" style="animation-delay: 0.2s">
        <div class="impact-stat"><span class="val">${state.player.impact.co2Saved}kg</span><span class="lbl">CO₂ Saved</span></div>
        <div class="impact-stat"><span class="val">${state.player.impact.waterSaved}L</span><span class="lbl">Water Saved</span></div>
        <div class="impact-stat"><span class="val">${state.player.impact.actionsCompleted}</span><span class="lbl">Actions Done</span></div>
        <div class="impact-stat"><span class="val">${state.player.impact.photosUploaded}</span><span class="lbl">Photos</span></div>
      </div>

      ${state.locationChallenge && state.locationChallenge.active ? `
        <div class="card daily-challenge-card location-card animate-slide-up" style="animation-delay: 0.25s">
          <div class="daily-title"><span>📍</span> LOCATION UNLOCKED</div>
          <div class="daily-content">${state.locationChallenge.description}</div>
          <button class="btn btn-primary" onclick="window.app.completeLocationChallenge()">
            Claim Base (+${state.locationChallenge.xpReward} XP)
          </button>
        </div>
      ` : ''}

      ${this.renderDailyChallengeHtml()}

      <h3 class="section-title animate-slide-up" style="animation-delay: 0.35s">Your Path</h3>
      <div class="units-list animate-slide-up" style="animation-delay: 0.4s">
        ${state.units.map(unit => `
          <div class="unit-item" onclick="window.app.openUnit('${unit.id}')">
            <img src="${unit.image}" class="unit-icon-img" alt="${unit.title} icon">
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
  
  renderDailyChallengeHtml() {
    const dc = state.dailyChallenges.find(c => c.id === state.activeDailyChallengeId);
    if (!dc) return '';
    return `
      <div class="card daily-challenge-card animate-slide-up" style="animation-delay: 0.3s">
        <div class="daily-title"><span>🗓️</span> DAILY CHALLENGE</div>
        <div class="daily-content" style="${dc.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">
          ${dc.description}
        </div>
        ${!dc.completed ? `
          <button class="btn btn-primary" onclick="window.app.completeDailyChallenge('${dc.id}')">
            I Did This (+${dc.xpReward} XP)
          </button>
        ` : `
          <button class="btn" disabled style="background: var(--color-primary-light); color: white;">Completed 🎉</button>
        `}
      </div>
    `;
  }
  
  async completeDailyChallenge(id) {
    sounds.tada();
    const dc = state.dailyChallenges.find(c => c.id === id);
    if(dc) dc.completed = true;
    state.player.xp += dc.xpReward;
    state.player.impact.actionsCompleted++;
    this.updateHeaderStats();
    this.renderDashboard();
    await syncPlayerProgress();
  }
  
  async completeLocationChallenge() {
    sounds.tada();
    const lc = state.locationChallenge;
    lc.active = false;
    state.player.xp += lc.xpReward;
    state.player.impact.actionsCompleted++;
    if (!state.player.badges.includes(lc.badgeTemplate)) {
      state.player.badges.push(lc.badgeTemplate);
    }
    this.updateHeaderStats();
    this.renderDashboard();
    await syncPlayerProgress();
  }

  async renderLeaderboard() {
    // Show Loading Skeleton
    this.mainView.innerHTML = `
      <div class="card animate-slide-up">
        <h2>Global Weekly Rank</h2>
        <div style="text-align:center; padding: 2.5rem 0;">
            <div class="pulse-anim" style="font-size: 2.5rem; margin-bottom: 0.5rem;">🌍</div>
            <p style="color:var(--color-text-muted); font-weight: 600;">Connecting to Supabase...</p>
        </div>
      </div>
    `;

    // Fetch Global Ranks
    const lbData = await fetchLeaderboard();
    let listHtml = '';
    
    if (lbData && lbData.length > 0) {
      listHtml = lbData.map((p, index) => `
        <div class="lb-item ${p.id === state.player.id ? 'highlighted' : ''}">
          <span style="font-weight: ${p.id === state.player.id ? '800' : '500'};">
            ${index + 1}. ${p.name} ${p.id === state.player.id ? '(You)' : ''}
          </span>
          <span>${p.xp} XP</span>
        </div>
      `).join('');
    } else {
      // Offline/Local Fallback
      listHtml = `
          <div class="lb-item"><span>1. Sarah W.</span> <span>1200 XP</span></div>
          <div class="lb-item"><span>2. David L.</span> <span>950 XP</span></div>
          <div class="lb-item"><span>3. Maya J.</span> <span>780 XP</span></div>
          <div class="lb-item highlighted"><span>4. ${state.player.name} (You)</span> <span>${state.player.xp} XP</span></div>
          <p style="font-size: 0.8rem; text-align: center; color: var(--color-accent); margin-top: 1rem;">Placeholder Data: Connect your Supabase URL in data.js to view live players.</p>
      `;
    }

    this.mainView.innerHTML = `
      <div class="card animate-slide-up">
        <h2>Global Weekly Rank</h2>
        <div style="margin-top: 1.5rem;" class="leaderboard-list">
          ${listHtml}
        </div>
      </div>

      <div class="card animate-slide-up" style="animation-delay: 0.1s">
        <h3 style="margin-bottom: 1rem;">Expand Your Forest</h3>
        <button class="btn btn-secondary social-btn" onclick="alert('Accessing contacts interface...')"><span style="margin-right:0.5rem">📱</span> Find from Contacts</button>
        <button class="btn btn-secondary social-btn" onclick="alert('Opening Add Friend prompt...')"><span style="margin-right:0.5rem">➕</span> Add a Friend</button>
      </div>

      <div class="card animate-slide-up" style="animation-delay: 0.2s; background: linear-gradient(135deg, var(--color-primary-light), var(--color-primary-dark)); color: white;">
        <h3 style="color: white; margin-bottom: 0.5rem;">Share Your Impact</h3>
        <p style="opacity: 0.9; margin-bottom: 1rem; font-size: 0.95rem; font-weight: 500;">Inspire others and multiply your impact globally.</p>
        <div class="social-share-grid">
          <button class="share-icon-btn instagram" onclick="alert('Opening Instagram story editor with your custom tree...')">📸 Insta</button>
          <button class="share-icon-btn linkedin" onclick="alert('Drafting LinkedIn post highlighting your SDG achievements...')">💼 LinkedIn</button>
          <button class="share-icon-btn twitter" onclick="alert('Composing Tweet with #SproutEco...')">🐦 Twitter</button>
        </div>
      </div>
    `;
  }

  renderProfile() {
    const pInfo = getPlayerLevelInfo(state.player.xp);
    const badgesHtml = state.player.badges.map(b => `<span class="stat-badge" style="margin-right:0.5rem; margin-bottom:0.5rem; border:2px solid var(--color-accent); color: var(--color-text-main);">🎖️ ${b}</span>`).join('');
    
    this.mainView.innerHTML = `
      <div class="card animate-slide-up">
        <h2 style="font-size: 2rem;">${state.player.name}</h2>
        <p style="color: var(--color-primary); font-weight: bold; margin-bottom: 1.5rem;">Level ${pInfo.level} ${pInfo.title}</p>
        <p style="font-size: 0.75rem; color: var(--color-text-muted); margin-top: -1rem; margin-bottom: 1rem; word-break: break-all;">ID: ${state.player.id}</p>
        
        <div class="impact-grid" style="margin-bottom: 2rem;">
          <div class="impact-stat"><span class="val">${state.player.impact.co2Saved}kg</span><span class="lbl">CO₂</span></div>
          <div class="impact-stat"><span class="val">${state.player.impact.waterSaved}L</span><span class="lbl">Water</span></div>
        </div>

        <h3>Your Badges</h3>
        <div style="display: flex; flex-wrap: wrap; margin-top: 1rem;">
          ${badgesHtml}
        </div>
      </div>
    `;
  }

  openUnit(unitId) {
    sounds.click();
    const unit = state.units.find(u => u.id === unitId);
    if (!unit) return;
    
    document.querySelector('.bottom-nav').style.display = 'none';
    
    let lessonToShow = unit.lessons.find(l => l.status === 'available');
    if (!lessonToShow) lessonToShow = unit.lessons[unit.lessons.length - 1];
    
    if (lessonToShow) {
      this.currentLessonState = { interactPassed: false, photoUploaded: false };
      this.currentUnit = unit;
      this.currentLesson = lessonToShow;
      this.renderLesson();
    } else {
       alert("More content coming soon for this unit!");
       this.exitLesson();
    }
  }

  renderLesson() {
    const unit = this.currentUnit;
    const lesson = this.currentLesson;
    
    this.mainView.innerHTML = `
      <div class="topbar-lesson" style="background-color: ${unit.color};">
        <div style="display:flex; align-items:center; gap: 1rem;">
           <img src="${unit.image}" style="width: 70px; height: 70px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.15);">
           <div>
             <h2 style="font-size: 1rem; opacity: 0.9; color: white;">${unit.title} • Lesson</h2>
             <h1 style="font-size: 1.5rem; color: white;">${lesson.title}</h1>
           </div>
        </div>
      </div>
      
      <div class="lesson-content animate-slide-up">
        
        <!-- 1. Learn -->
        <div class="card lesson-section">
          <h3 class="section-badge">1. Learn</h3>
          <ul style="margin: 1rem 0; padding-left: 1.5rem; line-height: 1.6; font-size: 1.1rem;">
            ${lesson.learn.map(fact => `<li>${fact}</li>`).join('')}
          </ul>
          <p style="font-size: 0.8rem; color: var(--color-text-muted); font-style: italic;">${lesson.citation}</p>
        </div>

        <!-- 2. Interact -->
        <div class="card lesson-section" style="border-left: 4px solid var(--color-primary);">
          <h3 class="section-badge" style="background: var(--color-primary); color: white;">2. Apply Knowledge</h3>
          <p style="margin: 1rem 0; font-weight: 600; font-size: 1.1rem; line-height: 1.4;">${lesson.interact.question}</p>
          <div class="options-grid">
            ${lesson.interact.options.map((opt, idx) => `
              <button class="btn quiz-btn" id="qbtn-${idx}" onclick="window.app.checkAnswer(this, ${idx}, ${lesson.interact.correct})">${opt}</button>
            `).join('')}
          </div>
        </div>

        <!-- 3. Mini Action -->
        <div class="card lesson-section action-section">
          <h3 class="section-badge action-badge">3. Mini Action (Optional)</h3>
          <p style="margin: 1rem 0; font-weight: 500;">${lesson.action.text}</p>
          
          <div id="photo-upload-area" style="border: 2px dashed var(--color-text-muted); padding: 1rem; border-radius: 12px; text-align: center; cursor: pointer; transition: 0.3s;" onclick="window.app.simulatePhotoUpload()">
             <span style="font-size: 2rem;">📸</span>
             <p style="margin-top: 0.5rem; font-weight: bold; color: var(--color-text-main);">Tap to upload photo (+20 XP)</p>
          </div>
        </div>

        <button id="finish-btn" class="btn btn-primary" style="margin-top: 1rem; opacity: 0.5; pointer-events: none;" onclick="window.app.completeLesson()">Finish Lesson</button>
        <button class="btn" style="background: transparent; color: var(--color-text-muted); margin-top: 1rem;" onclick="window.app.exitLesson()">❌ Exit</button>
      </div>
    `;
  }

  checkAnswer(btn, selectedIdx, correctIdx) {
    const allBtns = this.mainView.querySelectorAll('.quiz-btn');
    
    if (this.currentLessonState.interactPassed) return;
    
    allBtns.forEach(b => b.disabled = true);

    if (selectedIdx === correctIdx) {
      sounds.correct();
      btn.style.backgroundColor = 'var(--color-primary-light)';
      btn.style.borderColor = 'var(--color-primary)';
      btn.style.color = '#fff';
      if (!btn.innerHTML.includes('✅')) btn.innerHTML += ' ✅';
      
      this.currentLessonState.interactPassed = true;
      const fbtn = document.getElementById('finish-btn');
      fbtn.style.opacity = '1';
      fbtn.style.pointerEvents = 'auto';
      fbtn.classList.add('pulse-anim');
    } else {
      sounds.error();
      btn.style.backgroundColor = '#FEE2E2';
      btn.style.borderColor = '#EF4444';
      btn.style.color = '#991B1B';
      if (!btn.innerHTML.includes('❌')) btn.innerHTML += ' ❌';
      
      setTimeout(() => {
        allBtns.forEach(b => b.disabled = false);
        btn.style.backgroundColor = 'var(--color-surface)';
        btn.style.borderColor = document.body.classList.contains('dark-mode') ? '#334155' : '#e2e8f0';
        btn.style.color = 'var(--color-text-main)';
        btn.innerHTML = btn.innerHTML.replace(' ❌', '');
      }, 1500);
    }
  }

  simulatePhotoUpload() {
    if (this.currentLessonState.photoUploaded) return;
    sounds.click();
    
    const area = document.getElementById('photo-upload-area');
    area.innerHTML = `
      <div style="font-size: 2rem;" class="animate-slide-up">✅</div>
      <p style="margin-top: 0.5rem; font-weight: bold; color: var(--color-primary);">Photo verified (+20 XP)</p>
    `;
    area.style.borderColor = 'var(--color-primary)';
    area.style.backgroundColor = 'var(--color-primary-light)';
    
    this.currentLessonState.photoUploaded = true;
    sounds.tada();
  }

  async completeLesson() {
    sounds.tada();
    let earnedXp = 30; 
    
    if (this.currentLessonState.photoUploaded) {
      earnedXp += this.currentLesson.action.xpReward;
      state.player.impact.photosUploaded++;
    }
    
    state.player.impact.actionsCompleted++;
    state.player.xp += earnedXp;
    
    if (this.currentUnit.id === 'sdg-13') state.player.impact.co2Saved += 2.5;
    if (this.currentUnit.id === 'sdg-6') state.player.impact.waterSaved += 15;
    
    this.currentLesson.status = 'completed';
    this.currentUnit.progress = Math.min(100, this.currentUnit.progress + 20);
    
    this.updateHeaderStats();
    
    alert(`Lesson Complete! You earned ${earnedXp} XP 🌿`);
    await syncPlayerProgress();
    this.exitLesson();
  }

  exitLesson() {
    sounds.click();
    document.querySelector('.bottom-nav').style.display = 'flex';
    this.renderDashboard();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new SproutApp();
});
