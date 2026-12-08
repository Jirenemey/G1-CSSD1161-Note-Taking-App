let notes = []
let editingNoteId = null

function loadNotes() {
    const savedNotes = localStorage.getItem('quickNotes');
    return savedNotes ? JSON.parse(savedNotes) : [];
}

function saveNote(event) {
    event.preventDefault(); // Prevent the form from submitting normally

    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    const dueDate = document.getElementById('noteDueDate').value;

    if (editingNoteId) {
    const noteIndex = notes.findIndex(
        note => note.id === editingNoteId );

    notes[noteIndex] = {
        ...notes[noteIndex],
        title: title,
        content: content,
        dueDate: dueDate,
        reminded: false }
    }
    else {
    notes.unshift({
        id: generateId(),
        title: title,
        content: content,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        }),
        dueDate: dueDate,
        reminded: false
     })
    }

    closeNoteDialog()
    saveNotes()
    renderNotes()
}

function generateId() {
    return Date.now().toString()
}

function saveNotes() {
    localStorage.setItem('quickNotes', JSON.stringify(notes))
}

function deleteNote(noteId) {
    notes = notes.filter(note => note.id !== noteId);
    saveNotes()
    renderNotes()
}

function renderNotes() {
    const notesContainer = document.getElementById('notesContainer');

    if(notes.length === 0) {
        // show some fall back elements
        notesContainer.innerHTML = `
            <div class="empty-state">
                <h2>No notes yet</h2>
                <p>Create your first note to get stated!</p>
                <br>
                <button id="add-note-btn" onclick="openNoteDialog()">+ Add Your First Note</button>
            </div>
        `
        return
    }

    notesContainer.innerHTML = notes.map((note) => `
        <div class="note-card">
            <h3 class="note-title">${note.title}</h3>
            <p class="note-content">${note.content}</p>
            ${note.dueDate ? `
            <p class="note-reminder">
            🔔 Due: ${new Date(note.dueDate).toLocaleString()}
            </p>
            ` : ""}
            <p class="note-date">📅 ${note.date || ""} 🕒 ${(note.time || "").replace(/:\d{2}(?=\s|$)/g, "")}</p>
            <div class="note-actions">
                <button class="edit-btn" onclick="openNoteDialog('${note.id}')" title="Edit Note">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="18px" width="18px" fill="#191b23"><path d="M4.5,15.5H5.56l7.81-7.81L12.31,6.63L4.5,14.44V15.5ZM3,17V13.81L13.38,3.44q0.23-0.23 0.5-0.33T14.43,3T15,3.1t0.5,0.33L16.56,4.5Q16.79,4.73 16.9,5T17,5.55q0,0.3-0.1,0.57t-0.33,0.5L6.19,17H3ZM15.5,5.56L14.44,4.5L15.5,5.56Zm-2.67,1.6L12.31,6.63l1.06,1.06L12.83,7.17Z"/></svg>
                </button>
                <button class="delete-btn" onclick="deleteNote('${note.id}')" title="Delete Note">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" height="18px" width="18px" fill="#191b23"><path d="M6.06,15L5,13.94L8.94,10L5,6.06L6.06,5L10,8.94L13.94,5L15,6.06L11.06,10L15,13.94L13.94,15L10,11.06L6.06,15Z"/></svg>
                </button>
            </div>
        </div>
        `).join("");
}

function openNoteDialog(noteId = null) {
    const dialog = document.getElementById('noteDialog');
    const titleInput = document.getElementById('noteTitle');
    const contentInput = document.getElementById('noteContent');

    if(noteId) {
        // Edit mode
        const noteToEdit = notes.find(note => note.id === noteId)
        editingNoteId = noteId
        document.getElementById('dialogTitle').textContent = 'Edit Note'
        titleInput.value = noteToEdit.title
        contentInput.value = noteToEdit.content
        document.getElementById('noteDueDate').value =
        noteToEdit.dueDate || '';
    }
    else {
        // Add mode
        editingNoteId = null
        document.getElementById('dialogTitle').textContent = 'Add New Note'
        titleInput.value = ''
        contentInput.value = ''
        document.getElementById('noteDueDate').value = '';
    }
    dialog.showModal(); // Showing the dialog 
    titleInput.focus(); // Focus on the title input field
}

function closeNoteDialog() {
    document.getElementById('noteDialog').close();
}

function toggleTheme() {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    document.getElementById('themeToggleBtn').textContent = isLight ? '🌙' : '☀️'
}

function applyStoredTheme() {
    if (localStorage.getItem('theme') === 'light') {
        document.body.classList.add('light-mode');
        document.getElementById('themeToggleBtn').textContent = '🌙';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    applyStoredTheme()
    notes = loadNotes()
    renderNotes()

    document.getElementById('noteForm').addEventListener('submit', saveNote);
    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme)

    document.getElementById('noteDialog').addEventListener('click', function() {
        if (event.target === this) {
            closeNoteDialog(); // Close the dialog when clicking outside of it 
        }
    })
})

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function () {
    const searchText = searchInput.value.toLowerCase().trim();

    const notes = document.querySelectorAll(".note-card");

    notes.forEach(function (note) {
        const noteText = note.textContent.toLowerCase();

        if (noteText.includes(searchText)) {
            note.style.display = "";
        } else {
            note.style.display = "none";
        }
    });
});
function checkReminders() {
    const now = new Date();

    notes.forEach(function(note) {
        if (
            note.dueDate &&
            new Date(note.dueDate) <= now &&
            !note.reminded
        ) {
            note.reminded = true;
            saveNotes();

            alert("🔔 Reminder: " + note.title + " is due!");
        }
    });
}

setInterval(checkReminders, 1000);