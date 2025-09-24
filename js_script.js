   const AppState = {
            currentUser: null,
            currentAudiobook: null,
            isPlaying: false,
            playbackSpeed: 1,
            currentTime: 0,
            skipTime: 30,
            userSettings: {
                playbackSpeed: 1,
                skipTime: 30,
                autoplay: false,
                notifications: true
            },
            userLibrary: []
        };

        
        const audiobooksDatabase = [
            {
                id: 1,
                title: "El Quijote de La Mancha",
                author: "Miguel de Cervantes",
                narrator: "Juan Carlos López",
                duration: "20h 15m",
                durationMinutes: 1215,
                description: "La obra maestra de la literatura española narrada de forma magistral. Una aventura épica llena de humor, sabiduría y humanidad.",
                genre: "Clásicos",
                rating: 4.8,
                totalRatings: 1250,
                chapters: 52
            },
            {
                id: 2,
                title: "Cien Años de Soledad",
                author: "Gabriel García Márquez",
                narrator: "María Elena Walsh",
                duration: "15h 30m",
                durationMinutes: 930,
                description: "La saga de la familia Buendía en el mágico pueblo de Macondo. Una obra cumbre del realismo mágico latinoamericano.",
                genre: "Realismo Mágico",
                rating: 4.9,
                totalRatings: 2100,
                chapters: 20
            },
            {
                id: 3,
                title: "Rayuela",
                author: "Julio Cortázar",
                narrator: "Roberto Sosa",
                duration: "18h 45m",
                durationMinutes: 1125,
                description: "Una novela experimental que revolucionó la literatura latinoamericana. Un juego literario que desafía las convenciones narrativas.",
                genre: "Literatura Experimental",
                rating: 4.7,
                totalRatings: 850,
                chapters: 155
            },
            {
                id: 4,
                title: "La Casa de los Espíritus",
                author: "Isabel Allende",
                narrator: "Carmen Maura",
                duration: "16h 20m",
                durationMinutes: 980,
                description: "La saga de una familia chilena a través de cuatro generaciones, entre la realidad y la fantasía.",
                genre: "Realismo Mágico",
                rating: 4.6,
                totalRatings: 1500,
                chapters: 14
            },
            {
                id: 5,
                title: "El Amor en los Tiempos del Cólera",
                author: "Gabriel García Márquez",
                narrator: "Diego Luna",
                duration: "17h 10m",
                durationMinutes: 1030,
                description: "Una historia de amor que perdura a través del tiempo y las adversidades.",
                genre: "Romance",
                rating: 4.8,
                totalRatings: 1800,
                chapters: 6
            },
            {
                id: 6,
                title: "Ficciones",
                author: "Jorge Luis Borges",
                narrator: "Héctor Alterio",
                duration: "8h 45m",
                durationMinutes: 525,
                description: "Una colección de cuentos que exploran los laberintos de la mente humana y los misterios del universo.",
                genre: "Ficción Filosófica",
                rating: 4.9,
                totalRatings: 950,
                chapters: 17
            }
        ];

        
        const Utils = {
            formatTime: (minutes) => {
                const hours = Math.floor(minutes / 60);
                const mins = minutes % 60;
                return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
            },

            formatPlayTime: (seconds) => {
                const hours = Math.floor(seconds / 3600);
                const minutes = Math.floor((seconds % 3600) / 60);
                const secs = Math.floor(seconds % 60);
                
                if (hours > 0) {
                    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                }
                return `${minutes}:${secs.toString().padStart(2, '0')}`;
            },

            validateEmail: (email) => {
                const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return regex.test(email);
            },

            validatePassword: (password) => {
                return password.length >= 8 && 
                       /[A-Z]/.test(password) && 
                       /[a-z]/.test(password) && 
                       /\d/.test(password);
            },

            escapeHtml: (text) => {
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }
        };

       
        const AccessibilityManager = {
            announceToScreenReader: (message, priority = 'polite') => {
                const announcement = document.createElement('div');
                announcement.setAttribute('aria-live', priority);
                announcement.setAttribute('aria-atomic', 'true');
                announcement.className = 'sr-only';
                announcement.textContent = message;
                
                document.body.appendChild(announcement);
                
                setTimeout(() => {
                    if (document.body.contains(announcement)) {
                        document.body.removeChild(announcement);
                    }
                }, 1000);
            }
        };

        
        const NotificationManager = {
            showMessage: (message, type = 'info') => {
                const messagesContainer = document.getElementById('messages');
                if (!messagesContainer) return;
                
                const messageDiv = document.createElement('div');
                messageDiv.className = `message ${type}`;
                messageDiv.innerHTML = `
                    <span>${Utils.escapeHtml(message)}</span>
                    <button onclick="this.parentElement.remove()" class="message-close" aria-label="Cerrar mensaje">×</button>
                `;
                
                messagesContainer.appendChild(messageDiv);
                
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 5000);
                
                if (type === 'success' || type === 'error') {
                    AccessibilityManager.announceToScreenReader(message, 'assertive');
                }
            }
        };

        
        const ModalManager = {
            show: (title, content, confirmCallback = null, confirmText = 'Aceptar') => {
                const modal = document.getElementById('modal');
                const modalTitle = document.getElementById('modal-title');
                const modalBody = document.getElementById('modal-body');
                const modalConfirm = document.getElementById('modal-confirm');
                
                modalTitle.textContent = title;
                modalBody.innerHTML = content;
                modalConfirm.textContent = confirmText;
                
                if (confirmCallback) {
                    modalConfirm.onclick = confirmCallback;
                } else {
                    modalConfirm.onclick = ModalManager.close;
                }
                
                modal.style.display = 'flex';
                modal.setAttribute('aria-hidden', 'false');
            },

            close: () => {
                const modal = document.getElementById('modal');
                modal.style.display = 'none';
                modal.setAttribute('aria-hidden', 'true');
            }
        };

       
        function login(event) {
            event.preventDefault();
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            
            let hasErrors = false;
            
            clearFieldErrors(['email', 'password']);
            
            if (!email) {
                showFieldError('email', 'El email es requerido');
                hasErrors = true;
            } else if (!Utils.validateEmail(email)) {
                showFieldError('email', 'Formato de email inválido');
                hasErrors = true;
            }
            
            if (!password) {
                showFieldError('password', 'La contraseña es requerida');
                hasErrors = true;
            }
            
            if (hasErrors) {
                AccessibilityManager.announceToScreenReader('Por favor, corrija los errores en el formulario', 'assertive');
                return;
            }
            
            AppState.currentUser = { 
                email: email, 
                name: email.split('@')[0] 
            };
            
            NotificationManager.showMessage('Inicio de sesión exitoso. Bienvenido a AudioLibre.', 'success');
            
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('register-form').style.display = 'none';
            document.getElementById('main-app').style.display = 'block';
            
            loadAudiobooks();
            loadUserSettings();
            
            AccessibilityManager.announceToScreenReader('Has iniciado sesión correctamente. Ahora puedes explorar y escuchar audiolibros.');
        }

        function register(event) {
            event.preventDefault();
            
            const name = document.getElementById('reg-name').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-confirm').value;
            const acceptTerms = document.getElementById('accept-terms').checked;
            
            let hasErrors = false;
            
          
            clearFieldErrors(['reg-name', 'reg-email', 'reg-password', 'reg-confirm', 'accept-terms']);
            
            if (!name || name.length < 2) {
                showFieldError('reg-name', 'El nombre debe tener al menos 2 caracteres');
                hasErrors = true;
            }
            
            if (!email) {
                showFieldError('reg-email', 'El email es requerido');
                hasErrors = true;
            } else if (!Utils.validateEmail(email)) {
                showFieldError('reg-email', 'Formato de email inválido');
                hasErrors = true;
            }
            
            if (!password) {
                showFieldError('reg-password', 'La contraseña es requerida');
                hasErrors = true;
            } else if (!Utils.validatePassword(password)) {
                showFieldError('reg-password', 'La contraseña debe tener al menos 8 caracteres, incluyendo mayúsculas, minúsculas y números');
                hasErrors = true;
            }
            
            if (password !== confirmPassword) {
                showFieldError('reg-confirm', 'Las contraseñas no coinciden');
                hasErrors = true;
            }
            
            if (!acceptTerms) {
                showFieldError('accept-terms', 'Debe aceptar los términos y condiciones');
                hasErrors = true;
            }
            
            if (hasErrors) {
                AccessibilityManager.announceToScreenReader('Por favor, corrija los errores en el formulario', 'assertive');
                return;
            }
            
            AppState.currentUser = { 
                email: email, 
                name: name 
            };
            
            NotificationManager.showMessage('Cuenta creada exitosamente. Bienvenido a AudioLibre.', 'success');
            
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('register-form').style.display = 'none';
            document.getElementById('main-app').style.display = 'block';
            
            loadAudiobooks();
            AccessibilityManager.announceToScreenReader('Tu cuenta ha sido creada correctamente. Ahora puedes explorar nuestra biblioteca de audiolibros.');
        }

        function showRegister() {
            document.getElementById('login-form').style.display = 'none';
            document.getElementById('register-form').style.display = 'block';
            document.getElementById('reg-name').focus();
        }

        function showLogin() {
            document.getElementById('register-form').style.display = 'none';
            document.getElementById('login-form').style.display = 'block';
            document.getElementById('email').focus();
        }

        function logout() {
            if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
                AppState.currentUser = null;
                AppState.currentAudiobook = null;
                AppState.userLibrary = [];
                
                document.getElementById('login-form').style.display = 'block';
                document.getElementById('main-app').style.display = 'none';
                document.getElementById('player').classList.remove('active');
                
                showSection('home');
                NotificationManager.showMessage('Sesión cerrada correctamente.', 'info');
                
                document.querySelectorAll('form').forEach(form => form.reset());
                document.getElementById('email').focus();
            }
        }

        function showFieldError(fieldName, message) {
            const field = document.getElementById(fieldName);
            const errorElement = document.getElementById(fieldName.replace('reg-', '') + '-error');
            
            if (field && errorElement) {
                field.classList.add('error');
                field.parentElement.classList.add('error');
                errorElement.textContent = message;
                errorElement.style.display = 'block';
            }
        }

        function clearFieldErrors(fields) {
            fields.forEach(fieldName => {
                const field = document.getElementById(fieldName);
                const errorElement = document.getElementById(fieldName.replace('reg-', '') + '-error');
                
                if (field) {
                    field.classList.remove('error');
                    field.parentElement.classList.remove('error');
                }
                
                if (errorElement) {
                    errorElement.textContent = '';
                    errorElement.style.display = 'none';
                }
            });
        }

        function showSection(sectionName) {
            document.querySelectorAll('.section').forEach(section => {
                section.classList.remove('active');
            });
            
            const targetSection = document.getElementById(sectionName);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            document.querySelectorAll('.nav-links a').forEach(link => {
                link.removeAttribute('aria-current');
            });
            
            const currentLink = document.getElementById(`nav-${sectionName}`);
            if (currentLink) {
                currentLink.setAttribute('aria-current', 'page');
            }
            
           
            if (sectionName === 'library') {
                loadLibrary();
            }
            
            AccessibilityManager.announceToScreenReader(`Navegando a ${sectionName}`);
        }

        function loadAudiobooks() {
            showLoading(true);
            
            setTimeout(() => {
                displayAudiobooks(audiobooksDatabase);
                showLoading(false);
            }, 500);
        }

        function displayAudiobooks(books) {
            const container = document.getElementById('audiobooks');
            container.innerHTML = '';
            
            if (books.length === 0) {
                container.innerHTML = `
                    <div class="message info">
                        <p>No se encontraron audiolibros.</p>
                    </div>
                `;
                return;
            }
            
            books.forEach(book => {
                const bookElement = createAudiobookCard(book);
                container.appendChild(bookElement);
            });
        }

        function createAudiobookCard(book) {
            const card = document.createElement('div');
            card.className = 'audiobook-card';
            card.tabIndex = 0;
            
            const isInLibrary = AppState.userLibrary.some(b => b.id === book.id);
            
            card.innerHTML = `
                <h3>${Utils.escapeHtml(book.title)}</h3>
                <div class="audiobook-info">
                    <p><strong>Autor:</strong> ${Utils.escapeHtml(book.author)}</p>
                    <p><strong>Narrador:</strong> ${Utils.escapeHtml(book.narrator)}</p>
                    <p><strong>Duración:</strong> ${book.duration}</p>
                    <p><strong>Género:</strong> ${book.genre}</p>
                    <p><strong>Calificación:</strong> ${book.rating}/5 (${book.totalRatings} reseñas)</p>
                    <p><strong>Capítulos:</strong> ${book.chapters}</p>
                    <p class="description">${Utils.escapeHtml(book.description)}</p>
                </div>
                <div class="audiobook-actions">
                    <button class="btn btn-primary" onclick="playAudiobook(${book.id})" 
                            aria-label="Reproducir ${Utils.escapeHtml(book.title)}">
                        ▶️ Reproducir
                    </button>
                    ${!isInLibrary ? `
                        <button class="btn btn-success" onclick="addToLibrary(${book.id})" 
                                aria-label="Agregar ${Utils.escapeHtml(book.title)} a mi biblioteca">
                            📚 Agregar
                        </button>
                    ` : `
                        <button class="btn" style="background: var(--success-color);" disabled>
                            ✅ En Biblioteca
                        </button>
                    `}
                    <button class="btn" style="background: var(--info-color);" 
                            onclick="downloadBook(${book.id})"
                            aria-label="Descargar ${Utils.escapeHtml(book.title)} para escucha sin conexión">
                        ⬇️ Descargar
                    </button>
                </div>
            `;
            
            return card;
        }

        function searchBooks() {
            const query = document.getElementById('search').value.toLowerCase().trim();
            showLoading(true);
            
            setTimeout(() => {
                let results = audiobooksDatabase;
                
                if (query) {
                    results = audiobooksDatabase.filter(book => 
                        book.title.toLowerCase().includes(query) ||
                        book.author.toLowerCase().includes(query) ||
                        book.narrator.toLowerCase().includes(query) ||
                        book.genre.toLowerCase().includes(query) ||
                        book.description.toLowerCase().includes(query)
                    );
                }
                
                displayAudiobooks(results);
                showLoading(false);
                
                const resultCount = results.length;
                const message = resultCount === 0 ? 
                    'No se encontraron audiolibros con esa búsqueda.' : 
                    `Se encontraron ${resultCount} audiolibro${resultCount !== 1 ? 's' : ''}.`;
                
                const infoElement = document.getElementById('search-results-info');
                if (infoElement) {
                    infoElement.textContent = message;
                    infoElement.style.display = 'block';
                }
                
                AccessibilityManager.announceToScreenReader(message);
                
                const title = document.getElementById('audiobooks-title');
                if (title) {
                    title.textContent = query ? 'Resultados de Búsqueda' : 'Audiolibros Destacados';
                }
            }, 800);
        }

        function playAudiobook(bookId) {
            const book = audiobooksDatabase.find(b => b.id === bookId) || 
                        AppState.userLibrary.find(b => b.id === bookId);
            if (!book) return;
            
            AppState.currentAudiobook = book;
            
            document.getElementById('player-title').textContent = book.title;
            document.getElementById('player-author').textContent = `${book.author} • Narrado por ${book.narrator}`;
            
            const player = document.getElementById('player');
            player.classList.add('active');
            player.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            
            document.getElementById('total-time').textContent = book.duration;
            
            if (AppState.userSettings.autoplay) {
                setTimeout(() => togglePlay(), 500);
            }
            
            const libraryBook = AppState.userLibrary.find(b => b.id === bookId);
            if (libraryBook) {
                libraryBook.status = 'listening';
            }
            
            NotificationManager.showMessage(`Cargando "${book.title}". Use los controles del reproductor para escuchar.`, 'info');
            AccessibilityManager.announceToScreenReader(`Reproductor cargado con ${book.title}. ${AppState.userSettings.autoplay ? 'Reproduciendo automáticamente.' : 'Presione el botón reproducir para comenzar.'}`);
        }

        function addToLibrary(bookId) {
            const book = audiobooksDatabase.find(b => b.id === bookId);
            if (!book) return;
            
            if (AppState.userLibrary.some(b => b.id === bookId)) {
                NotificationManager.showMessage('Este audiolibro ya está en tu biblioteca.', 'info');
                return;
            }
            
            const libraryBook = {
                ...book,
                addedDate: new Date(),
                status: 'pending',
                progress: 0,
                lastPosition: 0,
                isFavorite: false,
                isDownloaded: false
            };
            
            AppState.userLibrary.push(libraryBook);
            
            NotificationManager.showMessage(`"${book.title}" agregado a tu biblioteca.`, 'success');
            AccessibilityManager.announceToScreenReader(`${book.title} ha sido agregado a tu biblioteca personal.`);
            
            if (document.getElementById('library').classList.contains('active')) {
                loadLibrary();
            }
            
            displayAudiobooks(audiobooksDatabase);
        }

        function downloadBook(bookId) {
            const book = audiobooksDatabase.find(b => b.id === bookId);
            if (!book) return;
            
            NotificationManager.showMessage(`Iniciando descarga de "${book.title}". Esto puede tomar varios minutos.`, 'info');
            
            let progress = 0;
            const downloadInterval = setInterval(() => {
                progress += Math.random() * 15 + 5;
                
                if (progress <= 100) {
                    NotificationManager.showMessage(`Descargando "${book.title}": ${Math.min(100, Math.floor(progress))}%`, 'info');
                }
                
                if (progress >= 100) {
                    clearInterval(downloadInterval);
                    NotificationManager.showMessage(`"${book.title}" descargado exitosamente. Disponible sin conexión.`, 'success');
                    
                    const libraryBook = AppState.userLibrary.find(b => b.id === bookId);
                    if (libraryBook) {
                        libraryBook.isDownloaded = true;
                    }
                    
                    AccessibilityManager.announceToScreenReader(`Descarga completada. ${book.title} ahora está disponible para escuchar sin conexión.`);
                }
            }, 800);
        }

        function loadLibrary() {
            const container = document.getElementById('library-content');
            container.innerHTML = '';
            
            if (AppState.userLibrary.length === 0) {
                container.innerHTML = `
                    <div class="message info">
                        <h3>Tu biblioteca está vacía</h3>
                        <p>Explora nuestro catálogo y agrega audiolibros a tu biblioteca personal.</p>
                        <button class="btn btn-primary" onclick="showSection('home')">Explorar Audiolibros</button>
                    </div>
                `;
                return;
            }
            
            AppState.userLibrary.forEach(book => {
                const bookElement = createLibraryCard(book);
                container.appendChild(bookElement);
            });
        }

        function createLibraryCard(book) {
            const card = document.createElement('div');
            card.className = 'audiobook-card';
            card.tabIndex = 0;
            
            const statusText = {
                'pending': 'Sin empezar',
                'listening': 'Escuchando',
                'completed': 'Completado'
            };
            
            const progressPercent = Math.floor(book.progress);
            
            card.innerHTML = `
                <h3>${Utils.escapeHtml(book.title)}</h3>
                <div class="audiobook-info">
                    <p><strong>Autor:</strong> ${Utils.escapeHtml(book.author)}</p>
                    <p><strong>Estado:</strong> ${statusText[book.status]}</p>
                    <p><strong>Progreso:</strong> ${progressPercent}%</p>
                    ${progressPercent > 0 ? `
                        <div class="progress-container" style="margin: 0.5rem 0;">
                            <div class="progress-bar" style="width: ${progressPercent}%"></div>
                        </div>
                    ` : ''}
                    <p><strong>Agregado:</strong> ${book.addedDate.toLocaleDateString()}</p>
                    ${book.isDownloaded ? '<p><strong>✅ Descargado</strong></p>' : ''}
                    ${book.isFavorite ? '<p><strong>⭐ Favorito</strong></p>' : ''}
                </div>
                <div class="audiobook-actions">
                    <button class="btn btn-primary" onclick="playAudiobook(${book.id})" 
                            aria-label="Reproducir ${Utils.escapeHtml(book.title)}">
                        ▶️ ${book.status === 'pending' ? 'Comenzar' : 'Continuar'}
                    </button>
                    <button class="btn ${book.isFavorite ? 'btn-danger' : 'btn-warning'}" 
                            onclick="toggleFavorite(${book.id})" 
                            aria-label="${book.isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}">
                        ${book.isFavorite ? '💔 Quitar Favorito' : '⭐ Favorito'}
                    </button>
                    <button class="btn btn-secondary" onclick="removeFromLibrary(${book.id})"
                            aria-label="Eliminar ${Utils.escapeHtml(book.title)} de biblioteca">
                        🗑️ Eliminar
                    </button>
                </div>
            `;
            
            return card;
        }

        function toggleFavorite(bookId) {
            const book = AppState.userLibrary.find(b => b.id === bookId);
            if (!book) return;
            
            book.isFavorite = !book.isFavorite;
            const action = book.isFavorite ? 'agregado a' : 'eliminado de';
            NotificationManager.showMessage(`"${book.title}" ${action} favoritos.`, 'success');
            
            loadLibrary();
        }

        function removeFromLibrary(bookId) {
            const book = AppState.userLibrary.find(b => b.id === bookId);
            if (!book) return;
            
            if (confirm(`¿Estás seguro de que quieres eliminar "${book.title}" de tu biblioteca?`)) {
                AppState.userLibrary = AppState.userLibrary.filter(b => b.id !== bookId);
                NotificationManager.showMessage(`"${book.title}" eliminado de tu biblioteca.`, 'info');
                loadLibrary();
            }
        }


        let progressInterval = null;

        function togglePlay() {
            if (!AppState.currentAudiobook) return;
            
            AppState.isPlaying = !AppState.isPlaying;
            const playPauseBtn = document.getElementById('play-pause-btn');
            
            if (AppState.isPlaying) {
                playPauseBtn.innerHTML = '⏸️';
                playPauseBtn.setAttribute('aria-label', 'Pausar');
                NotificationManager.showMessage('Reproduciendo...', 'info');
                startProgress();
                AccessibilityManager.announceToScreenReader('Reproducción iniciada');
            } else {
                playPauseBtn.innerHTML = '▶️';
                playPauseBtn.setAttribute('aria-label', 'Reproducir');
                NotificationManager.showMessage('Pausado', 'info');
                stopProgress();
                AccessibilityManager.announceToScreenReader('Reproducción pausada');
            }
        }

        function rewind() {
            if (!AppState.currentAudiobook) return;
            
            AppState.currentTime = Math.max(0, AppState.currentTime - AppState.skipTime);
            updateTimeDisplay();
            updateProgress();
            
            NotificationManager.showMessage(`Retrocediendo ${AppState.skipTime} segundos`, 'info');
            AccessibilityManager.announceToScreenReader(`Retrocedido ${AppState.skipTime} segundos`);
        }

        function forward() {
            if (!AppState.currentAudiobook) return;
            
            const maxTime = AppState.currentAudiobook.durationMinutes * 60;
            AppState.currentTime = Math.min(maxTime, AppState.currentTime + AppState.skipTime);
            updateTimeDisplay();
            updateProgress();
            
            NotificationManager.showMessage(`Avanzando ${AppState.skipTime} segundos`, 'info');
            AccessibilityManager.announceToScreenReader(`Avanzado ${AppState.skipTime} segundos`);
        }

        function toggleSpeed() {
            const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
            const currentIndex = speeds.indexOf(AppState.playbackSpeed);
            AppState.playbackSpeed = speeds[(currentIndex + 1) % speeds.length];
            
            const speedBtn = document.getElementById('speed-btn');
            speedBtn.textContent = `${AppState.playbackSpeed}x`;
            speedBtn.setAttribute('aria-label', `Velocidad: ${AppState.playbackSpeed}x`);
            
            NotificationManager.showMessage(`Velocidad cambiada a ${AppState.playbackSpeed}x`, 'info');
            AccessibilityManager.announceToScreenReader(`Velocidad de reproducción: ${AppState.playbackSpeed}x`);
        }

        function startProgress() {
            if (progressInterval) {
                clearInterval(progressInterval);
            }
            
            progressInterval = setInterval(() => {
                if (AppState.isPlaying && AppState.currentAudiobook) {
                    AppState.currentTime += AppState.playbackSpeed;
                    
                    const maxTime = AppState.currentAudiobook.durationMinutes * 60;
                    if (AppState.currentTime >= maxTime) {
                        onEnded();
                        return;
                    }
                    
                    updateTimeDisplay();
                    updateProgress();
                }
            }, 1000);
        }

        function stopProgress() {
            if (progressInterval) {
                clearInterval(progressInterval);
                progressInterval = null;
            }
        }

        function updateTimeDisplay() {
            const currentTimeElement = document.getElementById('current-time');
            const totalTimeElement = document.getElementById('total-time');
            
            if (currentTimeElement) {
                currentTimeElement.textContent = Utils.formatPlayTime(AppState.currentTime);
            }
            
            if (totalTimeElement && AppState.currentAudiobook) {
                totalTimeElement.textContent = AppState.currentAudiobook.duration;
            }
        }

        function updateProgress() {
            if (!AppState.currentAudiobook) return;
            
            const totalSeconds = AppState.currentAudiobook.durationMinutes * 60;
            const progress = (AppState.currentTime / totalSeconds) * 100;
            
            const progressBar = document.getElementById('progress-bar');
            const progressContainer = document.querySelector('.progress-container');
            
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
            
            if (progressContainer) {
                progressContainer.setAttribute('aria-valuenow', Math.floor(progress));
            }
        }

        function onEnded() {
            AppState.isPlaying = false;
            const playPauseBtn = document.getElementById('play-pause-btn');
            playPauseBtn.innerHTML = '▶️';
            playPauseBtn.setAttribute('aria-label', 'Reproducir');
            
            stopProgress();
            
            const libraryBook = AppState.userLibrary.find(b => b.id === AppState.currentAudiobook.id);
            if (libraryBook) {
                libraryBook.status = 'completed';
                libraryBook.progress = 100;
                NotificationManager.showMessage('¡Audiolibro completado! Felicitaciones.', 'success');
                AccessibilityManager.announceToScreenReader('Has completado este audiolibro. ¡Felicitaciones!');
            }
        }

        function updateSettings() {
            AppState.userSettings.playbackSpeed = parseFloat(document.getElementById('playback-speed').value);
            AppState.userSettings.skipTime = parseInt(document.getElementById('skip-time').value);
            AppState.userSettings.autoplay = document.getElementById('autoplay').checked;
            AppState.userSettings.notifications = document.getElementById('notifications').checked;
            
            AppState.skipTime = AppState.userSettings.skipTime;
            AppState.playbackSpeed = AppState.userSettings.playbackSpeed;
            
            if (AppState.currentAudiobook) {
                const speedBtn = document.getElementById('speed-btn');
                speedBtn.textContent = `${AppState.playbackSpeed}x`;
                speedBtn.setAttribute('aria-label', `Velocidad: ${AppState.playbackSpeed}x`);
            }
        }

        function saveSettings() {
            updateSettings();
            NotificationManager.showMessage('Configuración guardada exitosamente.', 'success');
            AccessibilityManager.announceToScreenReader('Tu configuración ha sido guardada.');
        }

        function loadUserSettings() {
            document.getElementById('playback-speed').value = AppState.userSettings.playbackSpeed;
            document.getElementById('skip-time').value = AppState.userSettings.skipTime;
            document.getElementById('autoplay').checked = AppState.userSettings.autoplay;
            document.getElementById('notifications').checked = AppState.userSettings.notifications;
            
            AppState.skipTime = AppState.userSettings.skipTime;
            AppState.playbackSpeed = AppState.userSettings.playbackSpeed;
        }

        function showLoading(show) {
            const loading = document.getElementById('loading');
            if (loading) {
                loading.style.display = show ? 'block' : 'none';
                if (show) {
                    AccessibilityManager.announceToScreenReader('Cargando contenido...');
                }
            }
        }

        function closeModal() {
            ModalManager.close();
        }

        function closePlayer() {
            if (AppState.isPlaying) {            
                AppState.isPlaying = false;
                stopProgress();
            }
            
            const player = document.getElementById('player');
            player.classList.remove('active');
            

            AppState.currentAudiobook = null;
            AppState.currentTime = 0;
            
            const playPauseBtn = document.getElementById('play-pause-btn');
            playPauseBtn.innerHTML = '▶️';
            playPauseBtn.setAttribute('aria-label', 'Reproducir');
            
            NotificationManager.showMessage('Reproductor cerrado', 'info');
            AccessibilityManager.announceToScreenReader('Reproductor cerrado');
        }


        document.addEventListener('DOMContentLoaded', function() {
            const emailField = document.getElementById('email');
            if (emailField) {
                emailField.focus();
            }
            
            const searchInput = document.getElementById('search');
            if (searchInput) {
                searchInput.addEventListener('input', function() {
                    const query = searchInput.value.trim();
                    if (query.length > 2) {
                        setTimeout(searchBooks, 300);
                    } else if (query.length === 0) {
                        loadAudiobooks();
                    }
                });
            }
            
            const modal = document.getElementById('modal');
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        closeModal();
                    }
                });
            }
            
            const progressContainer = document.querySelector('.progress-container');
            if (progressContainer) {
                progressContainer.addEventListener('click', (e) => {
                    if (AppState.currentAudiobook) {
                        const rect = progressContainer.getBoundingClientRect();
                        const percent = (e.clientX - rect.left) / rect.width;
                        const newTime = percent * (AppState.currentAudiobook.durationMinutes * 60);
                        AppState.currentTime = newTime;
                        updateTimeDisplay();
                        updateProgress();
                    }
                });
            }
            
            setTimeout(() => {
                AccessibilityManager.announceToScreenReader(
                    'Bienvenido a AudioLibre, tu plataforma de audiolibros accesible. ' +
                    'Para navegar use la tecla Tab. ' +
                    'Durante la reproducción use espacio para pausar, flechas para navegar.'
                );
            }, 2000);
        });

        document.addEventListener('keydown', function(event) {
            if (event.target.tagName === 'INPUT' || 
                event.target.tagName === 'SELECT' || 
                event.target.tagName === 'TEXTAREA') {
                return;
            }

            switch (event.key) {
                case ' ':
                    if (AppState.currentAudiobook) {
                        event.preventDefault();
                        togglePlay();
                    }
                    break;
                    
                case 'ArrowLeft':
                    if (AppState.currentAudiobook) {
                        event.preventDefault();
                        rewind();
                    }
                    break;
                    
                case 'ArrowRight':
                    if (AppState.currentAudiobook) {
                        event.preventDefault();
                        forward();
                    }
                    break;
                    
                case 'ArrowUp':
                    if (AppState.currentAudiobook && !event.shiftKey) {
                        event.preventDefault();
                        toggleSpeed();
                    }
                    break;
                    
                case '/':
                    if (document.getElementById('main-app').style.display !== 'none') {
                        event.preventDefault();
                        const searchInput = document.getElementById('search');
                        if (searchInput) {
                            searchInput.focus();
                            searchInput.select();
                        }
                    }
                    break;
                    
                case 'Escape':
                    if (document.getElementById('modal').style.display === 'flex') {
                        closeModal();
                    } else if (AppState.currentAudiobook) {                   
                        closePlayer();
                    }
                    break;
            }
        });

        console.log('AudioLibre cargado exitosamente');
   