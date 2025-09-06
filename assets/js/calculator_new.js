/**
 * TradeMaster Pro - Modern Trading Calculator
 */

$(document).ready(function() {
    let tradeCount = 1;
    let charts = { priceVolume: null, volumeDistribution: null };
    let priceFetcher = null;
    
    if (typeof PriceFetcher !== 'undefined') {
        priceFetcher = new PriceFetcher();
    }

    // ============ Theme Management ============
    function initializeTheme() {
        const savedTheme = localStorage.getItem('tradeMaster_theme') || 'dark';
        setTheme(savedTheme);
    }

    function setTheme(theme) {
        document.body.className = theme + '-theme';
        localStorage.setItem('tradeMaster_theme', theme);
        $('.theme-toggle').html(`<i class="fas fa-palette"></i> ${theme.charAt(0).toUpperCase() + theme.slice(1)}`);
    }

    $(document).on('click', '[data-theme]', function(e) {
        e.preventDefault();
        setTheme($(this).data('theme'));
    });

    // ============ Token Suggestions ============
    const popularTokens = ['BTC', 'ETH', 'SOL', 'DOGE', 'ADA', 'DOT', 'LINK', 'LTC', 'BCH', 'XRP'];

    $('#tokenName').on('input', function() {
        const query = $(this).val().trim();
        const suggestions = popularTokens.filter(token => 
            token.toLowerCase().includes(query.toLowerCase())
        );
        
        const suggestionsHtml = suggestions.map(token => 
            `<div class="suggestion-item" data-token="${token}">${token}</div>`
        ).join('');

        $('#tokenSuggestions').html(suggestionsHtml).toggle(suggestions.length > 0 && query.length > 0);
    });

    $(document).on('click', '.suggestion-item', function() {
        $('#tokenName').val($(this).data('token'));
        $('#tokenSuggestions').hide();
    });

    // ============ Trade Management ============
    function createTradeEntry(tradeNumber) {
        return `
            <div class="trade-entry fade-in-up" data-trade="${tradeNumber}">
                <div class="trade-header">
                    <span class="trade-number">Trade #${tradeNumber}</span>
                    <button type="button" class="btn-remove" title="Remove Trade">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="trade-inputs">
                    <div class="input-group">
                        <label>Volume</label>
                        <input type="number" class="form-control volume-input" placeholder="0.00" step="0.001" required>
                    </div>
                    <div class="input-group">
                        <label>Entry Price</label>
                        <input type="number" class="form-control price-input" placeholder="0.000000" step="0.000001" required>
                    </div>
                    <div class="input-group">
                        <label>Leverage</label>
                        <input type="number" class="form-control leverage-input" placeholder="1" value="1" min="1" max="50" required>
                    </div>
                </div>
            </div>
        `;
    }

    $('#addTrade').click(function() {
        tradeCount++;
        $('#tradesContainer').append(createTradeEntry(tradeCount));
    });

    $(document).on('click', '.btn-remove', function() {
        if ($('.trade-entry').length > 1) {
            $(this).closest('.trade-entry').remove();
            updateTradeNumbers();
        } else {
            showAlert('You must have at least one trade entry!', 'warning');
        }
    });

    function updateTradeNumbers() {
        $('.trade-entry').each(function(index) {
            $(this).attr('data-trade', index + 1);
            $(this).find('.trade-number').text(`Trade #${index + 1}`);
        });
        tradeCount = $('.trade-entry').length;
    }

    $('#clearAll').click(function() {
        if (confirm('Clear all trades?')) {
            $('#tradesContainer').html(createTradeEntry(1));
            $('#results').hide();
            $('#tradeSuggestion').hide();
            tradeCount = 1;
            resetStats();
        }
    });

    function resetStats() {
        $('#currentPrice').text('Loading...');
        $('#averagePrice').text('$0.00');
        $('#totalVolume').text('0');
        $('#pnlStatus').text('-').removeClass('profit loss');
        $('#liquidationPrice').text('$0.00');
        $('#riskLevel').text('-');
    }

    // ============ Calculation ============
    $('#calculateBtn, #tradingForm').on('click submit', function(e) {
        e.preventDefault();
        calculateAverage();
    });

    function calculateAverage() {
        const tokenName = $('#tokenName').val().trim();
        if (!tokenName) {
            showAlert('Please enter a token name.', 'warning');
            return;
        }
        
        const trades = collectCurrentTrades();
        if (trades.length === 0) {
            showAlert('No valid trades!', 'danger');
            return;
        }

        showLoading(true);

        // Client-side calculation
        let totalWeightedValue = 0;
        let totalVolume = 0;
        const processedTrades = [];

        trades.forEach((trade, index) => {
            const effectiveVolume = trade.volume * trade.leverage;
            const totalValue = effectiveVolume * trade.price;

            processedTrades.push({
                trade_number: index + 1,
                volume: trade.volume,
                price: trade.price,
                leverage: trade.leverage,
                effective_volume: effectiveVolume,
                total_value: totalValue
            });

            totalWeightedValue += totalValue;
            totalVolume += effectiveVolume;
        });

        const averagePrice = totalWeightedValue / totalVolume;
        const data = {
            average_price: averagePrice,
            total_volume: totalVolume,
            trades: processedTrades
        };

        displayResults(data);
        showLoading(false);
        showAlert('Calculation complete!', 'success');
    }

    function collectCurrentTrades() {
        const trades = [];
        $('.trade-entry').each(function() {
            const volume = parseFloat($(this).find('.volume-input').val());
            const price = parseFloat($(this).find('.price-input').val());
            const leverage = parseFloat($(this).find('.leverage-input').val()) || 1;
            
            if (!isNaN(volume) && !isNaN(price) && volume > 0 && price > 0 && leverage >= 1) {
                trades.push({ volume, price, leverage });
            }
        });
        return trades;
    }

    function displayResults(data) {
        $('#averagePrice').text('$' + data.average_price.toFixed(6));
        $('#totalVolume').text(data.total_volume.toLocaleString());

        updateTradesTable(data.trades);
        
        if (priceFetcher) {
            fetchCurrentPriceAndCalculateMetrics($('#tokenName').val().trim(), data);
        }

        $('#results').show();
        $('#tradeSuggestion').show();
    }

    function updateTradesTable(trades) {
        let tableRows = '';
        trades.forEach(trade => {
            tableRows += `
                <tr>
                    <td>Trade ${trade.trade_number}</td>
                    <td>${trade.volume.toLocaleString()}</td>
                    <td>$${trade.price.toFixed(6)}</td>
                    <td>${trade.leverage}x</td>
                    <td>${trade.effective_volume.toLocaleString()}</td>
                    <td>${trade.total_value.toLocaleString()}</td>
                </tr>
            `;
        });
        $('#tradesTable').html(tableRows);
    }

    // ============ Price Analysis ============
    async function fetchCurrentPriceAndCalculateMetrics(tokenName, data) {
        if (!priceFetcher) return;
        
        try {
            $('#currentPrice').html('<div class="spinner"></div>');
            
            const priceData = await priceFetcher.getCurrentPrice(tokenName);
            const currentPrice = priceData.price;
            $('#currentPrice').text(priceFetcher.formatPrice(currentPrice));
            
            // Calculate metrics
            const totalLeverageWeight = data.trades.reduce((sum, trade) => sum + (trade.leverage * trade.effective_volume), 0);
            const avgLeverage = totalLeverageWeight / data.total_volume;
            const isLong = $('input[name="positionType"]:checked').val() === 'long';
            
            // P&L
            const pnlData = priceFetcher.calculatePnL(data.average_price, currentPrice, data.total_volume, isLong);
            $('#pnlStatus').removeClass('profit loss')
                          .addClass(pnlData.isProfit ? 'profit' : 'loss')
                          .text(priceFetcher.formatPnL(pnlData.totalPnL, pnlData.isProfit));
            $('#pnlPercentage').text(`${pnlData.percentage.toFixed(2)}%`);
            
            // Liquidation
            const liquidationMethod = $('#liquidationMethod').val() || 'hyperliquid';
            const liquidationPrice = priceFetcher.calculateLiquidationPriceByMethod(data.average_price, avgLeverage, isLong, liquidationMethod);
            $('#liquidationPrice').text(priceFetcher.formatPrice(liquidationPrice));
            
            // Risk
            const riskData = priceFetcher.calculateRiskLevel(currentPrice, liquidationPrice, data.average_price, isLong);
            $('#riskLevel').text(`${riskData.level} (${riskData.percentage.toFixed(1)}%)`);
            
        } catch (error) {
            $('#currentPrice').text('Error');
            showAlert(`Could not fetch price for ${tokenName}`, 'warning');
        }
    }

    $('#refreshPrice').click(function() {
        const tokenName = $('#tokenName').val().trim();
        const averagePrice = parseFloat($('#averagePrice').text().replace('$', ''));
        
        if (!tokenName || !averagePrice) {
            showAlert('Calculate average price first.', 'warning');
            return;
        }
        
        const currentTrades = collectCurrentTrades();
        if (currentTrades.length === 0) return;
        
        // Recalculate for refresh
        let totalWeightedValue = 0;
        let totalEffectiveVolume = 0;
        
        currentTrades.forEach(trade => {
            const effectiveVolume = trade.volume * trade.leverage;
            totalWeightedValue += effectiveVolume * trade.price;
            totalEffectiveVolume += effectiveVolume;
        });
        
        const refreshData = {
            average_price: totalWeightedValue / totalEffectiveVolume,
            total_volume: totalEffectiveVolume,
            trades: currentTrades.map((trade, index) => ({
                trade_number: index + 1,
                volume: trade.volume,
                price: trade.price,
                leverage: trade.leverage,
                effective_volume: trade.volume * trade.leverage,
                total_value: trade.volume * trade.leverage * trade.price
            }))
        };
        
        fetchCurrentPriceAndCalculateMetrics(tokenName, refreshData);
        showAlert('Price refreshed!', 'success');
    });

    // ============ Save/Load ============
    $('#saveTrades').click(function() {
        const tokenName = $('#tokenName').val().trim();
        if (!tokenName) {
            showAlert('Enter token name first.', 'warning');
            return;
        }
        
        const trades = collectCurrentTrades();
        if (trades.length === 0) {
            showAlert('No trades to save.', 'warning');
            return;
        }
        
        const saveData = {
            version: '2.0',
            timestamp: new Date().toISOString(),
            tokenName: tokenName,
            liquidationMethod: $('#liquidationMethod').val(),
            positionType: $('input[name="positionType"]:checked').val(),
            trades: trades.map((trade, index) => ({
                tradeNumber: index + 1,
                volume: trade.volume,
                price: trade.price,
                leverage: trade.leverage
            })),
            metadata: {
                totalTrades: trades.length,
                application: 'TradeMaster Pro'
            }
        };
        
        const jsonData = JSON.stringify(saveData, null, 2);
        const sanitizedTokenName = tokenName.replace(/[^a-zA-Z0-9]/g, '_');
        const filename = `${sanitizedTokenName}_trades_${getCurrentDateString()}.json`;
        
        downloadJSON(jsonData, filename);
        showAlert(`Saved ${trades.length} trades for ${tokenName}!`, 'success');
    });

    $('#loadTrades').click(() => $('#fileInput').click());

    $('#fileInput').change(function(event) {
        const file = event.target.files[0];
        if (!file || !file.name.endsWith('.json')) {
            showAlert('Select a valid JSON file.', 'danger');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const jsonData = JSON.parse(e.target.result);
                loadTradesFromJSON(jsonData);
            } catch (error) {
                showAlert('Invalid JSON file.', 'danger');
            }
        };
        reader.readAsText(file);
        $(this).val('');
    });

    function loadTradesFromJSON(jsonData) {
        if (!jsonData?.trades?.length) {
            showAlert('No trades found in file.', 'warning');
            return;
        }
        
        // Load settings
        if (jsonData.tokenName) $('#tokenName').val(jsonData.tokenName);
        if (jsonData.liquidationMethod) $('#liquidationMethod').val(jsonData.liquidationMethod);
        if (jsonData.positionType) $(`input[name="positionType"][value="${jsonData.positionType}"]`).prop('checked', true);
        
        // Load trades
        $('#tradesContainer').empty();
        jsonData.trades.forEach((trade, index) => {
            if (trade.volume > 0 && trade.price > 0) {
                const tradeHtml = createTradeEntry(index + 1);
                $('#tradesContainer').append(tradeHtml);
                
                const tradeElement = $(`.trade-entry[data-trade="${index + 1}"]`);
                tradeElement.find('.volume-input').val(trade.volume);
                tradeElement.find('.price-input').val(trade.price);
                tradeElement.find('.leverage-input').val(trade.leverage || 1);
            }
        });
        
        tradeCount = jsonData.trades.length;
        $('#results').hide();
        resetStats();
        
        showAlert(`Loaded ${jsonData.trades.length} trades${jsonData.tokenName ? ` for ${jsonData.tokenName}` : ''}!`, 'success');
    }

    // ============ Utility Functions ============
    function downloadJSON(jsonData, filename) {
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
    }

    function getCurrentDateString() {
        const now = new Date();
        return now.getFullYear() + 
               String(now.getMonth() + 1).padStart(2, '0') + 
               String(now.getDate()).padStart(2, '0') + '_' +
               String(now.getHours()).padStart(2, '0') + 
               String(now.getMinutes()).padStart(2, '0');
    }

    function showAlert(message, type = 'info') {
        const alertId = 'alert_' + Date.now();
        const icons = { success: 'check-circle', danger: 'exclamation-circle', warning: 'exclamation-triangle', info: 'info-circle' };
        
        const alertHtml = `
            <div class="alert alert-${type}" id="${alertId}">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-${icons[type] || 'info-circle'}"></i>
                    <span>${message}</span>
                    <button type="button" style="margin-left: auto; background: none; border: none; color: inherit; cursor: pointer;" onclick="document.getElementById('${alertId}').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        $('#alertContainer').append(alertHtml);
        setTimeout(() => $(`#${alertId}`).fadeOut(300, function() { $(this).remove(); }), 5000);
    }

    function showLoading(show) {
        $('#loadingOverlay').toggle(show);
    }

    // ============ Keyboard Shortcuts ============ 
    $(document).keydown(function(e) {
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 13) { e.preventDefault(); calculateAverage(); }
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 78) { e.preventDefault(); $('#addTrade').click(); }
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 83) { e.preventDefault(); $('#saveTrades').click(); }
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 79) { e.preventDefault(); $('#loadTrades').click(); }
    });

    // ============ Input Validation ============
    $(document).on('input', '.volume-input, .price-input, .leverage-input', function() {
        const value = parseFloat($(this).val());
        $(this).removeClass('is-invalid');
        
        if ($(this).hasClass('leverage-input')) {
            if (value < 1 || value > 50) $(this).addClass('is-invalid');
        } else {
            if (value <= 0 || isNaN(value)) $(this).addClass('is-invalid');
        }
    });

    $(document).on('blur', '.volume-input, .price-input', function() {
        const value = parseFloat($(this).val());
        if (!isNaN(value)) {
            $(this).val($(this).hasClass('price-input') ? value.toFixed(6) : value.toFixed(3));
        }
    });

    // Initialize
    initializeTheme();
    resetStats();
    console.log('TradeMaster Pro initialized!');
});