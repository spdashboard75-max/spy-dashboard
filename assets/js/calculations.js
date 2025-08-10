// Calculation utilities for SPY Dashboard

class SPYCalculations {
    constructor() {
        this.baseValue = SPY_DATA_CONFIG.baseValue;
        this.monthNames = SPY_DATA_CONFIG.monthNames;
    }

    /**
     * Parse percentage string to decimal
     * @param {string} percentStr - Percentage string (e.g., "5.25%")
     * @returns {number} Decimal value (e.g., 0.0525)
     */
    parsePercentage(percentStr) {
        if (!percentStr || percentStr === '') return 0;
        return parseFloat(percentStr.replace('%', '')) / 100;
    }

    /**
     * Format number as currency
     * @param {number} value - Numeric value
     * @returns {string} Formatted currency string
     */
    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }

    /**
     * Format percentage for display
     * @param {number} decimal - Decimal value
     * @param {number} precision - Number of decimal places
     * @returns {string} Formatted percentage string
     */
    formatPercentage(decimal, precision = 2) {
        return (decimal * 100).toFixed(precision) + '%';
    }

    /**
     * Calculate cumulative values for all data
     * @returns {Array} Array of calculated values with metadata
     */
    calculateAllValues() {
        let runningValue = this.baseValue;
        const results = [];

        SPY_DATA.forEach((row, yearIndex) => {
            const year = row[0];
            const yearData = {
                year: year,
                months: [],
                yearStartValue: runningValue,
                yearEndValue: null
            };

            // Process each month
            for (let monthIndex = 1; monthIndex <= 12; monthIndex++) {
                const percentageStr = row[monthIndex];
                const monthData = {
                    month: this.monthNames[monthIndex - 1],
                    monthIndex: monthIndex - 1,
                    percentage: percentageStr,
                    percentageDecimal: this.parsePercentage(percentageStr),
                    startValue: runningValue,
                    endValue: null,
                    growth: 0,
                    hasData: percentageStr && percentageStr !== ''
                };

                if (monthData.hasData) {
                    runningValue = runningValue * (1 + monthData.percentageDecimal);
                    monthData.endValue = runningValue;
                    monthData.growth = monthData.endValue - monthData.startValue;
                } else {
                    monthData.endValue = runningValue;
                }

                yearData.months.push(monthData);
            }

            yearData.yearEndValue = runningValue;
            yearData.yearGrowth = yearData.yearEndValue - yearData.yearStartValue;
            yearData.yearGrowthPercentage = (yearData.yearGrowth / yearData.yearStartValue);

            results.push(yearData);
        });

        return results;
    }

    /**
     * Calculate monthly average returns
     * @returns {Array} Array of average returns for each month
     */
    calculateMonthlyAverages() {
        const monthlyTotals = new Array(12).fill(0);
        const monthlyCounts = new Array(12).fill(0);

        SPY_DATA.forEach(row => {
            for (let i = 1; i <= 12; i++) {
                const percentageStr = row[i];
                if (percentageStr && percentageStr !== '') {
                    const percentage = this.parsePercentage(percentageStr);
                    monthlyTotals[i-1] += percentage;
                    monthlyCounts[i-1]++;
                }
            }
        });

        return monthlyTotals.map((total, index) => 
            monthlyCounts[index] > 0 ? total / monthlyCounts[index] : 0
        );
    }

    /**
     * Calculate annual statistics
     * @returns {Object} Statistics object
     */
    calculateAnnualStats() {
        const allValues = this.calculateAllValues();
        const annualReturns = [];

        allValues.forEach(yearData => {
            if (yearData.yearGrowthPercentage !== 0) {
                annualReturns.push(yearData.yearGrowthPercentage);
            }
        });

        const sortedReturns = [...annualReturns].sort((a, b) => a - b);
        const totalReturn = (allValues[allValues.length - 1].yearEndValue / this.baseValue) - 1;

        return {
            totalYears: allValues.length,
            totalReturn: totalReturn,
            annualizedReturn: Math.pow(1 + totalReturn, 1 / allValues.length) - 1,
            bestYear: Math.max(...annualReturns),
            worstYear: Math.min(...annualReturns),
            averageReturn: annualReturns.reduce((sum, ret) => sum + ret, 0) / annualReturns.length,
            volatility: this.calculateVolatility(annualReturns),
            positiveYears: annualReturns.filter(ret => ret > 0).length,
            negativeYears: annualReturns.filter(ret => ret < 0).length,
            medianReturn: sortedReturns[Math.floor(sortedReturns.length / 2)]
        };
    }

    /**
     * Calculate volatility (standard deviation)
     * @param {Array} returns - Array of returns
     * @returns {number} Standard deviation
     */
    calculateVolatility(returns) {
        const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
        const squaredDiffs = returns.map(ret => Math.pow(ret - mean, 2));
        const avgSquaredDiff = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / squaredDiffs.length;
        return Math.sqrt(avgSquaredDiff);
    }

    /**
     * Get best and worst performing months
     * @returns {Object} Best and worst months data
     */
    getBestWorstMonths() {
        const monthlyData = [];
        
        SPY_DATA.forEach(row => {
            const year = row[0];
            for (let i = 1; i <= 12; i++) {
                const percentageStr = row[i];
                if (percentageStr && percentageStr !== '') {
                    const percentage = this.parsePercentage(percentageStr);
                    monthlyData.push({
                        year: year,
                        month: this.monthNames[i-1],
                        monthIndex: i-1,
                        percentage: percentage,
                        percentageStr: percentageStr
                    });
                }
            }
        });

        const sortedData = [...monthlyData].sort((a, b) => b.percentage - a.percentage);

        return {
            best: sortedData.slice(0, 5),
            worst: sortedData.slice(-5).reverse()
        };
    }

    /**
     * Calculate value at specific future date using averages
     * @param {number} targetYear - Target year
     * @param {number} targetMonth - Target month (0-11)
     * @returns {Object} Prediction result
     */
    predictFutureValue(targetYear, targetMonth) {
        const monthlyAverages = this.calculateMonthlyAverages();
        const allValues = this.calculateAllValues();
        
        // Check if we already have actual data for the target year/month
        const targetYearData = SPY_DATA.find(row => row[0] === targetYear);
        const hasActualData = targetYearData && targetYearData[targetMonth + 1] && targetYearData[targetMonth + 1] !== '';
        
        let predictedValue = this.baseValue;
        let isActualValue = false;
        
        if (hasActualData) {
            // We have actual data for this month, so calculate the actual value
            SPY_DATA.forEach(row => {
                const year = row[0];
                if (year < targetYear) {
                    // Apply all months for complete years before target year
                    for (let i = 1; i <= 12; i++) {
                        const percentageStr = row[i];
                        if (percentageStr && percentageStr !== '') {
                            const percentage = this.parsePercentage(percentageStr);
                            predictedValue = predictedValue * (1 + percentage);
                        }
                    }
                } else if (year === targetYear) {
                    // Apply months up to and including target month for target year
                    for (let i = 1; i <= targetMonth + 1; i++) {
                        const percentageStr = row[i];
                        if (percentageStr && percentageStr !== '') {
                            const percentage = this.parsePercentage(percentageStr);
                            predictedValue = predictedValue * (1 + percentage);
                        }
                    }
                }
            });
            isActualValue = true;
        } else {
            // No actual data for target month, use prediction logic
            const lastDataYear = Math.max(...SPY_DATA.map(row => row[0]));
            
            // Calculate value up to the last available data
            SPY_DATA.forEach(row => {
                const year = row[0];
                if (year <= lastDataYear) {
                    for (let i = 1; i <= 12; i++) {
                        const percentageStr = row[i];
                        if (percentageStr && percentageStr !== '') {
                            const percentage = this.parsePercentage(percentageStr);
                            predictedValue = predictedValue * (1 + percentage);
                        }
                    }
                }
            });
            
            // Find the last month with actual data in the most recent year
            const currentYearData = SPY_DATA.find(row => row[0] === lastDataYear);
            let lastMonthWithData = -1;
            if (currentYearData) {
                for (let i = 12; i >= 1; i--) {
                    if (currentYearData[i] && currentYearData[i] !== '') {
                        lastMonthWithData = i - 1;
                        break;
                    }
                }
            }
            
            // If target is in the same year as last data, apply averages for remaining months
            if (targetYear === lastDataYear && targetMonth > lastMonthWithData) {
                for (let month = lastMonthWithData + 1; month <= targetMonth; month++) {
                    const avgPercentage = monthlyAverages[month];
                    predictedValue = predictedValue * (1 + avgPercentage);
                }
            }
            
            // For years beyond our data, use monthly averages
            if (targetYear > lastDataYear) {
                // Complete the current year if needed
                if (currentYearData && lastMonthWithData < 11) {
                    for (let month = lastMonthWithData + 1; month < 12; month++) {
                        const avgPercentage = monthlyAverages[month];
                        predictedValue = predictedValue * (1 + avgPercentage);
                    }
                }
                
                // Apply full years of averages
                for (let year = lastDataYear + 1; year < targetYear; year++) {
                    monthlyAverages.forEach(avgPercentage => {
                        predictedValue = predictedValue * (1 + avgPercentage);
                    });
                }
                
                // Apply months up to target month for target year
                for (let month = 0; month <= targetMonth; month++) {
                    const avgPercentage = monthlyAverages[month];
                    predictedValue = predictedValue * (1 + avgPercentage);
                }
            }
        }
        
        const totalGrowth = (predictedValue / this.baseValue) - 1;
        const monthName = SPY_DATA_CONFIG.fullMonthNames[targetMonth];
        
        // Use actual return if we have it, otherwise use average
        let monthlyReturn;
        if (hasActualData) {
            const actualPercentage = targetYearData[targetMonth + 1];
            monthlyReturn = actualPercentage;
        } else {
            monthlyReturn = this.formatPercentage(monthlyAverages[targetMonth]);
        }
        
        return {
            targetYear,
            targetMonth,
            monthName,
            predictedValue,
            totalGrowth,
            totalGrowthPercentage: this.formatPercentage(totalGrowth),
            avgMonthlyReturn: monthlyReturn,
            baseValue: this.baseValue,
            yearsProjected: targetYear - SPY_DATA_CONFIG.startYear,
            isActualValue: isActualValue
        };
    }
}

// Create global instance
window.spyCalculations = new SPYCalculations();
