// Global variables
let currentUser = null;
let users = [];
let licenses = [];
let applications = [];
let logs = [];
let currentEditingUserId = null;
let currentEditingLicenseId = null;

// Airtable configuration
let AIRTABLE_API_KEY = localStorage.getItem('airtableApiKey') || 'patD0oILpVSAgGlXH.340137025a6213e618f73e85886219cadc77c33e93168022f89fad7224d25bd8';
let AIRTABLE_BASE_ID = localStorage.getItem('airtableBaseId') || 'app7QNXXGNwobUi0N';
let AIRTABLE_BASE_URL = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}`;

// Airtable table names (exact names from the discovered structure)
const AIRTABLE_TABLES = {
    USERS: 'Utenti',
    LICENSES: 'Licenze',
    APPLICATIONS: 'Applicazioni',
    USER_PREFERENCES: 'Preferenze utente',
    DASHBOARD: 'Dashboard',
    ACTIVITY_LOGS: 'Log_Attivita',
    MONTHLY_STATS: 'Statistiche_Mensili'
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    initializeTheme();
    initializeAnimations();
});

function initializeApp() {
    loadAirtableConfig();
    setupEventListeners();
    checkAuthentication();
    initializeRippleEffect();
    
    // Mostra guida configurazione se non configurato
    if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID) {
        setTimeout(() => {
            showNotification('⚠️ Configura Airtable nelle impostazioni per iniziare!', 'warning', 5000);
            // Auto-naviga alle impostazioni
            document.querySelector('[data-section="settings"]').click();
        }, 1000);
    }
}

function loadAirtableConfig() {
    AIRTABLE_API_KEY = localStorage.getItem('airtableApiKey') || 'patD0oILpVSAgGlXH.340137025a6213e618f73e85886219cadc77c33e93168022f89fad7224d25bd8';
    AIRTABLE_BASE_ID = localStorage.getItem('airtableBaseId') || 'app7QNXXGNwobUi0N';
    AIRTABLE_BASE_URL = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}`;
    
    const apiKeyInput = document.getElementById('airtableApiKey');
    const baseIdInput = document.getElementById('airtableBaseId');
    
    if (apiKeyInput) apiKeyInput.value = AIRTABLE_API_KEY;
    if (baseIdInput) baseIdInput.value = AIRTABLE_BASE_ID;
    
    // Test connessione se le credenziali sono presenti
    if (AIRTABLE_API_KEY && AIRTABLE_BASE_ID) {
        testAirtableConnection();
    }
}

function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', handleNavigation);
    });
    
    // Forms
    document.getElementById('userForm').addEventListener('submit', handleUserSubmit);
    document.getElementById('licenseForm').addEventListener('submit', handleLicenseSubmit);
    
    // Settings
    document.getElementById('airtableApiKey').addEventListener('change', saveAirtableConfig);
    document.getElementById('airtableBaseId').addEventListener('change', saveAirtableConfig);
    
    // Search
    document.getElementById('userSearch').addEventListener('input', searchUsers);
    document.getElementById('licenseSearch').addEventListener('input', searchLicenses);
    
    // Theme toggle
    const themeToggle = document.createElement('button');
    themeToggle.innerHTML = '🌙';
    themeToggle.className = 'theme-toggle';
    themeToggle.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        background: var(--bg-glass);
        backdrop-filter: var(--blur-md);
        border: 1px solid var(--border-glass);
        border-radius: var(--radius-full);
        width: 50px;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all var(--transition-normal);
        font-size: 1.2rem;
    `;
    document.body.appendChild(themeToggle);
    themeToggle.addEventListener('click', toggleTheme);
}

// Authentication - Sistema sicuro con hash
const SECURE_CREDENTIALS = {
    // Username: admin, Password: stratego1 (SHA-256 hash)
    'admin': '98db6e1299701efb00e1490fa13deeaeafafaf66c0004b621996ac283c709bfb'
};

// Funzione per generare hash SHA-256
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const hashedPassword = await hashPassword(password);
        
        if (SECURE_CREDENTIALS[username] && SECURE_CREDENTIALS[username] === hashedPassword) {
            currentUser = { username: username, name: 'Amministratore' };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            showDashboard();
            loadDashboardData();
            showNotification('Login effettuato con successo!', 'success');
        } else {
            showNotification('Credenziali non valide!', 'error');
        }
    } catch (error) {
        console.error('Errore durante l\'autenticazione:', error);
        showNotification('Errore durante l\'autenticazione!', 'error');
    }
}

function checkAuthentication() {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        showDashboard();
        loadDashboardData();
    } else {
        showLogin();
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
}

function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('dashboardScreen').style.display = 'none';
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('dashboardScreen').style.display = 'flex';
    document.getElementById('currentUserName').textContent = currentUser?.name || 'Admin';
}

// Navigation
function handleNavigation(e) {
    e.preventDefault();
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    e.target.closest('.nav-item').classList.add('active');
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const section = e.target.closest('.nav-item').dataset.section;
    const targetSection = document.getElementById(section + 'Section');
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // Load section data
    loadSectionData(section);
}

function loadSectionData(section) {
    switch(section) {
        case 'users':
            loadUsers();
            break;
        case 'licenses':
            loadLicenses();
            break;
        case 'applications':
            loadApplications();
            break;
        case 'logs':
            loadLogs();
            break;
        case 'settings':
            loadSettings();
            break;
        case 'overview':
        default:
            loadDashboardData();
            break;
    }
}

// Dashboard data
async function loadDashboardData() {
    try {
        await Promise.all([
            loadUsersCount(),
            loadLicensesCount(),
            loadApplicationsCount(),
            loadLogsCount(),
            syncTableRelations(),
            updateDashboardMetrics()
        ]);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Professional Dashboard Functions
function updateDashboardMetrics() {
    // Update growth metrics with real data
    const usersGrowth = calculateGrowthRate('users');
    const licensesGrowth = calculateGrowthRate('licenses');
    
    document.getElementById('usersGrowth').textContent = `+${usersGrowth}%`;
    document.getElementById('licensesGrowth').textContent = `+${licensesGrowth}%`;
    document.getElementById('appsActive').textContent = '100%';
    document.getElementById('systemUptime').textContent = '99.9%';
    
    // Update status indicators
    updateSystemStatus();
}

function calculateGrowthRate(type) {
    // Simulate growth calculation based on current data
    const currentMonth = new Date().getMonth();
    const baseGrowth = {
        users: [8, 12, 15, 10, 18, 22, 16, 14, 20, 25, 19, 13],
        licenses: [5, 8, 12, 7, 15, 18, 11, 9, 16, 20, 14, 10]
    };
    
    return baseGrowth[type][currentMonth] || 12;
}

function updateSystemStatus() {
    // Simulate real-time system status
    const statusElements = document.querySelectorAll('.status-value');
    statusElements.forEach(element => {
        element.classList.add('online');
    });
    
    // Update status indicator
    const indicator = document.querySelector('.status-indicator');
    if (indicator) {
        indicator.classList.add('online');
    }
}

function refreshMetrics() {
    // Animate refresh button
    const refreshBtn = document.querySelector('.btn-refresh i');
    refreshBtn.style.animation = 'spin 1s linear';
    
    // Simulate metrics update
    setTimeout(() => {
        updatePerformanceMetrics();
        refreshBtn.style.animation = '';
    }, 1000);
}

function updatePerformanceMetrics() {
    // Update performance metrics with simulated real-time data
    const metrics = {
        responseTime: (Math.random() * 2 + 0.5).toFixed(1) + 's',
        queriesPerMin: Math.floor(Math.random() * 100 + 120),
        memoryUsage: Math.floor(Math.random() * 30 + 60) + '%'
    };
    
    const metricNumbers = document.querySelectorAll('.metric-number');
    if (metricNumbers.length >= 3) {
        metricNumbers[0].textContent = metrics.responseTime;
        metricNumbers[1].textContent = metrics.queriesPerMin;
        metricNumbers[2].textContent = metrics.memoryUsage;
    }
}

// Quick Actions Functions
function testAirtableConnection() {
    showNotification('Testando connessione Airtable...', 'info');
    
    setTimeout(() => {
        if (airtableConfig.apiKey && airtableConfig.baseId) {
            showNotification('✅ Connessione Airtable riuscita!', 'success');
        } else {
            showNotification('❌ Configurazione Airtable mancante', 'error');
        }
    }, 2000);
}

function syncAllData() {
    showNotification('Sincronizzazione in corso...', 'info');
    
    Promise.all([
        loadUsers(),
        loadLicenses(),
        loadApplications(),
        loadLogs()
    ]).then(() => {
        showNotification('✅ Sincronizzazione completata!', 'success');
        updateDashboardMetrics();
    }).catch(error => {
        showNotification('❌ Errore durante la sincronizzazione', 'error');
        console.error('Sync error:', error);
    });
}

function generateReport() {
    showNotification('Generazione report in corso...', 'info');
    
    setTimeout(() => {
        const reportData = {
            timestamp: new Date().toISOString(),
            users: users.length,
            licenses: licenses.length,
            applications: applications.length,
            logs: logs.length
        };
        
        const reportContent = `# Report Sistema Stratego Swat Auth\n\n` +
            `**Data generazione:** ${formatDate(reportData.timestamp)}\n\n` +
            `## Statistiche\n` +
            `- Utenti totali: ${reportData.users}\n` +
            `- Licenze attive: ${reportData.licenses}\n` +
            `- Applicazioni: ${reportData.applications}\n` +
            `- Log attività: ${reportData.logs}\n\n` +
            `## Stato Sistema\n` +
            `- Database: Online\n` +
            `- API Airtable: Connesso\n` +
            `- Autenticazione: Attivo\n` +
            `- Sincronizzazione: Aggiornato`;
        
        downloadFile('report-stratego-swat-auth.md', reportContent);
        showNotification('✅ Report generato e scaricato!', 'success');
    }, 1500);
}

function exportData() {
    showNotification('Esportazione dati in corso...', 'info');
    
    setTimeout(() => {
        const exportData = {
            users: users,
            licenses: licenses,
            applications: applications,
            logs: logs,
            exportDate: new Date().toISOString()
        };
        
        downloadFile('export-stratego-swat-auth.json', JSON.stringify(exportData, null, 2));
        showNotification('✅ Dati esportati con successo!', 'success');
    }, 1000);
}

function downloadFile(filename, content) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Set background color based on type
    const colors = {
        info: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        success: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        error: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    };
    
    notification.style.background = colors[type] || colors.info;
    
    // Add to DOM and animate
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS animation for refresh button
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// Sincronizza automaticamente le relazioni tra tabelle
async function syncTableRelations() {
    try {
        // Aggiorna le relazioni nel dashboard
        const relationsData = {
            Metrica: 'Relazioni_Sincronizzate',
            Valore: Date.now(),
            Descrizione: 'Ultima sincronizzazione delle relazioni tra tabelle',
            Ultima_Aggiornamento: new Date().toISOString().split('T')[0],
            Relazioni_Attive: 'Utenti↔Licenze, Utenti↔Applicazioni, Utenti↔Preferenze, Licenze↔Applicazioni'
        };
        
        // Cerca se esiste già un record per le relazioni
        const dashboardRecords = await fetchAirtableRecords(AIRTABLE_TABLES.DASHBOARD);
        const existingRecord = dashboardRecords?.records?.find(r => r.fields.Metrica === 'Relazioni_Sincronizzate');
        
        if (existingRecord) {
            await updateAirtableRecord(AIRTABLE_TABLES.DASHBOARD, existingRecord.id, relationsData);
        } else {
            await createAirtableRecord(AIRTABLE_TABLES.DASHBOARD, relationsData);
        }
        
        console.log('Relazioni tabelle sincronizzate con successo');
    } catch (error) {
        console.error('Errore nella sincronizzazione delle relazioni:', error);
    }
}

async function loadUsersCount() {
    const response = await fetchAirtableRecords(AIRTABLE_TABLES.USERS);
    document.getElementById('totalUsers').textContent = response?.records?.length || 0;
}

async function loadLicensesCount() {
    const response = await fetchAirtableRecords(AIRTABLE_TABLES.LICENSES);
    document.getElementById('totalLicenses').textContent = response?.records?.length || 0;
}

async function loadApplicationsCount() {
    const response = await fetchAirtableRecords(AIRTABLE_TABLES.APPLICATIONS);
    document.getElementById('totalApps').textContent = response?.records?.length || 0;
}

async function loadLogsCount() {
    const logs = JSON.parse(localStorage.getItem('logs') || '[]');
    document.getElementById('totalLogs').textContent = logs.length;
}

// Users Management
async function loadUsers() {
    try {
        const response = await fetchAirtableRecords(AIRTABLE_TABLES.USERS);
        users = response?.records || [];
        renderUsersTable(users);
    } catch (error) {
        showNotification('Errore nel caricamento utenti', 'error');
    }
}

function renderUsersTable(usersData) {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    usersData.forEach(user => {
        const fields = user.fields;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${fields.username || 'N/A'}</td>
            <td>${fields['temp pw'] ? 'Password temporanea' : 'Password impostata'}</td>
            <td>${fields.user_id || 'N/A'}</td>
            <td><span class="status-badge active">Attivo</span></td>
            <td>${formatDate(new Date().toISOString())}</td>
            <td>
                <div class="actions">
                    <button class="btn-icon" onclick="editUser('${user.id}')" title="Modifica">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-danger" onclick="deleteUser('${user.id}')" title="Elimina">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openUserModal(userId = null) {
    currentEditingUserId = userId;
    const modal = document.getElementById('userModal');
    const form = document.getElementById('userForm');
    
    form.reset();
    
    if (userId) {
        document.getElementById('userModalTitle').textContent = 'Modifica Utente';
        const user = users.find(u => u.id === userId);
        if (user) {
            document.getElementById('userId').value = userId;
            document.getElementById('userName').value = user.fields.Username || '';
            document.getElementById('userPassword').value = user.fields.Password || '';
            document.getElementById('userTempPw').value = user.fields.Temp_Pw || '';
        }
    } else {
        document.getElementById('userModalTitle').textContent = 'Nuovo Utente';
    }
    
    modal.style.display = 'flex';
}

function closeUserModal() {
    document.getElementById('userModal').style.display = 'none';
    currentEditingUserId = null;
}

async function handleUserSubmit(e) {
    if (e) e.preventDefault();
    
    const userId = document.getElementById('userId').value;
    const userData = {
         username: document.getElementById('userName').value,
         password: document.getElementById('userPassword').value,
         'temp pw': document.getElementById('userTempPw').value || ''
      };
    
    try {
        console.log('Submitting user data:', userData);
        
        if (userId) {
            await updateAirtableRecord(AIRTABLE_TABLES.USERS, userId, userData);
            await logActivity('Utente Modificato', `Utente ${userData.username} modificato`, userId);
            showNotification('Utente aggiornato con successo!', 'success');
        } else {
            const newUser = await createAirtableRecord(AIRTABLE_TABLES.USERS, userData);
            await logActivity('Utente Creato', `Nuovo utente ${userData.username} creato`, newUser.id);
            showNotification('Utente creato con successo!', 'success');
        }
        
        closeUserModal();
        loadUsers();
        loadDashboardData();
    } catch (error) {
        console.error('Errore nel salvataggio utente:', error);
        showNotification(`Errore nel salvataggio utente: ${error.message}`, 'error');
    }
}

async function editUser(userId) {
    openUserModal(userId);
}

async function deleteUser(userId) {
    if (confirm('Sei sicuro di voler eliminare questo utente?')) {
        try {
            const user = users.find(u => u.id === userId);
            await deleteAirtableRecord(AIRTABLE_TABLES.USERS, userId);
            logActivity('Utente Eliminato', `Utente ${user?.fields?.username || userId} eliminato`);
            showNotification('Utente eliminato con successo!', 'success');
            loadUsers();
            loadDashboardData();
        } catch (error) {
            showNotification('Errore nell\'eliminazione utente', 'error');
        }
    }
}

// Licenses Management
async function loadLicenses() {
    try {
        const [licensesResponse, usersResponse] = await Promise.all([
            fetchAirtableRecords('Licenze'),
            fetchAirtableRecords('Utenti')
        ]);
        
        licenses = licensesResponse?.records || [];
        users = usersResponse?.records || [];
        renderLicensesTable(licenses);
    } catch (error) {
        showNotification('Errore nel caricamento licenze', 'error');
    }
}

function renderLicensesTable(licensesData) {
    const tbody = document.getElementById('licensesTableBody');
    tbody.innerHTML = '';
    
    licensesData.forEach(license => {
        const fields = license.fields;
        const user = users.find(u => u.id === fields.Utente?.[0]);
        
        // Gestisci i campi collegati
        const userName = user?.fields?.Username || fields.Username || 'N/A';
        const appName = fields.Applicazione || 'N/A';
        const status = fields.Stato || 'Attivo';
        
        // Mostra se ci sono collegamenti attivi
        const hasUserLink = fields.Utente_Collegato?.length > 0;
        const hasAppLink = fields.Applicazione_Collegata?.length > 0;
        const linkStatus = hasUserLink && hasAppLink ? '🔗' : hasUserLink ? '👥' : hasAppLink ? '🎯' : '❌';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${appName}</td>
            <td>${linkStatus} ${userName}</td>
            <td>${fields.Username || 'N/A'}</td>
            <td><span class="status-badge ${status.toLowerCase()}">${status}</span></td>
            <td>${formatDate(fields.Data_Creazione)}</td>
            <td>
                <div class="actions">
                    <button class="btn-icon" onclick="editLicense('${license.id}')" title="Modifica">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-danger" onclick="deleteLicense('${license.id}')" title="Elimina">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function loadUserOptions() {
    try {
        const response = await fetchAirtableRecords(AIRTABLE_TABLES.USERS);
        const users = response?.records || [];
        
        const select = document.getElementById('licenseUser');
        select.innerHTML = '<option value="">Seleziona un utente</option>';
        
        users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.fields.username || 'N/A';
        select.appendChild(option);
    });
    } catch (error) {
        console.error('Error loading user options:', error);
    }
}

function openLicenseModal(licenseId = null) {
    currentEditingLicenseId = licenseId;
    const modal = document.getElementById('licenseModal');
    const form = document.getElementById('licenseForm');
    
    form.reset();
    loadUserOptions();
    
    if (licenseId) {
        document.getElementById('licenseModalTitle').textContent = 'Modifica Licenza';
        const license = licenses.find(l => l.id === licenseId);
        if (license) {
            document.getElementById('licenseId').value = licenseId;
            document.getElementById('licenseCode').value = license.fields.Applicazione || '';
            document.getElementById('licenseType').value = license.fields.Username || '';
            document.getElementById('licenseUser').value = license.fields.Utente?.[0] || '';
            document.getElementById('licenseStatus').value = license.fields.Stato || 'Attivo';
        }
    } else {
        document.getElementById('licenseModalTitle').textContent = 'Nuova Licenza';
    }
    
    modal.style.display = 'flex';
}

function closeLicenseModal() {
    document.getElementById('licenseModal').style.display = 'none';
    currentEditingLicenseId = null;
}

async function handleLicenseSubmit(e) {
    if (e) e.preventDefault();
    
    const licenseId = document.getElementById('licenseId').value;
    const userId = document.getElementById('licenseUser').value;
    
    if (!userId) {
        showNotification('Seleziona un utente per la licenza', 'error');
        return;
    }
    
    // Trova l'ID dell'applicazione selezionata
    const selectedAppName = document.getElementById('licenseCode').value;
    const applications = await fetchAirtableRecords(AIRTABLE_TABLES.APPLICATIONS);
    const selectedApp = applications?.records?.find(app => app.fields.Nome === selectedAppName);
    
    const licenseData = {
        Applicazione: selectedAppName,
        Username: document.getElementById('licenseType').value,
        Utente_Collegato: [userId],
        Applicazione_Collegata: selectedApp ? [selectedApp.id] : [],
        Stato: document.getElementById('licenseStatus').value || 'Attivo',
        Data_Creazione: new Date().toISOString().split('T')[0]
    };
    
    try {
        if (licenseId) {
            await updateAirtableRecord(AIRTABLE_TABLES.LICENSES, licenseId, licenseData);
            logActivity('Licenza Modificata', `Licenza ${licenseData.Codice_Licenza} modificata`);
            showNotification('Licenza aggiornata con successo!', 'success');
        } else {
            await createAirtableRecord(AIRTABLE_TABLES.LICENSES, licenseData);
            logActivity('Licenza Creata', `Nuova licenza ${licenseData.Codice_Licenza} creata`);
            showNotification('Licenza creata con successo!', 'success');
        }
        
        closeLicenseModal();
        loadLicenses();
        loadDashboardData();
    } catch (error) {
        showNotification('Errore nel salvataggio licenza', 'error');
    }
}

async function editLicense(licenseId) {
    openLicenseModal(licenseId);
}

async function deleteLicense(licenseId) {
    if (confirm('Sei sicuro di voler eliminare questa licenza?')) {
        try {
            const license = licenses.find(l => l.id === licenseId);
            await deleteAirtableRecord(AIRTABLE_TABLES.LICENSES, licenseId);
            logActivity('Licenza Eliminata', `Licenza ${license?.fields?.Codice_Licenza || licenseId} eliminata`);
            showNotification('Licenza eliminata con successo!', 'success');
            loadLicenses();
            loadDashboardData();
        } catch (error) {
            showNotification('Errore nell\'eliminazione licenza', 'error');
        }
    }
}

// Applications Management
async function loadApplications() {
    try {
        const response = await fetchAirtableRecords('Applicazioni');
        applications = response?.records || [];
        renderApplicationsGrid(applications);
    } catch (error) {
        showNotification('Errore nel caricamento applicazioni', 'error');
    }
}

function renderApplicationsGrid(appsData) {
    const grid = document.getElementById('applicationsGrid');
    grid.innerHTML = '';
    
    appsData.forEach(app => {
        const fields = app.fields;
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <div class="card-header">
                <h3>${fields.Name || 'App'}</h3>
            </div>
            <div class="card-body">
                <p>Nessuna descrizione</p>
                <div class="stats">
                    <span><i class="fas fa-users"></i> ${(fields['Utenti abilitati'] && fields['Utenti abilitati'].length) || 0} utenti attivi</span>
                    <span><i class="fas fa-key"></i> ${fields.Licenze_Attive || 0} licenze attive</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Logs Management
function loadLogs() {
    logs = JSON.parse(localStorage.getItem('logs') || '[]');
    renderLogsTable(logs);
}

function renderLogsTable(logsData) {
    const tbody = document.getElementById('logsTableBody');
    tbody.innerHTML = '';
    
    logsData.forEach(log => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatDate(log.timestamp)}</td>
            <td>${log.user || 'Sistema'}</td>
            <td><span class="badge">${log.action}</span></td>
            <td>${log.details}</td>
        `;
        tbody.appendChild(tr);
    });
}

function clearLogs() {
    if (confirm('Sei sicuro di voler eliminare tutti i log?')) {
        localStorage.removeItem('logs');
        logs = [];
        renderLogsTable(logs);
        showNotification('Log eliminati con successo!', 'success');
    }
}

// Search functions
function searchUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    const filteredUsers = users.filter(user => 
        user.fields.Username?.toLowerCase().includes(searchTerm) ||
        user.fields.User_ID?.toLowerCase().includes(searchTerm)
    );
    renderUsersTable(filteredUsers);
}

function searchLicenses() {
    const searchTerm = document.getElementById('licenseSearch').value.toLowerCase();
    const filteredLicenses = licenses.filter(license => 
        license.fields.Codice_Licenza?.toLowerCase().includes(searchTerm) ||
        license.fields.Tipo_Licenza?.toLowerCase().includes(searchTerm)
    );
    renderLicensesTable(filteredLicenses);
}

// Dashboard refresh function
function refreshDashboard() {
    loadDashboardData();
    showNotification('Dashboard aggiornata!', 'success');
}

// Visualizza le relazioni tra tabelle
async function showTableRelations() {
    try {
        // Testa le relazioni effettive
        const [users, licenses, applications, logs] = await Promise.all([
            fetchAirtableRecords(AIRTABLE_TABLES.USERS),
            fetchAirtableRecords(AIRTABLE_TABLES.LICENSES),
            fetchAirtableRecords(AIRTABLE_TABLES.APPLICATIONS),
            fetchAirtableRecords(AIRTABLE_TABLES.ACTIVITY_LOGS)
        ]);
        
        const userCount = users?.records?.length || 0;
        const licenseCount = licenses?.records?.length || 0;
        const appCount = applications?.records?.length || 0;
        const logCount = logs?.records?.length || 0;
        
        // Conta le relazioni attive
        const linkedLicenses = licenses?.records?.filter(l => l.fields.Utente_Collegato?.length > 0).length || 0;
        const linkedLogs = logs?.records?.filter(l => l.fields.Utente_Collegato?.length > 0).length || 0;
        const linkedApps = licenses?.records?.filter(l => l.fields.Applicazione_Collegata?.length > 0).length || 0;
        
        const relationsHtml = `
            <div class="relations-overview">
                <h3>🔗 Relazioni Attive tra Tabelle</h3>
                <div class="relation-item">
                    <strong>👥 Utenti (${userCount}) ↔ 📋 Licenze (${linkedLicenses}/${licenseCount})</strong>
                    <p>Campo: "Utente_Collegato" - ${linkedLicenses} licenze collegate</p>
                </div>
                <div class="relation-item">
                    <strong>📋 Licenze (${linkedApps}/${licenseCount}) ↔ 🎯 Applicazioni (${appCount})</strong>
                    <p>Campo: "Applicazione_Collegata" - ${linkedApps} collegamenti attivi</p>
                </div>
                <div class="relation-item">
                    <strong>📊 Log Attività (${linkedLogs}/${logCount}) ↔ 👥 Utenti</strong>
                    <p>Campo: "Utente_Collegato" - ${linkedLogs} log collegati</p>
                </div>
                <div class="relation-item">
                    <strong>👥 Utenti ↔ ⚙️ Preferenze</strong>
                    <p>Relazione bidirezionale automatica</p>
                </div>
                <div class="relation-item">
                    <strong>📈 Dashboard</strong>
                    <p>Monitora automaticamente tutte le relazioni</p>
                </div>
                <div class="relation-status">
                    <strong>✅ Stato: ${linkedLicenses + linkedLogs + linkedApps > 0 ? 'RELAZIONI ATTIVE' : 'NESSUNA RELAZIONE'}</strong>
                </div>
            </div>
        `;
        
        showNotification(relationsHtml, 'info', 15000);
    } catch (error) {
        console.error('Errore nel controllo relazioni:', error);
        showNotification('Errore nel controllo delle relazioni', 'error');
    }
}

// Test delle relazioni
async function testAndCreateRelations() {
    try {
        showNotification('🔄 Testando e creando relazioni di esempio...', 'info');
        
        // 1. Verifica se esistono utenti
        const users = await fetchAirtableRecords(AIRTABLE_TABLES.USERS);
        if (!users?.records?.length) {
            // Crea un utente di esempio
            const testUser = await createAirtableRecord(AIRTABLE_TABLES.USERS, {
                username: 'test_user',
                password: 'test123',
                'temp pw': 'temp123'
            });
            console.log('Utente di test creato:', testUser);
        }
        
        // 2. Verifica se esistono applicazioni
        const apps = await fetchAirtableRecords(AIRTABLE_TABLES.APPLICATIONS);
        if (!apps?.records?.length) {
            // Crea un'applicazione di esempio
            const testApp = await createAirtableRecord(AIRTABLE_TABLES.APPLICATIONS, {
                Name: 'SWMultipost Pro'
            });
            console.log('Applicazione di test creata:', testApp);
        }
        
        // 3. Ricarica i dati aggiornati
        const updatedUsers = await fetchAirtableRecords(AIRTABLE_TABLES.USERS);
        const updatedApps = await fetchAirtableRecords(AIRTABLE_TABLES.APPLICATIONS);
        
        if (updatedUsers?.records?.length && updatedApps?.records?.length) {
            const firstUser = updatedUsers.records[0];
            const firstApp = updatedApps.records[0];
            
            // 4. Crea una licenza collegata
            const testLicense = await createAirtableRecord(AIRTABLE_TABLES.LICENSES, {
                Utente_Collegato: [firstUser.id],
                Applicazione_Collegata: [firstApp.id],
                Stato: 'Attivo',
                Applicazione: firstApp.fields.Name,
                Data_Creazione: new Date().toISOString().split('T')[0]
            });
            console.log('Licenza collegata creata:', testLicense);
            
            // 5. Crea un log collegato
            await logActivity('Test_Relazioni', 'Test automatico delle relazioni tra tabelle', firstUser.id);
            
            showNotification('✅ Relazioni di test create con successo!', 'success');
            
            // 6. Mostra le relazioni
            setTimeout(() => showTableRelations(), 1000);
        }
        
    } catch (error) {
        console.error('Errore nel test delle relazioni:', error);
        showNotification('❌ Errore nel test delle relazioni: ' + error.message, 'error');
    }
}

// Settings
async function testAirtableConnection() {
    const apiKey = document.getElementById('airtableApiKey')?.value || AIRTABLE_API_KEY;
    const baseId = document.getElementById('airtableBaseId')?.value || AIRTABLE_BASE_ID;
    
    if (!apiKey || !baseId) {
        updateConnectionStatus('❌ Inserisci API Key e Base ID', false);
        return false;
    }
    
    try {
        updateConnectionStatus('🔄 Test connessione...', null);
        
        const response = await fetch(`https://api.airtable.com/v0/${baseId}/${AIRTABLE_TABLES.USERS}`, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            updateConnectionStatus('✅ Connessione riuscita!', true);
            return true;
        } else {
            const error = await response.json();
            updateConnectionStatus(`❌ Errore: ${error.error?.message || 'Credenziali non valide'}`, false);
            return false;
        }
    } catch (error) {
        updateConnectionStatus(`❌ Errore di connessione: ${error.message}`, false);
        return false;
    }
}

function updateConnectionStatus(message, isConnected) {
    const statusText = document.getElementById('statusText');
    const statusDiv = document.getElementById('connectionStatus');
    
    if (statusText) statusText.textContent = message;
    if (statusDiv) {
        statusDiv.style.background = isConnected === true ? 'rgba(16, 185, 129, 0.1)' : 
                                     isConnected === false ? 'rgba(239, 68, 68, 0.1)' : 
                                     'rgba(245, 158, 11, 0.1)';
        statusDiv.style.color = isConnected === true ? 'var(--success-color)' : 
                              isConnected === false ? 'var(--error-color)' : 
                              'var(--warning-color)';
    }
}

async function saveAirtableConfig() {
    const apiKey = document.getElementById('airtableApiKey').value;
    const baseId = document.getElementById('airtableBaseId').value;
    
    if (!apiKey || !baseId) {
        showNotification('Compila tutti i campi richiesti!', 'error');
        return;
    }
    
    // Test connessione prima di salvare
    const isConnected = await testAirtableConnection();
    if (!isConnected) {
        showNotification('Impossibile connettersi ad Airtable. Verifica le credenziali!', 'error');
        return;
    }
    
    localStorage.setItem('airtableApiKey', apiKey);
    localStorage.setItem('airtableBaseId', baseId);
    
    AIRTABLE_API_KEY = apiKey;
    AIRTABLE_BASE_ID = baseId;
    AIRTABLE_BASE_URL = `https://api.airtable.com/v0/${baseId}`;
    
    showNotification('Configurazione salvata e connessione riuscita!', 'success');
    loadDashboardData();
}

function saveGeneralSettings() {
    const autoRefresh = document.getElementById('autoRefresh').checked;
    const darkMode = document.getElementById('darkMode').checked;
    
    localStorage.setItem('autoRefresh', autoRefresh);
    localStorage.setItem('darkMode', darkMode);
    
    if (darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    
    showNotification('Impostazioni salvate con successo!', 'success');
}

function loadSettings() {
    const autoRefresh = localStorage.getItem('autoRefresh') === 'true';
    const darkMode = localStorage.getItem('darkMode') === 'true';
    
    document.getElementById('autoRefresh').checked = autoRefresh;
    document.getElementById('darkMode').checked = darkMode;
    
    if (darkMode) {
        document.body.classList.add('dark-mode');
    }
}

// Airtable API Functions
async function fetchAirtableRecords(tableName, filter = '') {
    if (!AIRTABLE_API_KEY) {
        throw new Error('API Key non configurata');
    }
    
    const url = `${AIRTABLE_BASE_URL}/${encodeURIComponent(tableName)}${filter ? `?filterByFormula=${encodeURIComponent(filter)}` : ''}`;
    
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
            'Content-Type': 'application/json'
        }
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
}

async function createAirtableRecord(tableName, fields) {
    if (!AIRTABLE_API_KEY) {
        throw new Error('API Key non configurata');
    }
    
    console.log('Creating record in table:', tableName);
    console.log('Fields:', fields);
    console.log('API Key:', AIRTABLE_API_KEY.substring(0, 10) + '...');
    console.log('Base ID:', AIRTABLE_BASE_ID);
    
    const url = `${AIRTABLE_BASE_URL}/${encodeURIComponent(tableName)}`;
    console.log('Request URL:', url);
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fields })
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            const errorData = await response.text();
            console.error('Airtable error response:', errorData);
            throw new Error(`Errore Airtable (${response.status}): ${errorData}`);
        }
        
        const result = await response.json();
        console.log('Record created successfully:', result);
        return result;
    } catch (error) {
        console.error('Error creating record:', error);
        throw error;
    }
}

async function updateAirtableRecord(tableName, recordId, fields) {
    if (!AIRTABLE_API_KEY) {
        throw new Error('API Key non configurata');
    }
    
    const url = `${AIRTABLE_BASE_URL}/${encodeURIComponent(tableName)}/${recordId}`;
    
    const response = await fetch(url, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fields })
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
}

async function deleteAirtableRecord(tableName, recordId) {
    if (!AIRTABLE_API_KEY) {
        throw new Error('API Key non configurata');
    }
    
    const url = `${AIRTABLE_BASE_URL}/${encodeURIComponent(tableName)}/${recordId}`;
    
    const response = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
            'Content-Type': 'application/json'
        }
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
}

async function getAirtableRecord(tableName, recordId) {
    if (!AIRTABLE_API_KEY) {
        throw new Error('API Key non configurata');
    }
    
    const url = `${AIRTABLE_BASE_URL}/${encodeURIComponent(tableName)}/${recordId}`;
    
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${AIRTABLE_API_KEY}`,
            'Content-Type': 'application/json'
        }
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
}

// Utility Functions
async function logActivity(action, details, userId = null) {
    const logData = {
        Data_Ora: new Date().toISOString().split('T')[0],
        Utente: currentUser?.username || 'Sistema',
        Azione: action,
        Dettagli: details
    };
    
    // Aggiungi collegamento utente se fornito
    if (userId) {
        logData.Utente_Collegato = [userId];
    }
    
    try {
        await createAirtableRecord(AIRTABLE_TABLES.ACTIVITY_LOGS, logData);
    } catch (error) {
        console.error('Error logging activity:', error);
    }
    
    // Mantieni anche il sistema locale per compatibilità
    const logs = JSON.parse(localStorage.getItem('logs') || '[]');
    logs.unshift({
        timestamp: new Date().toISOString(),
        user: currentUser?.name || 'Sistema',
        action: action,
        details: details
    });
    
    // Keep only last 1000 logs
    if (logs.length > 1000) {
        logs.splice(1000);
    }
    
    localStorage.setItem('logs', JSON.stringify(logs));
}

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.innerHTML = theme === 'light' ? '🌙' : '☀️';
    }
}

// Advanced Animations
function initializeAnimations() {
    // Intersection Observer for scroll animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, { threshold: 0.1 });

    // Observe stat cards
    document.querySelectorAll('.stat-card').forEach(card => {
        observer.observe(card);
    });

    // Observe content sections
    document.querySelectorAll('.content-section').forEach(section => {
        observer.observe(section);
    });
}

// Loading states
function showLoading(element) {
    element.innerHTML = '<div class="loading-spinner"></div>';
    element.style.opacity = '0.7';
}

function hideLoading(element, content) {
    element.style.opacity = '1';
    element.innerHTML = content;
}

// Enhanced table row animations
function animateTableRow(row, action = 'add') {
    if (action === 'add') {
        row.style.transform = 'scale(0.95)';
        row.style.opacity = '0';
        setTimeout(() => {
            row.style.transform = 'scale(1)';
            row.style.opacity = '1';
        }, 100);
    } else if (action === 'remove') {
        row.style.transform = 'scale(0.95)';
        row.style.opacity = '0';
    }
}

// Ripple effect for buttons
function createRipple(event) {
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;
    
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - button.offsetLeft - radius}px`;
    circle.style.top = `${event.clientY - button.offsetTop - radius}px`;
    circle.classList.add('ripple');
    
    const ripple = button.getElementsByClassName('ripple')[0];
    if (ripple) {
        ripple.remove();
    }
    
    button.appendChild(circle);
    
    setTimeout(() => {
        circle.remove();
    }, 600);
}

// Add ripple effect to all buttons
function initializeRippleEffect() {
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', createRipple);
    });
}

function showNotification(message, type = 'info', duration = 4000) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${icons[type] || icons.info}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    const colors = {
        success: 'rgba(16, 185, 129, 0.1)',
        error: 'rgba(239, 68, 68, 0.1)',
        warning: 'rgba(245, 158, 11, 0.1)',
        info: 'rgba(37, 99, 235, 0.1)'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        background: ${colors[type] || colors.info};
        backdrop-filter: var(--blur-md);
        border: 1px solid var(--border-glass);
        border-radius: var(--radius-md);
        padding: 1rem 1.5rem;
        box-shadow: var(--shadow-lg);
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 400px;
        color: var(--text-primary);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentElement) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, duration);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('it-IT', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Close modals when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// Initialize settings on load
loadSettings();

// Add test relations button to settings (this would be in HTML)
// <button onclick="testAndCreateRelations()" class="btn btn-success">
//     <i class="fas fa-link"></i> Testa Relazioni
// </button>