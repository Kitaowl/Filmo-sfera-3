const API_BASE = 'Backend/api.php';

class FilmOSfera {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.checkAuth();
        this.attachEventListeners();
    }

    async checkAuth() {
        try {
            const response = await this.apiCall('/api/user', 'GET');
            if (response.success) {
                this.currentUser = response.user;
                this.updateUI();
            }
        } catch (error) {
            console.log('Użytkownik niezalogowany');
        }
    }

    attachEventListeners() {
        // Logowanie
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Rejestracja
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Dodawanie filmu
        const movieForm = document.getElementById('movieForm');
        if (movieForm) {
            movieForm.addEventListener('submit', (e) => this.handleAddMovie(e));
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            login: formData.get('login'),
            password: formData.get('password')
        };

        try {
            const response = await this.apiCall('/api/login', 'POST', data);
            if (response.success) {
                this.showMessage('Logowanie udane!', 'success');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            }
        } catch (error) {
            this.showMessage('Błąd logowania: ' + error.message, 'error');
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            login: formData.get('login'),
            email: formData.get('email'),
            password: formData.get('password'),
            imie: formData.get('imie'),
            nazwisko: formData.get('nazwisko')
        };

        try {
            const response = await this.apiCall('/api/register', 'POST', data);
            if (response.success) {
                this.showMessage('Rejestracja udana! Możesz się zalogować.', 'success');
                e.target.reset();
            }
        } catch (error) {
            this.showMessage('Błąd rejestracji: ' + error.message, 'error');
        }
    }

    async handleAddMovie(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            this.showMessage('Musisz być zalogowany aby dodać film', 'error');
            return;
        }

        const formData = new FormData(e.target);
        const data = {
            tytul: formData.get('tytul'),
            rezyser: formData.get('rezyser'),
            rok_produkcji: parseInt(formData.get('rok_produkcji')),
            gatunek: formData.get('gatunek'),
            opis: formData.get('opis')
        };

        try {
            const response = await this.apiCall('/api/movies', 'POST', data);
            if (response.success) {
                this.showMessage('Film dodany pomyślnie!', 'success');
                e.target.reset();
            }
        } catch (error) {
            this.showMessage('Błąd dodawania filmu: ' + error.message, 'error');
        }
    }

    async loadMovies() {
        try {
            const response = await this.apiCall('/api/movies', 'GET');
            if (response.success) {
                this.displayMovies(response.movies);
            }
        } catch (error) {
            this.showMessage('Błąd ładowania filmów: ' + error.message, 'error');
        }
    }

    displayMovies(movies) {
        const container = document.getElementById('moviesContainer');
        if (!container) return;

        container.innerHTML = movies.map(movie => `
            <div class="movie-card">
                <h3>${this.escapeHtml(movie.tytul)}</h3>
                <div class="movie-meta">
                    <strong>Reżyser:</strong> ${this.escapeHtml(movie.rezyser || 'Nieznany')} |
                    <strong>Rok:</strong> ${movie.rok_produkcji} |
                    <strong>Gatunek:</strong> ${this.escapeHtml(movie.gatunek)}
                </div>
                <p>${this.escapeHtml(movie.opis || 'Brak opisu')}</p>
                <small>Dodane przez: ${this.escapeHtml(movie.uzytkownik || 'Anonim')}</small>
            </div>
        `).join('');
    }

    async apiCall(endpoint, method = 'GET', data = null) {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(API_BASE + endpoint, options);
        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || 'Błąd API');
        }

        return result;
    }

    showMessage(message, type) {
        // Usuń istniejące komunikaty
        const existingMessages = document.querySelectorAll('.message');
        existingMessages.forEach(msg => msg.remove());

        // Stwórz nowy komunikat
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;

        // Dodaj na początek body
        document.body.insertBefore(messageDiv, document.body.firstChild);

        // Automatyczne ukrycie po 5 sekundach
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }

    updateUI() {
        // Aktualizuj nawigację w zależności od stanu logowania
        const navLinks = document.querySelector('.nav-links');
        if (navLinks && this.currentUser) {
            navLinks.innerHTML = `
                <a href="index.html" class="nav-link">Strona Główna</a>
                <a href="Pages/filmy.html" class="nav-link">Filmy</a>
                <a href="Pages/Dodawanie-nowego-filmu.html" class="nav-link">Dodaj film</a>
                <a href="Pages/profil-uzytkownika.html" class="nav-link">Witaj, ${this.currentUser.login}</a>
                <a href="#" class="nav-link" id="logoutBtn">Wyloguj</a>
            `;

            document.getElementById('logoutBtn').addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }

    async logout() {
        try {
            await this.apiCall('/api/logout', 'POST');
            this.currentUser = null;
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Błąd wylogowania:', error);
        }
    }

    escapeHtml(unsafe) {
        if (!unsafe) return '';
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

// Inicjalizacja aplikacji po załadowaniu DOM
document.addEventListener('DOMContentLoaded', () => {
    window.filmOSfera = new FilmOSfera();
    
    // Załaduj filmy jeśli jesteśmy na stronie filmów
    if (window.location.pathname.includes('filmy.html')) {
        window.filmOSfera.loadMovies();
    }
});