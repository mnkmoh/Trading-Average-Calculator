// SES-Safe JavaScript for Trading Calculator
// This file provides fallback functionality for restricted environments

(function() {
    'use strict';
    
    // Safe object creation
    function createSafeObject(data) {
        const obj = {};
        for (const key in data) {
            if (data.hasOwnProperty(key)) {
                obj[key] = data[key];
            }
        }
        return obj;
    }
    
    // Safe number formatting
    function safeToFixed(number, decimals) {
        try {
            return number.toFixed(decimals);
        } catch (e) {
            // Fallback for restricted environments
            const multiplier = Math.pow(10, decimals);
            return (Math.round(number * multiplier) / multiplier).toString();
        }
    }
    
    // Safe locale string formatting
    function safeToLocaleString(number) {
        try {
            return number.toLocaleString();
        } catch (e) {
            // Simple fallback
            return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        }
    }
    
    // Fallback chart rendering using CSS and HTML
    function renderFallbackCharts(data) {
        console.log('Rendering fallback charts (no Chart.js)');
        
        if (!data || !data.trades) {
            console.error('No data available for fallback charts');
            return;
        }
        
        // Create simple HTML-based charts
        const chartContainer = document.createElement('div');
        chartContainer.className = 'fallback-charts mt-4';
        chartContainer.innerHTML = `
            <h6 class="text-primary mb-3">
                <i class="fas fa-chart-bar me-2"></i>Trading Summary (Text-based)
            </h6>
            <div class="row">
                <div class="col-md-12">
                    <div class="card">
                        <div class="card-body">
                            <h6>Trade Summary</h6>
                            <div id="fallback-trade-list"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Insert after results section
        const resultsSection = document.getElementById('results');
        if (resultsSection) {
            resultsSection.appendChild(chartContainer);
            
            // Generate trade list
            const tradeList = document.getElementById('fallback-trade-list');
            let html = '<div class="table-responsive"><table class="table table-sm">';
            html += '<thead><tr><th>Trade</th><th>Volume</th><th>Price</th><th>Leverage</th><th>Effective Volume</th><th>Value</th></tr></thead><tbody>';
            
            data.trades.forEach(trade => {
                html += `
                    <tr>
                        <td>Trade ${trade.trade_number}</td>
                        <td>${safeToLocaleString(trade.volume)}</td>
                        <td>$${safeToFixed(trade.price, 2)}</td>
                        <td>${trade.leverage}x</td>
                        <td>${safeToLocaleString(trade.effective_volume)}</td>
                        <td>$${safeToLocaleString(trade.total_value)}</td>
                    </tr>
                `;
            });
            
            html += '</tbody></table></div>';
            tradeList.innerHTML = html;
        }
    }
    
    // Export functions to global scope safely
    if (typeof window !== 'undefined') {
        window.SESTrading = createSafeObject({
            safeToFixed: safeToFixed,
            safeToLocaleString: safeToLocaleString,
            renderFallbackCharts: renderFallbackCharts,
            createSafeObject: createSafeObject
        });
    }
})();