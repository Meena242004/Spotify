// DOM Elements
const songGrid = document.getElementById('songGrid');
const searchInput = document.getElementById('searchInput');

// Player Elements
const audioElement = document.getElementById('audioElement');
const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');
const volumeBar = document.getElementById('volumeBar');
const volumeProgress = document.getElementById('volumeProgress');
const volumeIcon = document.getElementById('volumeIcon');

const playerCover = document.getElementById('playerCover');
const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');

// State
let songs = [];
let currentSongIndex = -1;
let isPlaying = false;

// Fetch songs from Supabase
async function fetchSongs() {
    try {
        const { data, error } = await supabase
            .from('songs')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        
        songs = data;
        renderSongs(songs);
    } catch (error) {
        console.error('Error fetching songs:', error);
        songGrid.innerHTML = `
            <div style="color: #ff6b6b; padding: 20px; background: rgba(255,107,107,0.1); border: 1px solid rgba(255,107,107,0.2); border-radius: 8px; max-width: 600px; margin: 20px auto; text-align: center;">
                <i class="fa-solid fa-circle-exclamation" style="font-size: 30px; margin-bottom: 10px;"></i>
                <div style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">Failed to load songs</div>
                <code style="font-family: monospace; display: block; background: #000; padding: 10px; border-radius: 4px; text-align: left; overflow-x: auto; white-space: pre-wrap;">${error.message || error}</code>
            </div>
        `;
    }
}

// Render songs to DOM
function renderSongs(songsToRender) {
    if (songsToRender.length === 0) {
        songGrid.innerHTML = `<div style="color: var(--text-secondary);">No songs found.</div>`;
        return;
    }

    songGrid.innerHTML = songsToRender.map((song, index) => `
        <div class="song-card" onclick="playSongById('${song.id}')">
            <div class="cover-wrapper">
                <img src="${song.cover_url}" alt="${song.title} Cover" onerror="this.src='https://via.placeholder.com/200'">
                <div class="play-overlay">
                    <i class="fa-solid fa-play"></i>
                </div>
            </div>
            <div class="song-info">
                <div class="title" title="${song.title}">${song.title}</div>
                <div class="artist" title="${song.artist}">${song.artist}</div>
            </div>
        </div>
    `).join('');
}

// Search functionality
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredSongs = songs.filter(song => 
        song.title.toLowerCase().includes(searchTerm) || 
        song.artist.toLowerCase().includes(searchTerm)
    );
    renderSongs(filteredSongs);
});

// Player Logic
function playSongById(id) {
    const index = songs.findIndex(s => s.id === id);
    if (index !== -1) {
        loadSong(index);
        playSong();
    }
}

function loadSong(index) {
    currentSongIndex = index;
    const song = songs[index];
    
    // Update UI
    playerCover.src = song.cover_url;
    playerCover.style.opacity = '1';
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    
    // Update Audio
    audioElement.src = song.audio_url;
}

function playSong() {
    if (currentSongIndex === -1 && songs.length > 0) {
        loadSong(0);
    }
    if (audioElement.src) {
        audioElement.play();
        isPlaying = true;
        playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    }
}

function pauseSong() {
    audioElement.pause();
    isPlaying = false;
    playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
}

playPauseBtn.addEventListener('click', () => {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
});

function prevSong() {
    if (songs.length === 0) return;
    let newIndex = currentSongIndex - 1;
    if (newIndex < 0) newIndex = songs.length - 1;
    loadSong(newIndex);
    playSong();
}

function nextSong() {
    if (songs.length === 0) return;
    let newIndex = currentSongIndex + 1;
    if (newIndex >= songs.length) newIndex = 0;
    loadSong(newIndex);
    playSong();
}

prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
audioElement.addEventListener('ended', nextSong);

// Progress Bar
audioElement.addEventListener('timeupdate', updateProgress);

function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    
    // Update progress bar width
    if (duration) {
        const progressPercent = (currentTime / duration) * 100;
        progress.style.width = `${progressPercent}%`;
        
        // Update time display
        currentTimeEl.textContent = formatTime(currentTime);
        durationTimeEl.textContent = formatTime(duration);
    }
}

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

progressBar.addEventListener('click', (e) => {
    const width = progressBar.clientWidth;
    const clickX = e.offsetX;
    const duration = audioElement.duration;
    if (duration) {
        audioElement.currentTime = (clickX / width) * duration;
    }
});

// Volume Control
volumeBar.addEventListener('click', (e) => {
    const width = volumeBar.clientWidth;
    const clickX = e.offsetX;
    const volume = clickX / width;
    
    audioElement.volume = volume;
    volumeProgress.style.width = `${volume * 100}%`;
    
    updateVolumeIcon(volume);
});

function updateVolumeIcon(volume) {
    volumeIcon.className = '';
    if (volume === 0) {
        volumeIcon.classList.add('fa-solid', 'fa-volume-xmark');
    } else if (volume < 0.5) {
        volumeIcon.classList.add('fa-solid', 'fa-volume-low');
    } else {
        volumeIcon.classList.add('fa-solid', 'fa-volume-high');
    }
}

volumeIcon.addEventListener('click', () => {
    if (audioElement.volume > 0) {
        audioElement.volume = 0;
        volumeProgress.style.width = '0%';
        updateVolumeIcon(0);
    } else {
        audioElement.volume = 1;
        volumeProgress.style.width = '100%';
        updateVolumeIcon(1);
    }
});

// Initial fetch
fetchSongs();
