// ==================== CONFIGURAÇÃO INICIAL ====================
// SENHA DO ADMINISTRADOR - VOCÊ PODE ALTERAR AQUI
const ADMIN_PASSWORD = "Teo2026"; // Altere para a senha que desejar

// Variáveis de controle
let db;
let currentFilter = 'all';
let galleryItems = [];
let isAdminLogged = false;

// Abrir ou criar o IndexedDB
const request = indexedDB.open('SBGalleryDB', 2);

request.onerror = function(event) {
    console.error("Erro ao abrir banco de dados", event);
    loadFromLocalStorage();
};

request.onupgradeneeded = function(event) {
    db = event.target.result;
    if (!db.objectStoreNames.contains('galleryItems')) {
        const store = db.createObjectStore('galleryItems', { keyPath: 'id', autoIncrement: true });
        store.createIndex('type', 'type', { unique: false });
    }
};

request.onsuccess = function(event) {
    db = event.target.result;
    loadItemsFromDB();
};

// Fallback localStorage
function loadFromLocalStorage() {
    const stored = localStorage.getItem('sb_gallery_items');
    if(stored) {
        galleryItems = JSON.parse(stored);
    } else {
        // Dados de exemplo iniciais
        galleryItems = [
            {
                id: Date.now() + 1,
                title: "Pulverização em pastagem - MS",
                desc: "Aplicação de herbicida seletivo em área de pecuária extensiva, resultado 95% de controle de folhas largas.",
                type: "foto",
                mediaSrc: "https://images.pexels.com/photos/1231265/pexels-photo-1231265.jpeg?auto=compress&cs=tinysrgb&w=600",
                likes: 12,
                ratings: [5,5,4,5,4]
            },
            {
                id: Date.now() + 2,
                title: "Drone em lavoura de cana-de-açúcar",
                desc: "Pulverização localizada em canavial, redução de 40% no uso de defensivos.",
                type: "video",
                mediaSrc: "https://www.w3schools.com/html/mov_bbb.mp4",
                likes: 8,
                ratings: [5,5,5]
            },
            {
                id: Date.now() + 3,
                title: "Espalhamento de sementes - Soja",
                desc: "Semeadura aérea de soja em área de difícil acesso.",
                type: "foto",
                mediaSrc: "https://images.pexels.com/photos/1157556/pexels-photo-1157556.jpeg?auto=compress&cs=tinysrgb&w=600",
                likes: 5,
                ratings: [4,5,4]
            }
        ];
    }
    renderGallery();
    updateStats();
    saveToLocalStorage();
}

function saveToLocalStorage() {
    localStorage.setItem('sb_gallery_items', JSON.stringify(galleryItems));
}

function loadItemsFromDB() {
    const transaction = db.transaction(['galleryItems'], 'readonly');
    const store = transaction.objectStore('galleryItems');
    const getAll = store.getAll();
    getAll.onsuccess = function() {
        galleryItems = getAll.result;
        if(galleryItems.length === 0) {
            addExampleData();
        } else {
            renderGallery();
            updateStats();
        }
    };
    getAll.onerror = function() {
        loadFromLocalStorage();
    };
}

function addExampleData() {
    const examples = [
        { title: "Pulverização em pastagem - MS", desc: "Aplicação de herbicida seletivo em área de pecuária extensiva, resultado 95% de controle.", type: "foto", mediaSrc: "https://images.pexels.com/photos/1231265/pexels-photo-1231265.jpeg?auto=compress&cs=tinysrgb&w=600", likes: 12, ratings: [5,5,4,5,4] },
        { title: "Drone em lavoura de cana-de-açúcar", desc: "Pulverização localizada em canavial, redução de 40% no uso de defensivos.", type: "video", mediaSrc: "https://www.w3schools.com/html/mov_bbb.mp4", likes: 8, ratings: [5,5,5] },
        { title: "Espalhamento de sementes - Soja", desc: "Semeadura aérea de soja em área de difícil acesso.", type: "foto", mediaSrc: "https://images.pexels.com/photos/1157556/pexels-photo-1157556.jpeg?auto=compress&cs=tinysrgb&w=600", likes: 5, ratings: [4,5,4] }
    ];
    const transaction = db.transaction(['galleryItems'], 'readwrite');
    const store = transaction.objectStore('galleryItems');
    examples.forEach(ex => {
        store.add({ ...ex, id: Date.now() + Math.random() });
    });
    transaction.oncomplete = () => loadItemsFromDB();
}

function saveItemToDB(item) {
    if(db) {
        const transaction = db.transaction(['galleryItems'], 'readwrite');
        const store = transaction.objectStore('galleryItems');
        store.add(item);
        transaction.oncomplete = () => loadItemsFromDB();
    } else {
        galleryItems.push(item);
        saveToLocalStorage();
        renderGallery();
        updateStats();
    }
}

function updateItemInDB(updatedItem) {
    if(db) {
        const transaction = db.transaction(['galleryItems'], 'readwrite');
        const store = transaction.objectStore('galleryItems');
        store.put(updatedItem);
        transaction.oncomplete = () => loadItemsFromDB();
    } else {
        const index = galleryItems.findIndex(i => i.id === updatedItem.id);
        if(index !== -1) galleryItems[index] = updatedItem;
        saveToLocalStorage();
        renderGallery();
        updateStats();
    }
}

// Renderização dinâmica
function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    let filtered = galleryItems;
    if(currentFilter !== 'all') {
        filtered = galleryItems.filter(item => item.type === currentFilter);
    }
    
    if(filtered.length === 0) {
        grid.innerHTML = `<div class="empty-gallery"><i class="fas fa-images" style="font-size: 3rem;"></i><p>Nenhum item encontrado. Aguardando o administrador adicionar conteúdos.</p></div>`;
        return;
    }
    
    grid.innerHTML = filtered.map(item => {
        const avg = item.ratings.length ? (item.ratings.reduce((a,b)=>a+b,0)/item.ratings.length).toFixed(1) : 0;
        const starsFull = Math.floor(avg);
        const hasHalf = (avg - starsFull) >= 0.5;
        let starHtml = '';
        for(let i=1;i<=5;i++) {
            if(i <= starsFull) starHtml += '<i class="fas fa-star" style="color:#ffc107;"></i>';
            else if(i === starsFull+1 && hasHalf) starHtml += '<i class="fas fa-star-half-alt" style="color:#ffc107;"></i>';
            else starHtml += '<i class="far fa-star" style="color:#ffc107;"></i>';
        }
        
        return `
            <div class="gallery-item" data-id="${item.id}">
                <div class="media-container">
                    ${item.type === 'foto' ? `<img src="${item.mediaSrc}" alt="${item.title}" loading="lazy">` : 
                        `<video controls src="${item.mediaSrc}" poster="https://via.placeholder.com/400x240?text=Drone+Video"></video>`}
                </div>
                <div class="item-info">
                    <div class="item-title">${escapeHtml(item.title)}</div>
                    <div class="item-desc">${escapeHtml(item.desc)}</div>
                    <div class="rating-area">
                        <div class="stars-input" data-id="${item.id}">
                            ${[1,2,3,4,5].map(star => `<i class="far fa-star" data-star="${star}"></i>`).join('')}
                        </div>
                        <div class="like-count">
                            <i class="far fa-heart like-icon" data-id="${item.id}" style="cursor:pointer;"></i>
                            <span class="likes-num" data-id="${item.id}">${item.likes || 0}</span>
                        </div>
                        <div class="rating-value">${starHtml} (${item.ratings.length} aval)</div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    attachRatingEvents();
    attachLikeEvents();
}

function attachRatingEvents() {
    document.querySelectorAll('.stars-input').forEach(container => {
        const itemId = parseInt(container.dataset.id);
        const stars = container.querySelectorAll('i');
        stars.forEach(star => {
            star.addEventListener('click', function(e) {
                e.stopPropagation();
                const value = parseInt(this.dataset.star);
                rateItem(itemId, value);
            });
        });
    });
}

function attachLikeEvents() {
    document.querySelectorAll('.like-icon').forEach(icon => {
        icon.addEventListener('click', function(e) {
            e.stopPropagation();
            const itemId = parseInt(this.dataset.id);
            likeItem(itemId);
        });
    });
}

function rateItem(itemId, starsGiven) {
    let item = galleryItems.find(i => i.id === itemId);
    if(item) {
        if(!item.ratings) item.ratings = [];
        item.ratings.push(starsGiven);
        updateItemInDB(item);
        updateStats();
    }
}

function likeItem(itemId) {
    let item = galleryItems.find(i => i.id === itemId);
    if(item) {
        item.likes = (item.likes || 0) + 1;
        updateItemInDB(item);
        updateStats();
    }
}

function updateStats() {
    let totalRatingsCount = 0;
    let sumRatings = 0;
    let totalLikes = 0;
    galleryItems.forEach(item => {
        if(item.ratings && item.ratings.length) {
            totalRatingsCount += item.ratings.length;
            sumRatings += item.ratings.reduce((a,b)=>a+b,0);
        }
        totalLikes += (item.likes || 0);
    });
    const avg = totalRatingsCount ? (sumRatings / totalRatingsCount).toFixed(1) : 0;
    document.getElementById('avgRating').innerText = avg;
    document.getElementById('totalRatings').innerText = totalRatingsCount;
    document.getElementById('totalLikes').innerText = totalLikes;
}

function escapeHtml(str) {
    if(!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if(m === '&') return '&amp;';
        if(m === '<') return '&lt;';
        if(m === '>') return '&gt;';
        return m;
    });
}

// ==================== SISTEMA DE LOGIN DO ADMIN ====================
const loginModal = document.getElementById('loginModal');
const adminModal = document.getElementById('adminModal');
const openAdminBtn = document.getElementById('openAdminBtn');
const closeLoginModal = document.getElementById('closeLoginModal');
const closeModal = document.getElementById('closeModal');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const adminPassword = document.getElementById('adminPassword');

// Abrir modal de login
openAdminBtn.onclick = () => {
    if(isAdminLogged) {
        // Se já está logado, abre o modal administrativo direto
        adminModal.style.display = 'flex';
    } else {
        loginModal.style.display = 'flex';
    }
};

// Fechar modais
closeLoginModal.onclick = () => { loginModal.style.display = 'none'; adminPassword.value = ''; };
closeModal.onclick = () => { adminModal.style.display = 'none'; };

// Fechar ao clicar fora
window.onclick = (e) => {
    if(e.target === loginModal) loginModal.style.display = 'none';
    if(e.target === adminModal) adminModal.style.display = 'none';
};

// Login do administrador
loginBtn.onclick = () => {
    const password = adminPassword.value;
    if(password === ADMIN_PASSWORD) {
        isAdminLogged = true;
        loginModal.style.display = 'none';
        adminModal.style.display = 'flex';
        adminPassword.value = '';
        
        // Mudar aparência do botão Admin
        openAdminBtn.innerHTML = '<i class="fas fa-user-check"></i> Admin (logado)';
        openAdminBtn.classList.add('logged');
        
        // Mostrar mensagem de sucesso
        alert('Login realizado com sucesso! Agora você pode adicionar conteúdo.');
    } else {
        alert('Senha incorreta! Acesso apenas para administrador.');
        adminPassword.value = '';
    }
};

// Logout
logoutBtn.onclick = () => {
    isAdminLogged = false;
    adminModal.style.display = 'none';
    openAdminBtn.innerHTML = '<i class="fas fa-lock"></i> Admin';
    openAdminBtn.classList.remove('logged');
    alert('Você saiu do modo administrador.');
};

// ==================== ADMIN: ADICIONAR MÍDIA ====================
const mediaTypeSelect = document.getElementById('mediaType');
const fileInput = document.getElementById('fileInput');
const videoUrlDiv = document.getElementById('videoUrlDiv');
const videoUrlInput = document.getElementById('videoUrl');
const saveBtn = document.getElementById('saveItemBtn');

mediaTypeSelect.addEventListener('change', function() {
    if(this.value === 'video') {
        videoUrlDiv.style.display = 'block';
        document.getElementById('fileLabel').innerHTML = 'Arquivo de vídeo (MP4) ou use link';
    } else {
        videoUrlDiv.style.display = 'none';
        document.getElementById('fileLabel').innerHTML = 'Arquivo de imagem (JPG/PNG) *';
    }
});

saveBtn.onclick = async function() {
    if(!isAdminLogged) {
        alert('Você precisa estar logado como administrador para publicar!');
        adminModal.style.display = 'none';
        loginModal.style.display = 'flex';
        return;
    }
    
    const title = document.getElementById('itemTitle').value.trim();
    const desc = document.getElementById('itemDesc').value.trim();
    const type = mediaTypeSelect.value;
    
    if(!title) { alert("Título é obrigatório"); return; }
    
    let mediaSrc = '';
    if(type === 'foto') {
        if(!fileInput.files[0]) { alert("Selecione uma imagem"); return; }
        const file = fileInput.files[0];
        mediaSrc = await readFileAsBase64(file);
    } else {
        if(videoUrlInput.value.trim()) {
            mediaSrc = videoUrlInput.value.trim();
        } else if(fileInput.files[0]) {
            const file = fileInput.files[0];
            if(file.type.startsWith('video/')) {
                mediaSrc = await readFileAsBase64(file);
            } else { alert("Envie um arquivo de vídeo válido"); return; }
        } else { alert("Forneça um link de vídeo ou arquivo de vídeo"); return; }
    }
    
    const newItem = {
        id: Date.now(),
        title: title,
        desc: desc || "Sem descrição",
        type: type,
        mediaSrc: mediaSrc,
        likes: 0,
        ratings: []
    };
    
    saveItemToDB(newItem);
    adminModal.style.display = 'none';
    
    // Limpar formulário
    document.getElementById('itemTitle').value = '';
    document.getElementById('itemDesc').value = '';
    fileInput.value = '';
    videoUrlInput.value = '';
    
    alert('Item publicado com sucesso!');
};

function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// Filtros
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderGallery();
    });
});

// Fallback
setTimeout(() => {
    if(galleryItems.length === 0) loadFromLocalStorage();
}, 500);