// ==========================
// SOUND EFFECT (Web Audio API)
// ==========================

let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playTone(freq, duration, type = 'sine', volume = 0.15) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

// ===== SFX =====
function sfxHover() {
    initAudio();
    playTone(800, 0.08, 'sine', 0.06);
}

function sfxClick() {
    initAudio();
    playTone(600, 0.1, 'sine', 0.1);
}

function sfxRankUp() {
    const audio = new Audio('audio/rank-up.mp3');
    audio.volume = 0.4;
    audio.play().catch(() => {
        playTone(523, 0.18, 'square', 0.10);
        setTimeout(() => playTone(659, 0.18, 'square', 0.10), 150);
        setTimeout(() => playTone(784, 0.25, 'square', 0.12), 300);
    });
}

// ==========================
// DATA KARAKTER
// ==========================
const characters = [
    {
        id: 0,
        name: 'Yukari Takeba',
        arcana: 'Lovers',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"I\'m not as strong as you think..."',
            '"I want to protect the people I care about."',
            '"Even if I\'m scared, I have to keep going."',
            '"You make me feel like I can be brave."',
        ],
        image: 'img/Yukari Takeba.jpe',
    },
    {
        id: 1,
        name: 'Junpei Iori',
        arcana: 'Magician',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"Heh, I\'m the leader now!"',
            '"I\'ve got your back, no matter what."',
            '"Sometimes you gotta act cool, even if you\'re not."',
            '"We\'re in this together, right?"',
        ],
        image: 'img/Junpei.jpe',
    },
    {
        id: 2,
        name: 'Akihiko Sanada',
        arcana: 'Emperor',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"I\'ll train until I\'m the strongest."',
            '"Don\'t let your guard down."',
            '"Strength is not just physical."',
            '"I fight to protect what matters."',
        ],
        image: 'img/sanada.jpe',
    },
    {
        id: 3,
        name: 'Mitsuru Kirijo',
        arcana: 'Empress',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"The Kirijo name carries heavy responsibility."',
            '"Leadership is about making the hard choices."',
            '"I trust you more than you know."',
            '"We\'ll face the darkness together."',
        ],
        image: 'img/Mitsuru.jpe',
    },
    {
        id: 4,
        name: 'Fuuka Yamagishi',
        arcana: 'Priestess',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"I can sense the shadows..."',
            '"I\'ll support you from the background."',
            '"Your courage inspires me."',
            '"I believe in the bonds we share."',
        ],
        image: 'img/Fuuka.jpe',
    },
    {
        id: 5,
        name: 'Shinjiro Aragaki',
        arcana: 'Hierophant',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"Don\'t get too close to me."',
            '"...Fine, I\'ll help you."',
            '"You\'re not as annoying as I thought."',
            '"I\'ll protect you, even if it costs me."',
        ],
        image: 'img/Shinjiro.jpe',
    },
    {
        id: 6,
        name: 'Aigis',
        arcana: 'Chariot',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"I am a weapon created to fight."',
            '"I want to protect you."',
            '"What does it mean to have a heart?"',
            '"I will stand by you, always."',
        ],
        image: 'img/Aigis.jpe',
    },
    {
        id: 7,
        name: 'Ken Amada',
        arcana: 'Justice',
        rank: 1,
        maxRank: 10,
        dialogue: [
            '"I\'m not a child anymore."',
            '"I have my own reasons to fight."',
            '"I want to be stronger."',
            '"Thank you for believing in me."',
        ],
        image: 'img/Ken Amada.jpe',
    }
];

// ==========================
// STATE
// ==========================
let selectedId = 0;
const rankProgress = {};
characters.forEach(c => { rankProgress[c.id] = 0; });

// ==========================
// DOM REFS
// ==========================
const grid = document.getElementById('character-grid');
const panel = document.getElementById('detail-panel');
const closeBtn = document.getElementById('close-detail');
const detailName = document.getElementById('detail-name');
const detailArcana = document.getElementById('detail-arcana');
const detailDialogue = document.getElementById('detail-dialogue');
const rankNumber = document.getElementById('rank-number');
const rankFill = document.getElementById('rank-fill');
const hangoutMsg = document.getElementById('hangout-message');
const musicBtn = document.getElementById('btn-music');
const velvetBtn = document.getElementById('btn-velvet');
const velvetOverlay = document.getElementById('velvet-overlay');
const closeVelvet = document.getElementById('close-velvet');

// ==========================
// BIND UI SFX (Hover + Click)
// ==========================
function bindUiSfx(element, handler) {
    if (!element) return;
    element.addEventListener('mouseenter', sfxHover);
    element.addEventListener('click', (event) => {
        sfxClick();
        if (handler) handler(event);
    });
}

// ==========================
// GLOBAL PROGRESS
// ==========================
function updateGlobalProgress() {
    const totalRank = characters.reduce((sum, char) => sum + char.rank, 0);
    const maxRank = characters.length * 10;
    const percent = Math.round((totalRank / maxRank) * 100);
    
    let globalEl = document.getElementById('global-progress');
    if (!globalEl) {
        globalEl = document.createElement('span');
        globalEl.id = 'global-progress';
        globalEl.style.cssText = `
            font-size: 0.75rem;
            color: #b0d4ff;
            background: rgba(255,255,255,0.06);
            padding: 4px 14px;
            border-radius: 999px;
            border: 1px solid rgba(255,255,255,0.06);
            margin-left: 12px;
        `;
        document.querySelector('header').appendChild(globalEl);
    }
    globalEl.textContent = `🌀 TOTAL ${percent}%`;
    
    checkVelvetRoomAccess();
}

// ==========================
// RENDER GRID + ANIMASI
// ==========================
function renderGrid() {
    grid.innerHTML = '';
    characters.forEach((char, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${char.image}" alt="${char.name}" />
            <div class="name">${char.name}</div>
            <div class="arcana">${char.arcana}</div>
            <div class="rank-badge">RANK ${char.rank}</div>
        `;
        
        bindUiSfx(card, () => openDetail(index));

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            card.style.transform = 
                `perspective(500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(500px) rotateX(0) rotateY(0) scale(1)';
            card.style.transition = 'transform 0.3s ease';
        });

        grid.appendChild(card);
    });

    gsap.from('.card', {
        opacity: 0,
        y: 50,
        rotationX: -10,
        duration: 0.8,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'all'
    });

    updateGlobalProgress();
}

// ==========================
// OPEN / CLOSE PANEL
// ==========================
function openDetail(index) {
    selectedId = index;
    const char = characters[index];
    detailName.textContent = char.name;
    detailArcana.textContent = `ARCANA: ${char.arcana}`;
    rankNumber.textContent = char.rank;
    const dialogIndex = Math.min(char.rank - 1, char.dialogue.length - 1);
    detailDialogue.textContent = char.dialogue[dialogIndex] || '"..."';
    hangoutMsg.classList.add('hidden');

    gsap.set(panel, { x: '100%', display: 'block' });
    gsap.to(panel, {
        x: '0%',
        duration: 0.7,
        ease: 'power3.out',
        onStart: () => panel.classList.add('open')
    });

    gsap.fromTo('#detail-bubble', 
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, delay: 0.3, ease: 'back.out(1.2)' }
    );

    updateRankBar(char);
}

function closePanel() {
    gsap.to(panel, {
        x: '100%',
        duration: 0.5,
        ease: 'power3.in',
        onComplete: () => {
            panel.classList.remove('open');
            gsap.set(panel, { display: 'none' });
        }
    });
}

// ==========================
// UPDATE RANK BAR
// ==========================
function updateRankBar(char) {
    const progress = rankProgress[char.id] || 0;
    const progressPercent = Math.min(100, progress);
    gsap.to(rankFill, {
        width: progressPercent + '%',
        duration: 0.6,
        ease: 'elastic.out(1, 0.4)',
        backgroundColor: progressPercent >= 100 ? '#7ddfb0' : '#1e90ff'
    });
}

// ==========================
// PARTIKEL RANK UP
// ==========================
function createParticles() {
    const container = document.body;
    const particleCount = 30;
    const colors = ['#4a9eff', '#6bb5ff', '#8ad4ff', '#b0d4ff', '#ffffff'];

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        const size = 6 + Math.random() * 12;
        const x = window.innerWidth / 2 + (Math.random() - 0.5) * 300;
        const y = window.innerHeight / 2 + (Math.random() - 0.5) * 200;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const duration = 0.8 + Math.random() * 1.2;
        const delay = Math.random() * 0.3;

        particle.style.cssText = `
            position: fixed;
            z-index: 9998;
            pointer-events: none;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: ${color};
            box-shadow: 0 0 ${size}px ${color};
            left: ${x}px;
            top: ${y}px;
            opacity: 1;
            transform: translate(0, 0) scale(1);
        `;

        container.appendChild(particle);

        gsap.to(particle, {
            x: (Math.random() - 0.5) * 600,
            y: (Math.random() - 0.5) * 400 - 100,
            scale: 0.2 + Math.random() * 0.6,
            opacity: 0,
            duration: duration,
            delay: delay,
            ease: 'power2.out',
            onComplete: () => {
                if (particle.parentNode) particle.remove();
            }
        });
    }
}

// ==========================
// RANK UP ANIMATION (SWIPE + PARTIKEL)
// ==========================
function showRankUpAnimation(charName, newRank) {
    createParticles();
    sfxRankUp();

    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: linear-gradient(135deg, #4a9eff, #1e5da8);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        pointer-events: none;
        opacity: 0;
        transform: translateX(-100%);
        transition: opacity 0.35s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    `;

    const title = document.createElement('h1');
    title.textContent = '🌟 RANK UP!';
    title.style.cssText = `
        font-family: 'Orbitron', sans-serif;
        font-size: 4rem;
        color: #ffffff;
        text-shadow: 0 0 40px rgba(255, 255, 255, 0.3);
        margin: 0;
        opacity: 0;
        transform: scale(0.7);
        transition: opacity 0.4s ease, transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;

    const sub = document.createElement('p');
    sub.textContent = `${charName} · Rank ${newRank}`;
    sub.style.cssText = `
        font-size: 1.8rem;
        color: #e0f0ff;
        margin-top: 12px;
        opacity: 0;
        transform: translateY(20px);
        letter-spacing: 2px;
        transition: opacity 0.4s ease, transform 0.4s ease;
    `;

    overlay.appendChild(title);
    overlay.appendChild(sub);
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        overlay.style.transform = 'translateX(0%)';
        title.style.opacity = '1';
        title.style.transform = 'scale(1)';
        sub.style.opacity = '1';
        sub.style.transform = 'translateY(0)';
    });

    setTimeout(() => {
        overlay.style.opacity = '0';
        overlay.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (overlay.parentNode) overlay.remove();
        }, 400);
    }, 1800);
}

// ==========================
// HANDLE ACTION
// ==========================
function handleAction(action) {
    const char = characters[selectedId];
    if (!char) return;

    if (char.rank >= char.maxRank) {
        hangoutMsg.textContent = '💎 This bond is already at max rank.';
        hangoutMsg.classList.remove('hidden');
        gsap.fromTo(hangoutMsg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
        return;
    }

    if (char.cooldown && char.cooldown > Date.now()) {
        hangoutMsg.textContent = '⏳ Please wait a moment...';
        hangoutMsg.classList.remove('hidden');
        gsap.fromTo(hangoutMsg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
        return;
    }

    let gain = 0;
    let message = '';

    switch (action) {
        case 'hangout':
            gain = 10 + Math.floor(Math.random() * 15);
            message = `💬 You spent time with ${char.name}. (+${gain}%)`;
            break;
        case 'gift':
            gain = 20 + Math.floor(Math.random() * 10);
            message = `🎁 You gave ${char.name} a gift! (+${gain}%)`;
            break;
        case 'chat':
            gain = 8 + Math.floor(Math.random() * 12);
            message = `💭 Deep conversation with ${char.name}. (+${gain}%)`;
            break;
        case 'train':
            gain = 12 + Math.floor(Math.random() * 18);
            message = `⚔️ You trained together with ${char.name}! (+${gain}%)`;
            break;
        default:
            return;
    }

    rankProgress[char.id] = (rankProgress[char.id] || 0) + gain;

    if (rankProgress[char.id] >= 100) {
        char.rank++;
        rankProgress[char.id] = 0;
        rankNumber.textContent = char.rank;
        const dialogIndex = Math.min(char.rank - 1, char.dialogue.length - 1);
        detailDialogue.textContent = char.dialogue[dialogIndex] || '"..."';
        message += ` Rank up! Now Rank ${char.rank}!`;
        showRankUpAnimation(char.name, char.rank);
        renderGrid();
    }

    hangoutMsg.textContent = message;
    hangoutMsg.classList.remove('hidden');
    gsap.fromTo(hangoutMsg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });

    char.cooldown = Date.now() + 1000;
    updateRankBar(char);
    saveProgress();
}

// ==========================
// SAVE & LOAD
// ==========================
function saveProgress() {
    const data = {
        characters: characters.map(c => ({ id: c.id, rank: c.rank })),
        rankProgress: rankProgress,
    };
    localStorage.setItem('p3rSocialLink', JSON.stringify(data));
}

function loadProgress() {
    const saved = localStorage.getItem('p3rSocialLink');
    if (!saved) return;
    try {
        const data = JSON.parse(saved);
        data.characters.forEach(savedChar => {
            const char = characters.find(c => c.id === savedChar.id);
            if (char) char.rank = savedChar.rank;
        });
        Object.keys(data.rankProgress).forEach(id => {
            rankProgress[id] = data.rankProgress[id];
        });
    } catch (e) {
        console.warn('Failed to load progress:', e);
    }
}
loadProgress();

// ==========================
// RESET DATA
// ==========================
const btnReset = document.getElementById('btn-reset-data');
if (btnReset) {
    bindUiSfx(btnReset, () => {
        if (!confirm('⚠️ Are you sure you want to reset ALL Social Link data? This cannot be undone.')) return;
        characters.forEach(char => { char.rank = 1; });
        Object.keys(rankProgress).forEach(id => { rankProgress[id] = 0; });
        localStorage.removeItem('p3rSocialLink');
        renderGrid();
        closePanel();
        alert('✅ All Social Link data has been reset to default.');
    });
}

// ==========================
// MUSIC PLAYER
// ==========================
let isMusicPlaying = false;
let musicAudio = null;

function toggleMusic() {
    if (!musicAudio) {
        musicAudio = new Audio();
        musicAudio.loop = true;
        musicAudio.volume = 0.3;
        musicAudio.src = 'When The Moons Reaching Out Stars -Reload-.mp3';
    }

    if (isMusicPlaying) {
        musicAudio.pause();
        if (musicBtn) musicBtn.textContent = '🔇';
        isMusicPlaying = false;
    } else {
        musicAudio.play()
            .then(() => {
                if (musicBtn) musicBtn.textContent = '🔊';
                isMusicPlaying = true;
            })
            .catch(error => {
                console.log('🔇 Musik gagal diputar:', error);
                alert('⚠️ Gagal memutar musik. Coba klik tombol lagi.');
            });
    }
}

if (musicBtn) {
    bindUiSfx(musicBtn, toggleMusic);
}

// ==========================
// EVENT LISTENERS
// ==========================
bindUiSfx(closeBtn, closePanel);
panel.addEventListener('click', (e) => {
    if (e.target === panel) closePanel();
});

bindUiSfx(velvetBtn, openVelvetRoom);
bindUiSfx(closeVelvet, closeVelvetRoom);

document.querySelectorAll('.action-btn').forEach(btn => {
    bindUiSfx(btn, (e) => {
        const action = e.target.dataset.action;
        if (action) handleAction(action);
    });
});

// ==========================
// INISIALISASI AUDIO
// ==========================
function initAudioOnFirstClick() {
    document.addEventListener('click', function firstClick() {
        initAudio();
        console.log('🔊 Audio Context initialized!');
        document.removeEventListener('click', firstClick);
    }, { once: true });
}
initAudioOnFirstClick();

// ==========================
// BUBBLE CHAT MELAYANG
// ==========================
function createFloatingBubbles() {
    const container = document.getElementById('floating-bubbles');
    if (!container) return;

    const messages = [
        '💬 "I believe in you."',
        '💭 "You\'re not alone."',
        '🌟 "Stay strong."',
        '🌀 "Bonds are power."',
        '💙 "Trust your heart."',
        '⚡ "Keep going!"',
        '🌸 "You can do it."',
        '🎵 "Feel the rhythm."',
    ];

    for (let i = 0; i < 6; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'floating-bubble';
        bubble.textContent = messages[Math.floor(Math.random() * messages.length)];
        
        const left = 5 + Math.random() * 80;
        const top = 10 + Math.random() * 70;
        const delay = i * 2.5 + Math.random() * 3;
        const duration = 10 + Math.random() * 6;

        bubble.style.cssText = `
            left: ${left}%;
            top: ${top}%;
            animation-delay: ${delay}s;
            animation-duration: ${duration}s;
            font-size: ${0.75 + Math.random() * 0.3}rem;
            opacity: ${0.2 + Math.random() * 0.3};
        `;

        container.appendChild(bubble);
    }
}

// ==========================
// BINTANG BACKGROUND
// ==========================
function createStars() {
    const canvasStars = document.createElement('canvas');
    canvasStars.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none;width:100%;height:100%;';
    document.body.prepend(canvasStars);
    
    const ctxStars = canvasStars.getContext('2d');
    let w, h;
    const stars = [];
    const starCount = 80;

    function resizeStars() {
        w = canvasStars.width = window.innerWidth;
        h = canvasStars.height = window.innerHeight;
    }
    resizeStars();
    window.addEventListener('resize', resizeStars);

    for (let i = 0; i < starCount; i++) {
        stars.push({
            x: Math.random() * w,
            y: Math.random() * h,
            radius: 0.5 + Math.random() * 1.5,
            speed: 0.02 + Math.random() * 0.04,
            angle: Math.random() * Math.PI * 2,
        });
    }

    function drawStars() {
        ctxStars.clearRect(0, 0, w, h);
        stars.forEach(star => {
            star.angle += star.speed;
            star.y += Math.sin(star.angle) * 0.15;
            ctxStars.beginPath();
            ctxStars.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctxStars.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.1})`;
            ctxStars.fill();
        });
        requestAnimationFrame(drawStars);
    }
    drawStars();
}

// ==========================
// VELVET ROOM (PROGRESS ≥ 50%)
// ==========================

function checkVelvetRoomAccess() {
    if (!velvetBtn) return;
    const totalRank = characters.reduce((sum, char) => sum + char.rank, 0);
    const maxRank = characters.length * 10;
    const percent = Math.round((totalRank / maxRank) * 100);

    if (percent >= 50) {
        velvetBtn.style.display = 'inline-block';
        velvetBtn.style.animation = 'pulseGlow 2s infinite';
    } else {
        velvetBtn.style.display = 'none';
    }
}

// ==========================
// OPEN VELVET ROOM (FIX LENGKAP!)
// ==========================

function openVelvetRoom() {
    if (!velvetOverlay) return;

    // 🔥 Cek elemen statistik & pesan
    const statsContainer = document.getElementById('velvet-stats');
    const msgEl = document.getElementById('velvet-message');

    if (!statsContainer || !msgEl) {
        console.error('❌ Elemen Velvet Room gak ditemukan! Cek HTML.');
        return;
    }

    // 🔥 BUAT ELIZABETH CARD
    const elizabethCard = document.createElement('div');
    elizabethCard.className = 'velvet-card elizabeth';
    elizabethCard.innerHTML = `
        <div class="name"> Elizabeth</div>
        <div class="arcana">— Velvet Room Attendant —</div>
    `;

    // 🔥 ISI STATISTIK KARAKTER
    statsContainer.innerHTML = '';
    statsContainer.appendChild(elizabethCard);
    characters.forEach(char => {
        const card = document.createElement('div');
        card.className = 'velvet-card';
        card.innerHTML = `
            <div class="name">${char.name}</div>
            <div class="rank">${char.rank}</div>
            <div class="arcana">${char.arcana}</div>
        `;
        statsContainer.appendChild(card);
    });

    // 🔥 UPDATE PESAN ELIZABETH
    const totalRank = characters.reduce((sum, char) => sum + char.rank, 0);
    const maxRank = characters.length * 10;
    const percent = Math.round((totalRank / maxRank) * 100);

    if (percent >= 80) {
        msgEl.textContent = `"Thou hast forged bonds most strong... The door to thy true self stands open. — Elizabeth"`;
    } else if (percent >= 50) {
        msgEl.textContent = `"Thou art walking the path of the heart... Continue thy journey, and the velvet door shall open wider. — Elizabeth"`;
    } else {
        msgEl.textContent = `"The bonds thou hast made are but seeds... Nurture them, and the garden of thy soul shall bloom. — Elizabeth"`;
    }

    // 🔥 TAMPILKAN OVERLAY + ANIMASI GSAP
    velvetOverlay.style.display = 'flex';
    velvetOverlay.style.opacity = '0';

    const tl = gsap.timeline();
    tl.to(velvetOverlay, { opacity: 1, duration: 0.6, ease: 'power2.out' });
    tl.from(velvetOverlay.querySelector('.velvet-title'), { y: -40, opacity: 0, duration: 0.5, ease: 'back.out(1.2)' }, '-=0.2');
    tl.from(velvetOverlay.querySelector('.velvet-sub'), { y: 30, opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.2');
    tl.from(velvetOverlay.querySelectorAll('.velvet-card'), {
        y: 30,
        opacity: 0,
        duration: 0.4,
        stagger: 0.06,
        ease: 'power2.out'
    }, '-=0.2');
    tl.from(msgEl, { y: 20, opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.1');

    // 🔥 MUSIK VELVET ROOM (OTOMATIS PLAY) — dengan fallback
    if (!window._velvetMusic) {
        const velvetMusic = new Audio('music/velvet-room.mp3');
        velvetMusic.loop = true;
        velvetMusic.volume = 0.25;
        velvetMusic.play().catch(() => {
            console.warn('🔇 Velvet Room music gagal diputar. Cek file music/velvet-room.mp3');
            // Fallback: pake Web Audio sederhana
            playTone(440, 0.3, 'sine', 0.05);
            setTimeout(() => playTone(523, 0.3, 'sine', 0.05), 300);
            setTimeout(() => playTone(659, 0.4, 'sine', 0.05), 600);
        });
        window._velvetMusic = velvetMusic;
    }
}

// ==========================
// CLOSE VELVET ROOM
// ==========================
function closeVelvetRoom() {
    if (!velvetOverlay) return;
    gsap.to(velvetOverlay, {
        opacity: 0,
        duration: 0.4,
        ease: 'power2.in',
        onComplete: () => {
            velvetOverlay.style.display = 'none';
        }
    });
    // Hentikan musik Velvet
    if (window._velvetMusic) {
        window._velvetMusic.pause();
        window._velvetMusic = null;
    }
}

// ==========================
// INIT
// ==========================
renderGrid();
createFloatingBubbles();
createStars();
checkVelvetRoomAccess();

// ==========================
// CANVAS WAVY (Background)
// ==========================
const canvas = document.createElement('canvas');
canvas.style.cssText = 'position:fixed;inset:0;z-index:-2;width:100%;height:100%;pointer-events:none;';
document.body.prepend(canvas);

const ctx = canvas.getContext('2d');
let width, height;

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const waves = [
    { amplitude: 70, frequency: 0.010, speed: 0.5, color: 'rgba(255,255,255,0.15)' },
    { amplitude: 50, frequency: 0.015, speed: 0.8, color: 'rgba(210,235,255,0.20)' },
    { amplitude: 30, frequency: 0.022, speed: 1.1, color: 'rgba(180,220,255,0.15)' },
];

let time = 0;

function drawWave() {
    ctx.clearRect(0, 0, width, height);
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#0a1a2b');
    grad.addColorStop(0.5, '#0d2847');
    grad.addColorStop(1, '#14345c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    waves.forEach((w, i) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 2) {
            const y = height * 0.7 + w.amplitude * Math.sin(x * w.frequency + time * w.speed + i * 2.0);
            ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = w.color;
        ctx.fill();
    });

    time += 0.025;
    requestAnimationFrame(drawWave);
}
drawWave();