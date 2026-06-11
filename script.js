// Piano Data & Audio Logic
const pianoNotes = [
    { note: 'C4', frequency: 261.63, isBlack: false },
    { note: 'C#4', frequency: 277.18, isBlack: true },
    { note: 'D4', frequency: 293.66, isBlack: false },
    { note: 'D#4', frequency: 311.13, isBlack: true },
    { note: 'E4', frequency: 329.63, isBlack: false },
    { note: 'F4', frequency: 349.23, isBlack: false },
    { note: 'F#4', frequency: 369.99, isBlack: true },
    { note: 'G4', frequency: 392.0, isBlack: false },
    { note: 'G#4', frequency: 415.3, isBlack: true },
    { note: 'A4', frequency: 440.0, isBlack: false },
    { note: 'A#4', frequency: 466.16, isBlack: true },
    { note: 'B4', frequency: 493.88, isBlack: false },
    { note: 'C5', frequency: 523.25, isBlack: false },
    { note: 'C#5', frequency: 554.37, isBlack: true },
    { note: 'D5', frequency: 587.33, isBlack: false },
    { note: 'D#5', frequency: 622.25, isBlack: true },
    { note: 'E5', frequency: 659.25, isBlack: false },
];

let audioContext = null;
let isMuted = false;
let isPlaying = false;
let autoPlayTimeout = null;

// Initialize Piano
function createPiano() {
    const container = document.getElementById('pianoContainer');
    pianoNotes.forEach((note, index) => {
        const key = document.createElement('div');
        key.className = `piano-key ${note.isBlack ? 'black' : 'white'}`;
        key.textContent = note.isBlack ? '' : note.note;
        key.dataset.frequency = note.frequency;
        key.style.animationDelay = `${index * 0.08}s`;
        
        key.addEventListener('mousedown', () => playNote(note.frequency, key));
        container.appendChild(key);
    });
}

// Audio Context Initialization
function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Play Note Logic
function playNote(frequency, keyElement) {
    initAudioContext();
    
    // Animation
    if (keyElement) {
        keyElement.classList.add('active');
        setTimeout(() => keyElement.classList.remove('active'), 200);
    }

    if (isMuted) return;

    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.frequency.value = frequency;
    osc.type = 'sine';

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.start(now);
    osc.stop(now + 0.5);
}

// Auto Play Sequence (Twinkle Twinkle)
function autoPlaySequence() {
    const sequence = [
        { freq: 261.63, duration: 0.5 }, { freq: 261.63, duration: 0.5 },
        { freq: 392.0, duration: 0.5 }, { freq: 392.0, duration: 0.5 },
        { freq: 440.0, duration: 0.5 }, { freq: 440.0, duration: 0.5 },
        { freq: 392.0, duration: 1.0 },
        { freq: 349.23, duration: 0.5 }, { freq: 349.23, duration: 0.5 },
        { freq: 329.63, duration: 0.5 }, { freq: 329.63, duration: 0.5 },
        { freq: 293.66, duration: 0.5 }, { freq: 293.66, duration: 0.5 },
        { freq: 261.63, duration: 1.0 },
    ];

    let delay = 0;
    isPlaying = true;
    const statusEl = document.getElementById('status');

    sequence.forEach((note, index) => {
        autoPlayTimeout = setTimeout(() => {
            if (!isPlaying) return;
            const keyElement = document.querySelector(`[data-frequency="${note.freq}"]`);
            playNote(note.freq, keyElement);
            if (statusEl) statusEl.textContent = `자동 연주 중... (${index + 1}/${sequence.length})`;
        }, delay * 1000);
        delay += note.duration;
    });

    setTimeout(() => {
        if (!isPlaying) return;
        if (statusEl) statusEl.textContent = '연주 완료! 잠시 후 다시 시작합니다.';
        setTimeout(() => {
            if (isPlaying) autoPlaySequence();
        }, 3000);
    }, delay * 1000);
}

// Mute Toggle
function toggleMute() {
    isMuted = !isMuted;
    const muteBtn = document.getElementById('muteBtn');
    muteBtn.textContent = isMuted ? '🔊 Unmute' : '🔇 Mute';
    muteBtn.classList.toggle('muted', isMuted);
}

// Keyboard Input
function handleKeyboard(e) {
    const keyMap = {
        'a': 261.63, 's': 293.66, 'd': 329.63, 'f': 349.23,
        'g': 392.0, 'h': 440.0, 'j': 493.88, 'k': 523.25,
    };

    if (keyMap[e.key.toLowerCase()]) {
        const freq = keyMap[e.key.toLowerCase()];
        const keyElement = document.querySelector(`[data-frequency="${freq}"]`);
        playNote(freq, keyElement);
        
        // Stop autoplay if user interacts
        if (isPlaying) {
            isPlaying = false;
            clearTimeout(autoPlayTimeout);
            document.getElementById('status').textContent = '사용자 연주 모드';
        }
    }
}

// Scroll Animations & Intersection Observer
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.2
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Special logic for skill section
                if (entry.target.id === 'skill') {
                    animateSkillSliders();
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.section').forEach(section => {
        observer.observe(section);
    });
}

function animateSkillSliders() {
    document.querySelectorAll('.mixer-slider').forEach(slider => {
        const targetPos = slider.style.bottom;
        slider.style.bottom = '0%';
        setTimeout(() => {
            slider.style.bottom = targetPos;
        }, 100);
    });
}

// Form Submission
function handleFormSubmit(e) {
    e.preventDefault();
    const btn = e.target.querySelector('.submit-btn');
    const originalText = btn.textContent;
    
    btn.textContent = 'Sending...';
    btn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        alert('메시지가 성공적으로 전송되었습니다! (데모)');
        btn.textContent = originalText;
        btn.disabled = false;
        e.target.reset();
    }, 1500);
}

// Initialize Everything
window.addEventListener('DOMContentLoaded', () => {
    createPiano();
    initScrollAnimations();
    
    document.getElementById('muteBtn').addEventListener('click', toggleMute);
    document.getElementById('contactForm').addEventListener('submit', handleFormSubmit);
    document.addEventListener('keydown', handleKeyboard);

    // Start Autoplay after intro animation
    setTimeout(() => {
        autoPlaySequence();
    }, 3000);
});
