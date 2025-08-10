// Prediction functionality for SPY Dashboard

class SPYPredictor {
    constructor() {
        this.calculations = window.spyCalculations;
    }

    /**
     * Initialize prediction form
     */
    initializePredictionForm() {
        this.populatePredictionYears();
        this.setupEventListeners();
    }

    /**
     * Populate year dropdown with years up to 2035
     */
    populatePredictionYears() {
        const yearSelect = document.getElementById('predictionYear');
        if (!yearSelect) return;

        // Clear existing options except the first one
        yearSelect.innerHTML = '<option value="">Select Year</option>';
        
        const currentYear = new Date().getFullYear();
        
        for (let year = currentYear; year <= 2035; year++) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        }
    }

    /**
     * Setup event listeners for form elements
     */
    setupEventListeners() {
        const yearSelect = document.getElementById('predictionYear');
        const monthSelect = document.getElementById('predictionMonth');
        const predictButton = document.querySelector('.predict-button');

        if (yearSelect) {
            yearSelect.addEventListener('change', () => {
                this.validateForm();
            });
        }

        if (monthSelect) {
            monthSelect.addEventListener('change', () => {
                this.validateForm();
            });
        }

        if (predictButton) {
            predictButton.addEventListener('click', () => {
                this.generatePrediction();
            });
        }
    }

    /**
     * Validate form inputs
     */
    validateForm() {
        const yearSelect = document.getElementById('predictionYear');
        const monthSelect = document.getElementById('predictionMonth');
        const predictButton = document.querySelector('.predict-button');

        if (yearSelect && monthSelect && predictButton) {
            const isValid = yearSelect.value && monthSelect.value !== '';
            predictButton.disabled = !isValid;
            predictButton.style.opacity = isValid ? '1' : '0.6';
        }
    }

    /**
     * Generate prediction based on form inputs
     */
    generatePrediction() {
        const yearSelect = document.getElementById('predictionYear');
        const monthSelect = document.getElementById('predictionMonth');
        const resultDiv = document.getElementById('predictionResult');
        const detailsDiv = document.getElementById('predictionDetails');

        if (!yearSelect || !monthSelect || !resultDiv || !detailsDiv) {
            console.error('Required elements not found');
            return;
        }

        if (!yearSelect.value || monthSelect.value === '') {
            this.showError('Please select both year and month');
            return;
        }

        try {
            const targetYear = parseInt(yearSelect.value);
            const targetMonth = parseInt(monthSelect.value);

            // Show loading state
            this.showLoading(detailsDiv);

            // Calculate prediction
            const prediction = this.calculations.predictFutureValue(targetYear, targetMonth);

            // Display results
            setTimeout(() => {
                this.displayPredictionResult(prediction, detailsDiv);
                resultDiv.style.display = 'block';
                resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 500);

        } catch (error) {
            console.error('Prediction error:', error);
            this.showError('An error occurred while generating the prediction');
        }
    }

    /**
     * Display prediction results
     * @param {Object} prediction - Prediction result object
     * @param {HTMLElement} container - Container element
     */
    displayPredictionResult(prediction, container) {
        const confidence = this.calculateConfidence(prediction);
        const scenarios = this.generateScenarios(prediction);
        const isActual = prediction.isActualValue;

        container.innerHTML = `
            <div class="prediction-main">
                <div class="prediction-header">
                    <h4>📅 ${prediction.monthName} ${prediction.targetYear}</h4>
                    <div class="prediction-value">${this.calculations.formatCurrency(prediction.predictedValue)}</div>
                    ${isActual ? '<div class="actual-data-badge">✅ Actual Data</div>' : '<div class="predicted-data-badge">📊 Predicted</div>'}
                </div>
                
                <div class="prediction-details">
                    <div class="detail-item">
                        <span class="label">Starting Value:</span>
                        <span class="value">${this.calculations.formatCurrency(prediction.baseValue)}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Total Growth:</span>
                        <span class="value growth-positive">${prediction.totalGrowthPercentage}</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">Years Projected:</span>
                        <span class="value">${prediction.yearsProjected} years</span>
                    </div>
                    <div class="detail-item">
                        <span class="label">${isActual ? 'Actual' : 'Avg'} ${prediction.monthName} Return:</span>
                        <span class="value">${prediction.avgMonthlyReturn}</span>
                    </div>
                </div>
            </div>

            ${!isActual ? `<div class="prediction-scenarios">
                <h4>📊 Scenario Analysis</h4>
                <div class="scenarios-grid">
                    <div class="scenario-card optimistic">
                        <h5>🚀 Optimistic (+20%)</h5>
                        <div class="scenario-value">${this.calculations.formatCurrency(scenarios.optimistic)}</div>
                    </div>
                    <div class="scenario-card realistic">
                        <h5>📈 Realistic (Base)</h5>
                        <div class="scenario-value">${this.calculations.formatCurrency(scenarios.realistic)}</div>
                    </div>
                    <div class="scenario-card conservative">
                        <h5>⚠️ Conservative (-20%)</h5>
                        <div class="scenario-value">${this.calculations.formatCurrency(scenarios.conservative)}</div>
                    </div>
                </div>
            </div>` : ''}

            <div class="prediction-methodology">
                <h4>🔍 Methodology</h4>
                <ul>
                    <li>Based on ${SPY_DATA.length} years of historical SPY data (${SPY_DATA_CONFIG.startYear}-present)</li>
                    ${isActual ? 
                        '<li>This value is calculated using <strong>actual historical data</strong> for this month</li>' :
                        '<li>Uses average monthly returns to project future values</li>'
                    }
                    <li>Compounds returns progressively from base value of $${SPY_DATA_CONFIG.baseValue}</li>
                    ${!isActual ? `<li>Confidence Level: <span class="confidence-badge">${confidence}%</span></li>` : ''}
                </ul>
            </div>

            <div class="prediction-disclaimer">
                <p><strong>⚠️ Important Disclaimer:</strong> ${isActual ? 
                    'This calculation is based on actual historical data. However, past performance does not guarantee future results.' :
                    'This prediction is based on historical data and should not be used for investment decisions. Past performance does not guarantee future results. Market conditions, economic factors, and other variables can significantly impact actual performance.'
                }</p>
            </div>
        `;

        // Add CSS for prediction results if not already added
        this.addPredictionStyles();
    }

    /**
     * Generate different scenarios
     * @param {Object} prediction - Base prediction
     * @returns {Object} Scenarios object
     */
    generateScenarios(prediction) {
        const baseValue = prediction.predictedValue;
        return {
            optimistic: baseValue * 1.2,
            realistic: baseValue,
            conservative: baseValue * 0.8
        };
    }

    /**
     * Calculate prediction confidence based on data availability and time horizon
     * @param {Object} prediction - Prediction object
     * @returns {number} Confidence percentage
     */
    calculateConfidence(prediction) {
        const yearsOut = prediction.yearsProjected - (new Date().getFullYear() - SPY_DATA_CONFIG.startYear);
        
        // Base confidence starts at 85% for near-term predictions
        let confidence = 85;
        
        // Reduce confidence by 3% for each year into the future
        confidence -= Math.max(0, yearsOut * 3);
        
        // Minimum confidence of 40%
        confidence = Math.max(40, confidence);
        
        return Math.round(confidence);
    }

    /**
     * Show loading state
     * @param {HTMLElement} container - Container element
     */
    showLoading(container) {
        container.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <p>Calculating prediction...</p>
            </div>
        `;
    }

    /**
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        const resultDiv = document.getElementById('predictionResult');
        const detailsDiv = document.getElementById('predictionDetails');
        
        if (detailsDiv) {
            detailsDiv.innerHTML = `
                <div class="error-message">
                    <h4>❌ Error</h4>
                    <p>${message}</p>
                </div>
            `;
        }
        
        if (resultDiv) {
            resultDiv.style.display = 'block';
        }
    }

    /**
     * Add styles for prediction results
     */
    addPredictionStyles() {
        if (document.getElementById('prediction-styles')) return;

        const style = document.createElement('style');
        style.id = 'prediction-styles';
        style.textContent = `
            .prediction-main {
                margin-bottom: 25px;
            }

            .prediction-header {
                text-align: center;
                margin-bottom: 20px;
                padding: 20px;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                border-radius: 10px;
            }

            .prediction-header h4 {
                margin-bottom: 10px;
                color: var(--primary-color);
                font-size: 1.3rem;
            }

            .actual-data-badge, .predicted-data-badge {
                display: inline-block;
                padding: 4px 12px;
                border-radius: 12px;
                font-size: 0.85rem;
                font-weight: bold;
                margin-top: 8px;
            }

            .actual-data-badge {
                background: #d4edda;
                color: #155724;
                border: 1px solid #c3e6cb;
            }

            .predicted-data-badge {
                background: #cce5ff;
                color: #004085;
                border: 1px solid #b3d9ff;
            }

            .prediction-details {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
                margin-bottom: 25px;
            }

            .detail-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 15px;
                background: #f8f9fa;
                border-radius: 8px;
                border-left: 4px solid var(--secondary-color);
            }

            .detail-item .label {
                font-weight: 600;
                color: var(--primary-color);
            }

            .detail-item .value {
                font-weight: bold;
                color: #1e3a8a;  /* Bright blue for better visibility */
                background: rgba(30, 58, 138, 0.1);
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 0.95rem;
            }

            .growth-positive {
                color: var(--success-color) !important;
            }

            .prediction-scenarios {
                margin-bottom: 25px;
            }

            .prediction-scenarios h4 {
                margin-bottom: 15px;
                color: var(--primary-color);
            }

            .scenarios-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 15px;
            }

            .scenario-card {
                padding: 20px;
                border-radius: 10px;
                text-align: center;
                transition: transform 0.3s ease;
            }

            .scenario-card:hover {
                transform: translateY(-5px);
            }

            .scenario-card.optimistic {
                background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
                border-left: 4px solid var(--success-color);
            }

            .scenario-card.realistic {
                background: linear-gradient(135deg, #cce5ff 0%, #b3d9ff 100%);
                border-left: 4px solid var(--secondary-color);
            }

            .scenario-card.conservative {
                background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
                border-left: 4px solid var(--warning-color);
            }

            .scenario-card h5 {
                margin-bottom: 10px;
                font-size: 1rem;
            }

            .scenario-value {
                font-size: 1.3rem;
                font-weight: bold;
                color: #1e3a8a;  /* Bright blue for better visibility */
            }

            .prediction-methodology {
                margin-bottom: 25px;
            }

            .prediction-methodology h4 {
                margin-bottom: 15px;
                color: var(--primary-color);
            }

            .prediction-methodology ul {
                list-style: none;
                padding: 0;
            }

            .prediction-methodology li {
                padding: 8px 0;
                border-bottom: 1px solid var(--border-color);
                position: relative;
                padding-left: 20px;
                color: #1e3a8a;  /* Bright blue for better visibility */
                font-weight: 500;
            }

            .prediction-methodology li:before {
                content: "✓";
                position: absolute;
                left: 0;
                color: var(--success-color);
                font-weight: bold;
            }

            .confidence-badge {
                background: var(--success-color);
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 0.9rem;
                font-weight: bold;
            }

            .prediction-disclaimer {
                background: #fff3cd;
                border: 1px solid #ffeaa7;
                border-radius: 8px;
                padding: 20px;
                border-left: 4px solid var(--warning-color);
            }

            .prediction-disclaimer p {
                margin: 0;
                color: #856404;
                font-size: 0.95rem;
                line-height: 1.5;
            }

            .loading-state {
                text-align: center;
                padding: 40px 20px;
            }

            .loading-spinner {
                margin: 0 auto 20px;
                width: 40px;
                height: 40px;
                border: 4px solid #f3f3f3;
                border-top: 4px solid var(--secondary-color);
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }

            .error-message {
                background: #f8d7da;
                border: 1px solid #f5c6cb;
                border-radius: 8px;
                padding: 20px;
                border-left: 4px solid var(--danger-color);
                text-align: center;
            }

            .error-message h4 {
                color: #721c24;
                margin-bottom: 10px;
            }

            .error-message p {
                color: #721c24;
                margin: 0;
            }

            @media (max-width: 768px) {
                .prediction-details,
                .scenarios-grid {
                    grid-template-columns: 1fr;
                }

                .prediction-header h4 {
                    font-size: 1.1rem;
                }

                .prediction-value {
                    font-size: 1.5rem !important;
                }

                .scenario-value {
                    font-size: 1.1rem;
                }
            }
        `;

        document.head.appendChild(style);
    }
}

// Create global instance
window.spyPredictor = new SPYPredictor();
