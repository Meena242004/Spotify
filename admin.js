// DOM Elements
const songForm = document.getElementById('songForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const adminSongList = document.getElementById('adminSongList');

// Form Inputs
const songIdInput = document.getElementById('songId');
const titleInput = document.getElementById('title');
const artistInput = document.getElementById('artist');
const albumInput = document.getElementById('album');
const coverUrlInput = document.getElementById('cover_url');
const audioUrlInput = document.getElementById('audio_url');

let isEditing = false;
let songsList = [];

// Fetch and render songs for admin management
async function fetchAdminSongs() {
    try {
        const { data, error } = await supabase
            .from('songs')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        songsList = data || [];
        renderAdminSongs(data);
    } catch (error) {
        console.error('Error fetching songs for admin:', error);
        adminSongList.innerHTML = `
            <div style="color: #ff6b6b; padding: 15px; background: rgba(255,107,107,0.1); border: 1px solid rgba(255,107,107,0.2); border-radius: 4px; margin-top: 10px;">
                <i class="fa-solid fa-circle-exclamation" style="margin-right: 5px;"></i>
                <strong>Error loading songs:</strong>
                <code style="font-family: monospace; display: block; background: #000; padding: 8px; border-radius: 4px; margin-top: 5px; white-space: pre-wrap;">${error.message || error}</code>
            </div>
        `;
    }
}

function renderAdminSongs(songs) {
    if (songs.length === 0) {
        adminSongList.innerHTML = `<div style="color: var(--text-secondary); margin-top: 10px;">No songs found. Add one above!</div>`;
        return;
    }

    adminSongList.innerHTML = songs.map(song => `
        <div class="admin-song-item">
            <div class="admin-song-info">
                <img src="${song.cover_url}" alt="Cover" onerror="this.src='https://via.placeholder.com/48'">
                <div>
                    <div style="font-weight: 600;">${song.title}</div>
                    <div style="font-size: 12px; color: var(--text-secondary);">${song.artist}</div>
                </div>
            </div>
            <div class="admin-actions">
                <button class="edit-btn" onclick="editSong('${song.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="delete-btn" onclick="deleteSong('${song.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>
    `).join('');
}

// Handle Form Submission (Add/Update)
songForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.textContent = isEditing ? 'Updating...' : 'Adding...';
    submitBtn.disabled = true;

    const songData = {
        title: titleInput.value.trim(),
        artist: artistInput.value.trim(),
        album: albumInput.value.trim(),
        cover_url: coverUrlInput.value.trim(),
        audio_url: audioUrlInput.value.trim()
    };

    // Frontend Duplicate Check
    const isDuplicate = songsList.some(song => 
        song.audio_url.trim().toLowerCase() === songData.audio_url.toLowerCase() &&
        (!isEditing || song.id !== songIdInput.value)
    );

    if (isDuplicate) {
        alert('A song with this Audio URL already exists in the library.');
        submitBtn.textContent = isEditing ? 'Update Song' : 'Add Song';
        submitBtn.disabled = false;
        return;
    }

    try {
        if (isEditing) {
            const { error } = await supabase
                .from('songs')
                .update(songData)
                .eq('id', songIdInput.value);
            
            if (error) {
                if (error.code === '23505') {
                    throw new Error('This audio URL already exists in the database.');
                }
                throw error;
            }
            alert('Song updated successfully!');
        } else {
            const { error } = await supabase
                .from('songs')
                .insert([songData]);
            
            if (error) {
                if (error.code === '23505') {
                    throw new Error('This audio URL already exists in the database.');
                }
                throw error;
            }
            alert('Song added successfully!');
        }
        
        resetForm();
        fetchAdminSongs();
    } catch (error) {
        console.error('Error saving song:', error);
        alert('Error saving song: ' + (error.message || 'Check console for details.'));
    } finally {
        submitBtn.disabled = false;
    }
});

// Edit Song
async function editSong(id) {
    try {
        const { data, error } = await supabase
            .from('songs')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;

        // Populate form
        songIdInput.value = data.id;
        titleInput.value = data.title;
        artistInput.value = data.artist;
        albumInput.value = data.album || '';
        coverUrlInput.value = data.cover_url;
        audioUrlInput.value = data.audio_url;

        // Update UI state
        isEditing = true;
        formTitle.textContent = 'Edit Song';
        submitBtn.textContent = 'Update Song';
        cancelBtn.style.display = 'inline-block';
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        console.error('Error fetching song for edit:', error);
        alert('Could not load song details.');
    }
}

// Delete Song
async function deleteSong(id) {
    if (!confirm('Are you sure you want to delete this song?')) return;

    try {
        const { error } = await supabase
            .from('songs')
            .delete()
            .eq('id', id);

        if (error) throw error;
        
        fetchAdminSongs();
    } catch (error) {
        console.error('Error deleting song:', error);
        alert('Error deleting song.');
    }
}

// Cancel Edit
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    songForm.reset();
    songIdInput.value = '';
    isEditing = false;
    formTitle.textContent = 'Add New Song';
    submitBtn.textContent = 'Add Song';
    cancelBtn.style.display = 'none';
}

// Initial fetch
fetchAdminSongs();
