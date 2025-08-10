// Analytics functionality for SPY Dashboard

class SPYAnalytics {
    constructor() {
        this.calculations = window.spyCalculations;
    }

    /**
     * Initialize analytics tab
     */
    initializeAnalytics() {
        this.populateBestWorstMonths();
        this.populateAnnualPerformance();
        this.populateKeyStatistics();
    }

    /**
     * Populate best and worst performing months
     */
    populateBestWorstMonths() {
        const bestWorstData = this.calculations.getBestWorstMonths();
        
        this.populateBestMonths(bestWorstData.best);
        this.populateWorstMonths(bestWorstData.worst);
    }

    /**
     * Display best performing months
     * @param {Array} bestMonths - Array of best performing months
     */
    populateBestMonths(bestMonths) {
        const container = document.getElementById('bestMonths');
        if (!container) return;

        const monthsHtml = bestMonths.map((month, index) => `
            <div class="performance-item best-item">
                <div class="rank">#${index + 1}</div>
                <div class="details">
                    <div class="month-year">${month.month} ${month.year}</div>
                    <div class="performance-value positive">${month.percentageStr}</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = monthsHtml;
    }

    /**
     * Display worst performing months
     * @param {Array} worstMonths - Array of worst performing months
     */
    populateWorstMonths(worstMonths) {
        const container = document.getElementById('worstMonths');
        if (!container) return;

        const monthsHtml = worstMonths.map((month, index) => `
            <div class="performance-item worst-item">
                <div class="rank">#${index + 1}</div>
                <div class="details">
                    <div class="month-year">${month.month} ${month.year}</div>
                    <div class="performance-value negative">${month.percentageStr}</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = monthsHtml;
    }

    /**
     * Populate annual performance data
     */
    populateAnnualPerformance() {
        const container = document.getElementById('annualPerformance');
        if (!container) return;

        const allValues = this.calculations.calculateAllValues();
        const recentYears = allValues.slice(-8); // Show last 8 years

        const yearsHtml = recentYears.map(yearData => {
            const isPositive = yearData.yearGrowthPercentage > 0;
            const performanceClass = isPositive ? 'positive' : 'negative';
            const arrow = isPositive ? '📈' : '📉';
            
            return `
                <div class="annual-item">
                    <div class="year-info">
                        <div class="year">${arrow} ${yearData.year}</div>
                        <div class="year-performance ${performanceClass}">
                            ${this.calculations.formatPercentage(yearData.yearGrowthPercentage)}
                        </div>
                    </div>
                    <div class="value-info">
                        <div class="start-value">Start: ${this.calculations.formatCurrency(yearData.yearStartValue)}</div>
                        <div class="end-value">End: ${this.calculations.formatCurrency(yearData.yearEndValue)}</div>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = yearsHtml;
    }

    /**
     * Populate key statistics
     */
    populateKeyStatistics() {
        const container = document.getElementById('keyStats');
        if (!container) return;

        const stats = this.calculations.calculateAnnualStats();
        const monthlyAverages = this.calculations.calculateMonthlyAverages();
        
        // Find best and worst months by average
        const monthlyPerformance = monthlyAverages.map((avg, index) => ({
            month: SPY_DATA_CONFIG.monthNames[index],
            average: avg
        }));
        
        const bestMonth = monthlyPerformance.reduce((prev, curr) => 
            prev.average > curr.average ? prev : curr
        );
        
        const worstMonth = monthlyPerformance.reduce((prev, curr) => 
            prev.average < curr.average ? prev : curr
        );

        const currentValue = this.calculations.calculateAllValues();
        const latestValue = currentValue[currentValue.length - 1].yearEndValue;

        container.innerHTML = `
            <div class="stat-item">
                <div class="stat-label">📊 Total Return</div>
                <div class="stat-value positive">${this.calculations.formatPercentage(stats.totalReturn)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">📈 Current Value</div>
                <div class="stat-value">${this.calculations.formatCurrency(latestValue)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">📅 Annualized Return</div>
                <div class="stat-value positive">${this.calculations.formatPercentage(stats.annualizedReturn)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">⚡ Volatility</div>
                <div class="stat-value warning">${this.calculations.formatPercentage(stats.volatility)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">🚀 Best Year</div>
                <div class="stat-value positive">${this.calculations.formatPercentage(stats.bestYear)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">⚠️ Worst Year</div>
                <div class="stat-value negative">${this.calculations.formatPercentage(stats.worstYear)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">✅ Positive Years</div>
                <div class="stat-value">${stats.positiveYears}/${stats.totalYears}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">❌ Negative Years</div>
                <div class="stat-value">${stats.negativeYears}/${stats.totalYears}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">🌟 Best Month (Avg)</div>
                <div class="stat-value positive">${bestMonth.month}: ${this.calculations.formatPercentage(bestMonth.average)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">😔 Worst Month (Avg)</div>
                <div class="stat-value negative">${worstMonth.month}: ${this.calculations.formatPercentage(worstMonth.average)}</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">📊 Win Rate</div>
                <div class="stat-value">${((stats.positiveYears / stats.totalYears) * 100).toFixed(1)}%</div>
            </div>
            
            <div class="stat-item">
                <div class="stat-label">📈 Median Return</div>
                <div class="stat-value">${this.calculations.formatPercentage(stats.medianReturn)}</div>
            </div>
        `;

        // Add analytics styles if not already added
        this.addAnalyticsStyles();
    }

    /**
     * Add CSS styles for analytics
     */
    addAnalyticsStyles() {
        if (document.getElementById('analytics-styles')) return;

        const style = document.createElement('style');
        style.id = 'analytics-styles';
        style.textContent = `
            .performance-item,
            .annual-item {
                display: flex;
                align-items: center;
                padding: 12px 15px;
                margin-bottom: 10px;
                border-radius: 8px;
                background: #f8f9fa;
                border-left: 4px solid var(--border-color);
                transition: var(--transition);
            }

            .performance-item:hover,
            .annual-item:hover {
                transform: translateX(5px);
                box-shadow: var(--shadow);
            }

            .best-item {
                border-left-color: var(--success-color);
                background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
            }

            .worst-item {
                border-left-color: var(--danger-color);
                background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
            }

            .rank {
                font-weight: bold;
                font-size: 1.2rem;
                margin-right: 15px;
                color: var(--primary-color);
                min-width: 30px;
            }

            .details {
                flex: 1;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .month-year {
                font-weight: 600;
                color: var(--primary-color);
            }

            .performance-value {
                font-weight: bold;
                font-size: 1.1rem;
            }

            .performance-value.positive {
                color: var(--success-color);
            }

            .performance-value.negative {
                color: var(--danger-color);
            }

            .annual-item {
                flex-direction: column;
                align-items: flex-start;
            }

            .year-info {
                display: flex;
                justify-content: space-between;
                align-items: center;
                width: 100%;
                margin-bottom: 8px;
            }

            .year {
                font-weight: bold;
                font-size: 1.1rem;
                color: var(--primary-color);
            }

            .year-performance {
                font-weight: bold;
                font-size: 1.1rem;
            }

            .year-performance.positive {
                color: var(--success-color);
            }

            .year-performance.negative {
                color: var(--danger-color);
            }

            .value-info {
                display: flex;
                justify-content: space-between;
                width: 100%;
                font-size: 0.9rem;
                color: var(--dark-color);
            }

            .stat-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 12px 0;
                border-bottom: 1px solid var(--border-color);
            }

            .stat-item:last-child {
                border-bottom: none;
            }

            .stat-label {
                font-weight: 500;
                color: var(--primary-color);
                flex: 1;
            }

            .stat-value {
                font-weight: bold;
                text-align: right;
                color: var(--dark-color);
            }

            .stat-value.positive {
                color: var(--success-color);
            }

            .stat-value.negative {
                color: var(--danger-color);
            }

            .stat-value.warning {
                color: var(--warning-color);
            }

            @media (max-width: 768px) {
                .performance-item,
                .annual-item {
                    padding: 10px 12px;
                }

                .rank {
                    font-size: 1rem;
                    margin-right: 10px;
                    min-width: 25px;
                }

                .month-year {
                    font-size: 0.9rem;
                }

                .performance-value {
                    font-size: 1rem;
                }

                .year {
                    font-size: 1rem;
                }

                .year-performance {
                    font-size: 1rem;
                }

                .value-info {
                    font-size: 0.85rem;
                    flex-direction: column;
                    gap: 2px;
                }

                .stat-item {
                    padding: 10px 0;
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 5px;
                }

                .stat-value {
                    text-align: left;
                }
            }

            @media (max-width: 480px) {
                .details {
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 5px;
                }

                .year-info {
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 5px;
                }
            }
        `;

        document.head.appendChild(style);
    }

    /**
     * Generate monthly performance chart data
     * @returns {Object} Chart data object
     */
    generateMonthlyChartData() {
        const monthlyAverages = this.calculations.calculateMonthlyAverages();
        
        return {
            labels: SPY_DATA_CONFIG.monthNames,
            data: monthlyAverages.map(avg => avg * 100), // Convert to percentage
            backgroundColor: monthlyAverages.map(avg => 
                avg > 0 ? 'rgba(39, 174, 96, 0.7)' : 'rgba(231, 76, 60, 0.7)'
            ),
            borderColor: monthlyAverages.map(avg => 
                avg > 0 ? 'rgba(39, 174, 96, 1)' : 'rgba(231, 76, 60, 1)'
            )
        };
    }

    /**
     * Generate annual performance chart data
     * @returns {Object} Chart data object
     */
    generateAnnualChartData() {
        const allValues = this.calculations.calculateAllValues();
        
        return {
            labels: allValues.map(yearData => yearData.year.toString()),
            data: allValues.map(yearData => yearData.yearGrowthPercentage * 100),
            backgroundColor: allValues.map(yearData => 
                yearData.yearGrowthPercentage > 0 ? 'rgba(39, 174, 96, 0.7)' : 'rgba(231, 76, 60, 0.7)'
            ),
            borderColor: allValues.map(yearData => 
                yearData.yearGrowthPercentage > 0 ? 'rgba(39, 174, 96, 1)' : 'rgba(231, 76, 60, 1)'
            )
        };
    }

    /**
     * Export analytics data as JSON
     * @returns {Object} Complete analytics data
     */
    exportAnalyticsData() {
        const stats = this.calculations.calculateAnnualStats();
        const bestWorst = this.calculations.getBestWorstMonths();
        const monthlyAverages = this.calculations.calculateMonthlyAverages();
        const allValues = this.calculations.calculateAllValues();

        return {
            statistics: stats,
            bestWorstMonths: bestWorst,
            monthlyAverages: monthlyAverages,
            historicalValues: allValues,
            generatedAt: new Date().toISOString(),
            baseValue: SPY_DATA_CONFIG.baseValue,
            dataRange: `${SPY_DATA_CONFIG.startYear} - ${new Date().getFullYear()}`
        };
    }
}

// Create global instance
window.spyAnalytics = new SPYAnalytics();
