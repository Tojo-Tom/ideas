const addBtn = document.getElementById('add-btn');
const modal = document.getElementById('modal');
const cancelBtn = document.getElementById('cancel-btn');
const ideaForm = document.getElementById('idea-form');
const ideasGrid = document.getElementById('ideas-grid');
const countTotal = document.getElementById('count-total');

// State
let ideas = [];

// API Functions
async function fetchIdeas() {
    try {
        const response = await fetch('/api/ideas');
        ideas = await response.json();
        renderIdeas();
    } catch (error) {
        console.error('Error fetching ideas:', error);
    }
}

async function saveIdea(idea) {
    try {
        const response = await fetch('/api/ideas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(idea)
        });
        const newIdea = await response.json();
        ideas.unshift(newIdea);
        renderIdeas();
        hideModal();
    } catch (error) {
        console.error('Error saving idea:', error);
    }
}

async function deleteIdea(id) {
    try {
        await fetch(`/api/ideas/${id}`, { method: 'DELETE' });
        ideas = ideas.filter(idea => idea.id !== id);
        renderIdeas();
    } catch (error) {
        console.error('Error deleting idea:', error);
    }
}

// UI Functions
function renderIdeas() {
    ideasGrid.innerHTML = '';
    countTotal.textContent = ideas.length;

    ideas.forEach((idea, index) => {
        const card = document.createElement('div');
        card.className = 'idea-card glass';
        card.style.animationDelay = `${index * 0.1}s`;
        
        const date = new Date(idea.created_at).toLocaleDateString(undefined, {
            month: 'short', day: 'numeric', year: 'numeric'
        });

        card.innerHTML = `
            <span class="category">${idea.category}</span>
            <h3>${idea.title}</h3>
            <p>${idea.content || 'No details provided.'}</p>
            <div class="card-footer">
                <span class="time">${date}</span>
                <button class="delete-btn" data-id="${idea.id}">Remove</button>
            </div>
        `;

        ideasGrid.appendChild(card);
    });

    // Attach delete events
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.onclick = (e) => {
            const id = parseInt(e.target.dataset.id);
            if (confirm('Are you sure you want to delete this idea?')) {
                deleteIdea(id);
            }
        };
    });
}

function showModal() {
    modal.classList.remove('hidden');
    document.getElementById('title').focus();
}

function hideModal() {
    modal.classList.add('hidden');
    ideaForm.reset();
}

// Event Listeners
addBtn.onclick = showModal;
cancelBtn.onclick = hideModal;

modal.onclick = (e) => {
    if (e.target === modal) hideModal();
};

ideaForm.onsubmit = (e) => {
    e.preventDefault();
    const idea = {
        title: document.getElementById('title').value,
        category: document.getElementById('category').value,
        content: document.getElementById('content').value
    };
    saveIdea(idea);
};

// Initial Load
fetchIdeas();
