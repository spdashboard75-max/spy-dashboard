// Main application controller for SPY Dashboard

class SPYDashboard {
    constructor() {
        this.calculations = window.spyCalculations;
        this.predictor = window.spyPredictor;
        this.analytics = window.spyAnalytics;
        this.currentTab = 'data-table';
    }

    /**
     * Initialize the dashboard
     */
    init() {
        console.log('🚀 Initializing SPY Dashboard...');
        
        try {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
            } else {
                this.initializeComponents();
            }
        } catch (error) {
            console.error('❌ Dashboard initialization error:', error);
            this.showGlobalError('Failed to initialize dashboard');
        }
    }

    /**
     * Initialize all dashboard components
     */
    initializeComponents() {
        try {
            // Initialize data table
            this.initializeDataTable();
            
            // Initialize prediction functionality
            this.predictor.initializePredictionForm();
            
            // Initialize analytics
            this.analytics.initializeAnalytics();
            
            // Setup tab navigation
            this.setupTabNavigation();
            
            // Setup keyboard shortcuts
            this.setupKeyboardShortcuts();
            
            // Setup responsive handlers
            this.setupResponsiveHandlers();
            
            console.log('✅ Dashboard initialized successfully');
            
        } catch (error) {
            console.error('❌ Component initialization error:', error);
            this.showGlobalError('Failed to initialize dashboard components');
        }
    }

    /**
     * Initialize the data table with calculated values
     */
    initializeDataTable() {
        const tableBody = document.getElementById('tableBody');
        if (!tableBody) {
            console.error('Table body element not found');
            return;
        }

        try {
            const allValues = this.calculations.calculateAllValues();
            
            allValues.forEach(yearData => {
                const tr = document.createElement('tr');
                
                // Year column
                const yearCell = document.createElement('td');
                yearCell.textContent = yearData.year;
                yearCell.className = 'year-column';
                tr.appendChild(yearCell);
                
                // Monthly data
                yearData.months.forEach(monthData => {
                    const cell = document.createElement('td');
                    
                    if (monthData.hasData) {
                        const isPositive = monthData.percentageDecimal >= 0;
                        
                        cell.innerHTML = `
                            <div class="percentage-cell ${isPositive ? 'positive' : 'negative'}">
                                ${monthData.percentage}
                            </div>
                            <div class="value-cell">
                                ${this.calculations.formatCurrency(monthData.endValue)}
                            </div>
                        `;
                        
                        // Add hover effect with additional data
                        cell.title = `${monthData.month} ${yearData.year}\nGrowth: ${this.calculations.formatCurrency(monthData.growth)}\nStart: ${this.calculations.formatCurrency(monthData.startValue)}\nEnd: ${this.calculations.formatCurrency(monthData.endValue)}`;
                    } else {
                        cell.innerHTML = '<div class="percentage-cell">-</div><div class="value-cell">-</div>';
                        cell.title = `${monthData.month} ${yearData.year}\nNo data available`;
                    }
                    
                    tr.appendChild(cell);
                });
                
                tableBody.appendChild(tr);
            });
            
            console.log('✅ Data table initialized with', allValues.length, 'years of data');
            
        } catch (error) {
            console.error('❌ Data table initialization error:', error);
            this.showTableError();
        }
    }

    /**
     * Setup tab navigation
     */
    setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.tab-button');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                this.openTab(event, button.textContent.toLowerCase().replace(' ', '-'));
            });
        });
    }

    /**
     * Handle tab switching
     * @param {Event} evt - Click event
     * @param {string} tabName - Name of the tab to open
     */
    openTab(evt, tabName) {
        try {
            // Hide all tab contents
            const tabContents = document.getElementsByClassName('tab-content');
            for (let i = 0; i < tabContents.length; i++) {
                tabContents[i].classList.remove('active');
            }
            
            // Remove active class from all tab buttons
            const tabButtons = document.getElementsByClassName('tab-button');
            for (let i = 0; i < tabButtons.length; i++) {
                tabButtons[i].classList.remove('active');
            }
            
            // Show the selected tab and mark button as active
            const selectedTab = this.getTabElementByName(tabName);
            if (selectedTab) {
                selectedTab.classList.add('active');
                evt.currentTarget.classList.add('active');
                this.currentTab = tabName;
                
                // Trigger tab-specific initialization if needed
                this.onTabChange(tabName);
                
                console.log('📋 Switched to tab:', tabName);
            }
            
        } catch (error) {
            console.error('❌ Tab switching error:', error);
        }
    }

    /**
     * Get tab element by name
     * @param {string} tabName - Tab name
     * @returns {HTMLElement|null} Tab element
     */
    getTabElementByName(tabName) {
        const tabMap = {
            'historical-data': 'data-table',
            'prediction-tool': 'prediction',
            'analytics': 'analytics'
        };
        
        const actualTabName = tabMap[tabName] || tabName;
        return document.getElementById(actualTabName);
    }

    /**
     * Handle tab change events
     * @param {string} tabName - Name of the active tab
     */
    onTabChange(tabName) {
        switch(tabName) {
            case 'analytics':
                // Refresh analytics if needed
                break;
            case 'prediction-tool':
                // Reset prediction form
                break;
            default:
                break;
        }
    }

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Alt + 1, 2, 3 for tab switching
            if (event.altKey) {
                switch(event.code) {
                    case 'Digit1':
                        event.preventDefault();
                        this.switchToTab(0);
                        break;
                    case 'Digit2':
                        event.preventDefault();
                        this.switchToTab(1);
                        break;
                    case 'Digit3':
                        event.preventDefault();
                        this.switchToTab(2);
                        break;
                    case 'KeyR':
                        event.preventDefault();
                        this.refreshDashboard();
                        break;
                }
            }
        });
    }

    /**
     * Switch to tab by index
     * @param {number} tabIndex - Tab index (0-based)
     */
    switchToTab(tabIndex) {
        const tabButtons = document.querySelectorAll('.tab-button');
        if (tabButtons[tabIndex]) {
            tabButtons[tabIndex].click();
        }
    }

    /**
     * Setup responsive event handlers
     */
    setupResponsiveHandlers() {
        window.addEventListener('resize', () => {
            this.handleResize();
        });
        
        // Initial resize
        this.handleResize();
    }

    /**
     * Handle window resize events
     */
    handleResize() {
        const isMobile = window.innerWidth <= 768;
        
        // Adjust table for mobile
        const table = document.getElementById('dataTable');
        if (table) {
            if (isMobile) {
                table.classList.add('mobile-table');
            } else {
                table.classList.remove('mobile-table');
            }
        }
    }

    /**
     * Refresh the entire dashboard
     */
    refreshDashboard() {
        try {
            console.log('🔄 Refreshing dashboard...');
            
            // Clear existing table
            const tableBody = document.getElementById('tableBody');
            if (tableBody) {
                tableBody.innerHTML = '';
            }
            
            // Reinitialize components
            this.initializeDataTable();
            this.analytics.initializeAnalytics();
            
            console.log('✅ Dashboard refreshed successfully');
            
        } catch (error) {
            console.error('❌ Dashboard refresh error:', error);
            this.showGlobalError('Failed to refresh dashboard');
        }
    }

    /**
     * Show global error message
     * @param {string} message - Error message
     */
    showGlobalError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'global-error';
        errorDiv.innerHTML = `
            <div class="error-content">
                <h3>❌ Error</h3>
                <p>${message}</p>
                <button onclick="location.reload()">Reload Page</button>
            </div>
        `;
        
        document.body.insertBefore(errorDiv, document.body.firstChild);
        
        // Add error styles
        this.addErrorStyles();
    }

    /**
     * Show table-specific error
     */
    showTableError() {
        const tableBody = document.getElementById('tableBody');
        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="13" class="error-cell">
                        <div class="table-error">
                            <h4>❌ Unable to load data</h4>
                            <p>Please refresh the page to try again.</p>
                        </div>
                    </td>
                </tr>
            `;
        }
    }

    /**
     * Add error styles
     */
    addErrorStyles() {
        if (document.getElementById('error-styles')) return;

        const style = document.createElement('style');
        style.id = 'error-styles';
        style.textContent = `
            .global-error {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background: rgba(231, 76, 60, 0.95);
                color: white;
                padding: 20px;
                text-align: center;
                z-index: 10000;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            }

            .error-content h3 {
                margin: 0 0 10px 0;
                font-size: 1.2rem;
            }

            .error-content p {
                margin: 0 0 15px 0;
            }

            .error-content button {
                background: white;
                color: #e74c3c;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                font-weight: bold;
            }

            .error-content button:hover {
                background: #f8f9fa;
            }

            .table-error {
                text-align: center;
                padding: 40px 20px;
                color: #e74c3c;
            }

            .table-error h4 {
                margin: 0 0 10px 0;
            }

            .table-error p {
                margin: 0;
                color: #6c757d;
            }

            .error-cell {
                background: #f8d7da !important;
                border: 1px solid #f5c6cb !important;
            }
        `;

        document.head.appendChild(style);
    }

    /**
     * Export dashboard data
     * @param {string} format - Export format ('json', 'csv')
     */
    exportData(format = 'json') {
        try {
            const data = this.analytics.exportAnalyticsData();
            
            if (format === 'json') {
                this.downloadJSON(data, 'spy-dashboard-data.json');
            } else if (format === 'csv') {
                this.downloadCSV(data, 'spy-dashboard-data.csv');
            }
            
        } catch (error) {
            console.error('❌ Export error:', error);
            alert('Failed to export data');
        }
    }

    /**
     * Download data as JSON
     * @param {Object} data - Data to export
     * @param {string} filename - File name
     */
    downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        this.downloadBlob(blob, filename);
    }

    /**
     * Download data as CSV
     * @param {Object} data - Data to export
     * @param {string} filename - File name
     */
    downloadCSV(data, filename) {
        // Convert historical values to CSV format
        let csv = 'Year,Month,Percentage,Start Value,End Value,Growth\n';
        
        data.historicalValues.forEach(yearData => {
            yearData.months.forEach(monthData => {
                if (monthData.hasData) {
                    csv += `${yearData.year},${monthData.month},${monthData.percentage},${monthData.startValue},${monthData.endValue},${monthData.growth}\n`;
                }
            });
        });
        
        const blob = new Blob([csv], { type: 'text/csv' });
        this.downloadBlob(blob, filename);
    }

    /**
     * Download blob as file
     * @param {Blob} blob - Blob to download
     * @param {string} filename - File name
     */
    downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Global functions for backward compatibility
function openTab(evt, tabName) {
    if (window.spyDashboard) {
        window.spyDashboard.openTab(evt, tabName);
    }
}

function generatePrediction() {
    if (window.spyPredictor) {
        window.spyPredictor.generatePrediction();
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    try {
        // Create and initialize dashboard
        window.spyDashboard = new SPYDashboard();
        window.spyDashboard.init();
        
        console.log('🎉 SPY Dashboard loaded successfully!');
        
        // Show version info
        console.log('📊 Dashboard Version: 1.0.0');
        console.log('📅 Data Range:', SPY_DATA_CONFIG.startYear, '- Present');
        console.log('💰 Base Value: $' + SPY_DATA_CONFIG.baseValue);
        
    } catch (error) {
        console.error('❌ Failed to load SPY Dashboard:', error);
    }
});

// Handle page unload
window.addEventListener('beforeunload', function() {
    console.log('👋 SPY Dashboard unloading...');
});
