# SWMultipost - Dashboard Amministrativa

Un'applicazione web moderna per la gestione completa di licenze software, utenti e attività, integrata con Airtable.

## 🚀 Caratteristiche

- **Dashboard Interattiva** - Panoramica completa con statistiche in tempo reale
- **Gestione Utenti** - CRUD completo per gli utenti con interfaccia moderna
- **Gestione Licenze** - Controllo completo delle licenze software
- **Applicazioni** - Visualizzazione delle applicazioni disponibili
- **Log Attività** - Tracciamento completo delle attività
- **Configurazione Airtable** - Integrazione facile con Airtable
- **Ricerca Avanzata** - Filtri e ricerca in tempo reale
- **Responsive Design** - Ottimizzato per tutti i dispositivi
- **Tema Chiaro/Scuro** - Supporto per tema personalizzato
- **Auto-refresh** - Aggiornamento automatico ogni 30 secondi

## 🛠️ Tecnologie Utilizzate

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: CSS Grid, Flexbox, Animazioni moderne
- **Icone**: Font Awesome 6
- **API**: Airtable REST API
- **Storage**: LocalStorage per configurazioni

## 📋 Prerequisiti

- Browser web moderno (Chrome, Firefox, Safari, Edge)
- Account Airtable con accesso API
- Base Airtable configurata con le tabelle necessarie

## 🛠️ Installazione Locale

1. **Scarica i file**:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `vercel.json`
   - `.env.example`
   - `README.md`

2. **Posiziona i file** nella cartella del progetto:
   ```
   SWMulti Post Auth/
   ├── index.html
   ├── styles.css
   ├── script.js
   ├── vercel.json
   ├── .env.example
   └── README.md
   ```

3. **Apri `index.html`** nel tuo browser web

## 🚀 Deploy su Vercel

### Preparazione per il Deploy

1. **Carica il progetto su GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/tuousername/swmulti-post-auth.git
   git push -u origin main
   ```

2. **Connetti a Vercel**:
   - Vai su [vercel.com](https://vercel.com)
   - Connetti il tuo account GitHub
   - Importa il repository

3. **Configura le Variabili d'Ambiente**:
   Nel dashboard Vercel, vai su Settings > Environment Variables e aggiungi:
   ```
   AIRTABLE_API_KEY=patD0oILpVSAgGlXH.340137025a6213e618f73e85886219cadc77c33e93168022f89fad7224d25bd8
   AIRTABLE_BASE_ID=app7QNXXGNwobUi0N
   ```

4. **Deploy**:
   - Clicca "Deploy"
   - L'app sarà disponibile su un URL Vercel

### Credenziali di Accesso

- **Username**: `admin`
- **Password**: `stratego1`

## ⚙️ Configurazione Airtable

### 🔑 Come Ottenere il Token API Corretto

**IMPORTANTE**: Dal febbraio 2024, Airtable ha deprecato le API Key. Devi usare un **Personal Access Token (PAT)**.

#### Passo 1: Creare il Personal Access Token

1. **Accedi al Developer Hub**:
   - Vai su [Airtable Developer Hub](https://airtable.com/create/tokens)
   - Oppure: Airtable → Il tuo profilo (in alto a destra) → "Developer hub"

2. **Crea un nuovo token**:
   - Clicca il pulsante blu **"+ Create new token"**
   - Assegna un nome descrittivo (es. "SWMultipost Token")

3. **Configura i Permessi (Scopes)** - FONDAMENTALE:
   ```
   ✅ data.records:read     (per leggere i dati)
   ✅ data.records:write    (per scrivere/modificare i dati)
   ✅ schema.bases:read     (per leggere la struttura delle tabelle)
   ```
   **ATTENZIONE**: Senza questi 3 scope riceverai errori 403!

4. **Seleziona l'Accesso alle Basi**:
   - Clicca **"+ Add a base"**
   - Seleziona la base che contiene le tue tabelle
   - Oppure seleziona "All current and future bases" se preferisci

5. **Salva e Copia il Token**:
   - Clicca **"Create token"**
   - **IMPORTANTE**: Copia immediatamente il token! Airtable lo mostrerà solo una volta
   - Il token inizia con `pat...` (es. `patXXXXXXXXXXXXXX`)

#### Passo 2: Ottenere il Base ID

1. **Metodo 1 - Dall'URL**:
   - Apri la tua base su Airtable
   - Guarda l'URL: `https://airtable.com/appXXXXXXXXXXXXXX/...`
   - Il Base ID è la parte `appXXXXXXXXXXXXXX`

2. **Metodo 2 - Dalla Documentazione API**:
   - Vai su [Airtable API Documentation](https://airtable.com/api)
   - Seleziona la tua base
   - Il Base ID è mostrato chiaramente nella documentazione

#### ⚠️ Risoluzione Errori Comuni

**Errore 403 "Accesso negato"**:
- ✅ Verifica di aver selezionato tutti e 3 gli scope richiesti
- ✅ Controlla che la base sia stata aggiunta al token
- ✅ Assicurati di essere proprietario o collaboratore della base

**Errore 404 "Base non trovata"**:
- ✅ Verifica che il Base ID sia corretto (inizia con `app`)
- ✅ Controlla che la base esista e sia accessibile

**Errore 401 "Token non valido"**:
- ✅ Verifica che il token sia stato copiato completamente
- ✅ Controlla che il token non sia scaduto o eliminato

#### 🧪 Come Testare il Token

1. **Nell'Applicazione**:
   - Apri l'interfaccia web su `http://localhost:8080`
   - Vai in **Impostazioni** (icona ingranaggio)
   - Inserisci il tuo **Token API** e **Base ID**
   - Clicca **"Testa Connessione"**
   - Se tutto è corretto, vedrai: ✅ "Connessione riuscita! Tutte le tabelle sono presenti."

2. **Manualmente con cURL** (opzionale):
   ```bash
   curl -H "Authorization: Bearer IL_TUO_TOKEN" \
        "https://api.airtable.com/v0/IL_TUO_BASE_ID"
   ```
   - Se funziona, riceverai un JSON con le informazioni della base
   - Se ricevi errore 403, controlla i permessi del token

#### 📋 Esempio di Token Valido
```
Token API: pat14.1234567890abcdef1234567890abcdef1234567890abcdef
Base ID:   appABC123DEF456GHI
```

### 2. Configura l'applicazione

1. **Accedi alla dashboard**:
   - Username: `admin`
   - Password: `admin123`

2. **Vai nelle Impostazioni**:
   - Clicca su "Impostazioni" nella sidebar
   - Incolla il tuo Personal Access Token nel campo "API Token"
   - Clicca "Salva Configurazione"

### 3. Verifica la configurazione

La base Airtable deve contenere le seguenti tabelle:

#### Tabella "Utenti" (tblKKKKKKKKKKKK)
- `Username` (Single line text)
- `Password` (Single line text)
- `Licenze_Link` (Link to Licenze)

#### Tabella "Licenze" (tblLLLLLLLLLLLLL)
- `Username` (Single line text)
- `Stato` (Single select: Attivo, Inattivo)
- `Applicazione` (Single line text)
- `Data_Creazione` (Date)
- `Utente_Link` (Link to Utenti)
- `App_Link` (Link to Applicazioni)

#### Tabella "Applicazioni" (tblJJJJJJJJJJJJ)
- `Nome` (Single line text)
- `Descrizione` (Long text)
- `Licenze_Collegate` (Link to Licenze)
- `Licenze_Attive` (Number)

#### Tabella "Dashboard" (tblMMMMMMMMMMMMM)
- `Metrica` (Single line text)
- `Valore` (Number)
- `Descrizione` (Long text)
- `Ultima_Aggiornamento` (Date)

#### Tabella "Log_Attivita" (tblNNNNNNNNNNNNN)
- `Data_Ora` (Date and time)
- `Utente` (Single line text)
- `Azione` (Single select)
- `Dettagli` (Long text)

#### Tabella "Statistiche_Mensili" (tblOOOOOOOOOOOOO)
- `Mese_Anno` (Single line text)
- `Nuovi_Utenti` (Number)
- `Licenze_Attivate` (Number)
- `Licenze_Disattivate` (Number)
- `Login_Totali` (Number)
- `Utenti_Attivi` (Number)

## 🎯 Utilizzo

### Login
**Credenziali di default** (sistema sicuro con hash SHA-256):
- **Username**: `admin`
- **Password**: `admin123`

**Nota sulla sicurezza**: Le credenziali sono ora protette tramite hash SHA-256. Per modificare le credenziali:
1. Genera un nuovo hash SHA-256 della password desiderata
2. Aggiorna l'oggetto `SECURE_CREDENTIALS` in `script.js`
3. Non memorizzare mai password in chiaro nel codice

### Navigazione
- **Panoramica**: Statistiche generali e attività recenti
- **Utenti**: Gestione completa degli utenti
- **Licenze**: Controllo delle licenze software
- **Applicazioni**: Informazioni sulle applicazioni
- **Log Attività**: Cronologia delle azioni
- **Impostazioni**: Configurazione sistema

### Funzionalità Principali

#### Gestione Utenti
- Visualizza tutti gli utenti registrati
- Crea nuovi utenti
- Modifica utenti esistenti
- Elimina utenti
- Visualizza stato delle licenze

#### Gestione Licenze
- Visualizza tutte le licenze
- Crea nuove licenze
- Modifica licenze esistenti
- Attiva/disattiva licenze
- Collega licenze a utenti e applicazioni

#### Monitoraggio
- Statistiche in tempo reale
- Log delle attività
- Stato del sistema
- Grafici e metriche

## 🔧 Personalizzazione

### Temi
- **Tema Chiaro**: Design pulito e moderno
- **Tema Scuro**: Ideale per ambienti con poca luce

### Aggiornamento Automatico
- Abilita/disabilita il refresh automatico
- Intervallo: 30 secondi

### Notifiche
- Notifiche di successo per azioni completate
- Notifiche di errore per problemi
- Notifiche informative

## 🔒 Sicurezza

### Best Practices
1. **Cambia le credenziali di default** - Le credenziali sono ora protette con hash SHA-256, ma è comunque consigliabile cambiarle
2. **Usa HTTPS in produzione**
3. **Limita l'accesso alla dashboard**
4. **Monitora i log di accesso**
5. **Mantieni aggiornato il token Airtable**

### Permessi Airtable
- Usa il principio del minimo privilegio
- Revoca token non utilizzati
- Monitora l'utilizzo API

## 🐛 Risoluzione Problemi

### Errori Comuni

#### "Token Airtable non configurato"
- Verifica di aver inserito il token nelle impostazioni
- Controlla che il token sia valido
- Verifica i permessi del token

#### "Errore API Airtable: 401"
- Token scaduto o non valido
- Permessi insufficienti
- Base ID errato

#### "Errore API Airtable: 404"
- Tabella non trovata
- ID tabella errato
- Base non accessibile

#### "Errore API Airtable: 422"
- Dati non validi
- Campi obbligatori mancanti
- Formato dati errato

### Debug

1. **Apri la Console del Browser** (F12)
2. **Controlla la tab Console** per errori JavaScript
3. **Controlla la tab Network** per errori API
4. **Verifica la configurazione** nelle impostazioni

## 📱 Compatibilità

### Browser Supportati
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### Dispositivi
- Desktop (1920x1080+)
- Tablet (768x1024+)
- Mobile (375x667+)

## 🔄 Aggiornamenti

### Versione 1.0.0
- Interfaccia iniziale
- Integrazione Airtable
- Gestione utenti e licenze
- Dashboard e statistiche
- Log attività
- Temi e personalizzazione

## 📞 Supporto

Per supporto tecnico o domande:

1. **Controlla la documentazione**
2. **Verifica i log di errore**
3. **Controlla la configurazione Airtable**
4. **Testa con dati di esempio**

## 📄 Licenza

Questo progetto è sviluppato per uso interno di SWMultipost.

---

**Nota**: Assicurati di mantenere sempre aggiornate le credenziali e di seguire le best practices di sicurezza per proteggere i dati degli utenti.