// Connection Status Manager
class ConnectionStatus {
    constructor() {
        this.isOnline = false;
        this.init();
    }

    init() {
        this.checkConnection();
        this.setupEventListeners();
        this.updateStatusIndicator();
    }

    async checkConnection() {
        try {
            const response = await fetch('http://localhost:3000/api/stats', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            this.isOnline = response.ok;
        } catch (error) {
            this.isOnline = false;
        }
        
        this.updateStatusIndicator();
    }

    setupEventListeners() {
        // Check connection every 30 seconds
        setInterval(() => {
            this.checkConnection();
        }, 30000);

        // Listen for online/offline events
        window.addEventListener('online', () => {
            this.checkConnection();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateStatusIndicator();
        });
    }

    updateStatusIndicator() {
        // Create or update status indicator
        let statusEl = document.getElementById('connection-status');
        
        if (!statusEl) {
            statusEl = document.createElement('div');
            statusEl.id = 'connection-status';
            statusEl.style.cssText = `
                position: fixed;
                top: 10px;
                right: 10px;
                padding: 8px 12px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: bold;
                z-index: 9999;
                transition: all 0.3s ease;
            `;
            document.body.appendChild(statusEl);
        }

        if (this.isOnline) {
            statusEl.innerHTML = '🟢 Online';
            statusEl.style.backgroundColor = '#28a745';
            statusEl.style.color = 'white';
        } else {
            statusEl.innerHTML = '🔴 Offline';
            statusEl.style.backgroundColor = '#dc3545';
            statusEl.style.color = 'white';
        }
    }

    getStatus() {
        return this.isOnline;
    }
}

// Initialize connection status
window.connectionStatus = new ConnectionStatus();
