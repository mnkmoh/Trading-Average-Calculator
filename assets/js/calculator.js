$(document).ready(function() {
    let tradeCount = 1;
    let exitTradeCount = 0;
    let charts = {
        priceVolume: null,
        volumeDistribution: null,
        tradeAnalysis: null,
        entryExit: null,
        profitDistribution: null
    };
    
    // Initialize price fetcher
    let priceFetcher = null;
    if (typeof PriceFetcher !== 'undefined') {
        priceFetcher = new PriceFetcher();
    } else {
        console.warn('PriceFetcher not loaded, price features will be disabled');
    }
    
    // Check for SES environment
    if (typeof window.SES !== 'undefined' || typeof window.lockdown !== 'undefined') {
        console.warn('SES (Secure ECMAScript) detected. Some features may be restricted.');
    }

    // Add new trade row
    $('#addTrade').click(function() {
        tradeCount++;
        const newTradeRow = `
            <div class="trade-row mb-3 p-3 border rounded fade-in">
                <div class="row">
                    <div class="col-md-3">
                        <label class="form-label">Volume</label>
                        <input type="number" step="0.001" class="form-control volume-input" placeholder="Enter volume" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Entry Price</label>
                        <input type="number" step="0.000001" class="form-control price-input" placeholder="Enter price" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Leverage</label>
                        <input type="number" step="1" class="form-control leverage-input" placeholder="Enter leverage" value="1" required>
                    </div>
                    <div class="col-md-3 d-flex align-items-end">
                        <button type="button" class="btn btn-danger remove-trade" title="Remove Trade">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        $('#tradesContainer').append(newTradeRow);
        
        // Initialize tooltips for new elements
        initializeTooltips();
    });

    // Remove trade row
    $(document).on('click', '.remove-trade', function() {
        if ($('.trade-row').length > 1) {
            $(this).closest('.trade-row').fadeOut(300, function() {
                $(this).remove();
                tradeCount--;
            });
        } else {
            showAlert('You must have at least one trade entry!', 'warning');
        }
    });

    // Add new exit trade row
    $('#addExitTrade').click(function() {
        exitTradeCount++;
        const newExitTradeRow = `
            <div class="exit-trade-row mb-3 p-3 border rounded fade-in" style="background-color: #fff3cd;">
                <div class="row">
                    <div class="col-md-4">
                        <label class="form-label">Exit Volume</label>
                        <input type="number" step="0.001" class="form-control exit-volume-input" placeholder="Enter exit volume" required>
                        <small class="form-text text-muted">Tokens sold</small>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Exit Price</label>
                        <input type="number" step="0.000001" class="form-control exit-price-input" placeholder="Enter exit price" required>
                        <small class="form-text text-muted">Sale price per token</small>
                    </div>
                    <div class="col-md-4 d-flex align-items-end">
                        <button type="button" class="btn btn-warning remove-exit-trade" title="Remove Exit Trade">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        $('#exitTradesContainer').append(newExitTradeRow);
        
        // Initialize tooltips for new elements
        initializeTooltips();
    });

    // Remove exit trade row
    $(document).on('click', '.remove-exit-trade', function() {
        $(this).closest('.exit-trade-row').fadeOut(300, function() {
            $(this).remove();
            exitTradeCount--;
        });
    });

    // Clear all exit trades
    $('#clearExitTrades').click(function() {
        if (confirm('Are you sure you want to clear all exit trades?')) {
            $('#exitTradesContainer').empty();
            exitTradeCount = 0;
            $('#profitResults').addClass('d-none');
            $('#profitChartsSection').addClass('d-none');
        }
    });

    // Calculate Profit/Loss button
    $('#calculateProfit').click(function() {
        const submitBtn = $(this);
        const originalText = submitBtn.html();
        
        // Show loading state
        submitBtn.html('<span class="loading"></span> Calculating...');
        submitBtn.prop('disabled', true);
        
        // Simulate calculation delay for better UX
        setTimeout(() => {
            calculateProfitLoss();
            submitBtn.html(originalText);
            submitBtn.prop('disabled', false);
        }, 800);
    });
    // Clear all trades (updated to include exit trades)
    $('#clearAll').click(function() {
        if (confirm('Are you sure you want to clear all trades and exit positions?')) {
            $('#tradesContainer').html(`
                <div class="trade-row mb-3 p-3 border rounded">
                    <div class="row">
                        <div class="col-md-3">
                            <label class="form-label">Volume</label>
                            <input type="number" step="0.001" class="form-control volume-input" placeholder="Enter volume" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Entry Price</label>
                            <input type="number" step="0.000001" class="form-control price-input" placeholder="Enter price" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Leverage</label>
                            <input type="number" step="1" class="form-control leverage-input" placeholder="Enter leverage" value="1" required>
                        </div>
                        <div class="col-md-3 d-flex align-items-end">
                            <button type="button" class="btn btn-danger remove-trade" title="Remove Trade">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `);
            
            // Clear exit trades
            $('#exitTradesContainer').empty();
            
            $('#results').addClass('d-none');
            $('#profitResults').addClass('d-none');
            $('#profitChartsSection').addClass('d-none');
            
            // Clear charts
            clearCharts();
            
            tradeCount = 1;
            exitTradeCount = 0;
            initializeTooltips();
        }
    });

    // Form submission
    $('#tradingForm').submit(function(e) {
        e.preventDefault();
        
        const submitBtn = $(this).find('button[type="submit"]');
        const originalText = submitBtn.html();
        
        // Show loading state
        submitBtn.html('<span class="loading"></span> Calculating...');
        submitBtn.prop('disabled', true);
        
        // Simulate calculation delay for better UX
        setTimeout(() => {
            calculateAverage();
            submitBtn.html(originalText);
            submitBtn.prop('disabled', false);
        }, 800);
    });

    // Real-time validation (updated to include exit trades)
    $(document).on('input', '.volume-input, .price-input, .leverage-input, .exit-volume-input, .exit-price-input', function() {
        const value = parseFloat($(this).val());
        const field = $(this);
        
        if (field.hasClass('leverage-input')) {
            if (value < 1) {
                field.addClass('is-invalid');
            } else {
                field.removeClass('is-invalid');
            }
        } else {
            if (value <= 0 || isNaN(value)) {
                field.addClass('is-invalid');
            } else {
                field.removeClass('is-invalid');
            }
        }
    });

    function calculateAverage() {
        const tokenName = $('#tokenName').val().trim();
        
        if (!tokenName) {
            showAlert('Please enter a token name before calculating.', 'warning');
            $('#tokenName').focus();
            return;
        }
        
        const trades = [];
        let hasErrors = false;

        // Collect all trade data
        $('.trade-row').each(function(index) {
            const volume = parseFloat($(this).find('.volume-input').val());
            const price = parseFloat($(this).find('.price-input').val());
            const leverage = parseFloat($(this).find('.leverage-input').val()) || 1;

            // Client-side validation
            if (isNaN(volume) || volume <= 0) {
                showAlert(`Invalid volume in trade ${index + 1}`, 'danger');
                hasErrors = true;
                return;
            }
            if (isNaN(price) || price <= 0) {
                showAlert(`Invalid price in trade ${index + 1}`, 'danger');
                hasErrors = true;
                return;
            }
            if (isNaN(leverage) || leverage < 1) {
                showAlert(`Invalid leverage in trade ${index + 1}`, 'danger');
                hasErrors = true;
                return;
            }

            trades.push({
                volume: volume,
                price: price,
                leverage: leverage
            });
        });

        if (hasErrors) {
            return;
        }

        if (trades.length === 0) {
            showAlert('No valid trades to calculate!', 'danger');
            return;
        }

        // Try server-side calculation first, fallback to client-side
        console.log('Starting calculation with trades:', trades);
        
        calculateWithAPI(trades)
            .then(result => {
                console.log('API calculation result:', result);
                if (result.success) {
                    displayAPIResults(result.data);
                    showAlert('Average price calculated successfully!', 'success');
                } else {
                    throw new Error(result.message || 'Server calculation failed');
                }
            })
            .catch(error => {
                console.warn('API calculation failed, using client-side:', error);
                calculateClientSide(trades);
            });
    }

    function calculateWithAPI(trades) {
        return fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'calculate',
                trades: trades
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        });
    }

    function calculateClientSide(trades) {
        let totalWeightedValue = 0;
        let totalVolume = 0;
        const processedTrades = [];

        trades.forEach((trade, index) => {
            const effectiveVolume = trade.volume * trade.leverage;
            const totalValue = effectiveVolume * trade.price;

            processedTrades.push({
                index: index + 1,
                volume: trade.volume,
                price: trade.price,
                leverage: trade.leverage,
                effectiveVolume: effectiveVolume,
                totalValue: totalValue
            });

            totalWeightedValue += totalValue;
            totalVolume += effectiveVolume;
        });

        if (totalVolume === 0) {
            showAlert('Total volume cannot be zero!', 'danger');
            return;
        }

        const averagePrice = totalWeightedValue / totalVolume;
        displayResults(processedTrades, averagePrice, totalVolume);
        showAlert('Average price calculated successfully! (Client-side calculation)', 'success');
    }

    function displayAPIResults(data) {
        const tokenName = $('#tokenName').val().trim();
        
        // Update token name in results header
        $('#resultTokenName').text(tokenName || 'Unknown Token');
        
        // Update main results
        $('#averagePrice').text('$' + data.average_price.toFixed(6));
        $('#totalVolume').text(data.total_volume.toLocaleString());
        
        // Fetch current price and calculate additional metrics
        fetchCurrentPriceAndCalculateMetrics(tokenName, data);

        // Update trades table
        let tableRows = '';
        data.trades.forEach(trade => {
            tableRows += `
                <tr>
                    <td><strong>Trade ${trade.trade_number}</strong></td>
                    <td>$${trade.volume.toLocaleString()}</td>
                    <td>$${trade.price.toFixed(6)}</td>
                    <td>${trade.leverage}x</td>
                    <td class="text-primary"><strong>$${trade.effective_volume.toLocaleString()}</strong></td>
                    <td class="text-success"><strong>${trade.total_value.toLocaleString()}</strong></td>
                </tr>
            `;
        });
        $('#tradesTable').html(tableRows);

        // Show additional statistics if available
        if (data.statistics) {
            displayStatistics(data.statistics);
        }

        // Render charts
        try {
            renderCharts(data);
        } catch (error) {
            console.warn('Chart rendering failed, trying fallback:', error);
            if (window.SESTrading && window.SESTrading.renderFallbackCharts) {
                window.SESTrading.renderFallbackCharts(data);
            }
        }

        // Show results section with animation
        $('#results').removeClass('d-none').addClass('bounce-in');
        
        // Scroll to results
        $('html, body').animate({
            scrollTop: $('#results').offset().top - 100
        }, 500);
    }

    function displayResults(trades, averagePrice, totalVolume) {
        const tokenName = $('#tokenName').val().trim();
        
        // Update token name in results header
        $('#resultTokenName').text(tokenName || 'Unknown Token');
        
        // Update main results
        $('#averagePrice').text('$' + averagePrice.toFixed(6));
        $('#totalVolume').text(totalVolume.toLocaleString());
        
        // Create data object for price fetching
        const data = {
            average_price: averagePrice,
            total_volume: totalVolume,
            trades: trades.map(trade => ({
                trade_number: trade.index,
                volume: trade.volume,
                price: trade.price,
                leverage: trade.leverage,
                effective_volume: trade.effectiveVolume,
                total_value: trade.totalValue
            }))
        };
        
        // Fetch current price and calculate additional metrics
        fetchCurrentPriceAndCalculateMetrics(tokenName, data);

        // Update trades table
        let tableRows = '';
        trades.forEach(trade => {
            tableRows += `
                <tr>
                    <td><strong>Trade ${trade.index}</strong></td>
                    <td>${trade.volume.toLocaleString()}</td>
                    <td>$${trade.price.toFixed(6)}</td>
                    <td>${trade.leverage}x</td>
                    <td class="text-primary"><strong>${trade.effectiveVolume.toLocaleString()}</strong></td>
                    <td class="text-success"><strong>$${trade.totalValue.toLocaleString()}</strong></td>
                </tr>
            `;
        });
        $('#tradesTable').html(tableRows);

        // Convert client-side data to API format for charts
        const chartData = {
            trades: trades.map(trade => ({
                trade_number: trade.index,
                volume: trade.volume,
                price: trade.price,
                leverage: trade.leverage,
                effective_volume: trade.effectiveVolume,
                total_value: trade.totalValue
            })),
            average_price: averagePrice,
            total_volume: totalVolume
        };

        // Render charts
        renderCharts(chartData);

        // Show results section with animation
        $('#results').removeClass('d-none').addClass('bounce-in');
        
        // Scroll to results
        $('html, body').animate({
            scrollTop: $('#results').offset().top - 100
        }, 500);
    }

    function showAlert(message, type) {
        // Remove existing alerts
        $('.alert').remove();
        
        const alertHtml = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'exclamation-circle'} me-2"></i>
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        
        $('.card-body').prepend(alertHtml);
        
        // Auto-hide success alerts
        if (type === 'success') {
            setTimeout(() => {
                $('.alert-success').fadeOut();
            }, 3000);
        }
    }

    function initializeTooltips() {
        // Initialize Bootstrap tooltips
        $('[title]').tooltip({
            placement: 'top'
        });
    }

    // Format number inputs on blur
    $(document).on('blur', '.volume-input, .price-input', function() {
        const value = parseFloat($(this).val());
        if (!isNaN(value)) {
            try {
                if ($(this).hasClass('price-input')) {
                    $(this).val(value.toFixed(6));
                } else {
                    $(this).val(value.toFixed(3));
                }
            } catch (e) {
                // Fallback for restricted environments
                $(this).val(value.toString());
            }
        }
    });

    // Keyboard shortcuts
    $(document).keydown(function(e) {
        // Ctrl/Cmd + Enter to calculate
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 13) {
            e.preventDefault();
            $('#tradingForm').submit();
        }
        
        // Ctrl/Cmd + N to add new trade
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 78) {
            e.preventDefault();
            $('#addTrade').click();
        }
        
        // Ctrl/Cmd + S to save trades
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 83) {
            e.preventDefault();
            $('#saveTrades').click();
        }
        
        // Ctrl/Cmd + O to load trades
        if ((e.ctrlKey || e.metaKey) && e.keyCode === 79) {
            e.preventDefault();
            $('#loadTrades').click();
        }
    });

    // Save Trades functionality
    $('#saveTrades').click(function() {
        const tokenName = $('#tokenName').val().trim();
        
        console.log('Save function triggered. Token name:', tokenName);
        
        if (!tokenName) {
            showAlert('Please enter a token name before saving.', 'warning');
            $('#tokenName').focus();
            return;
        }
        
        const trades = collectCurrentTrades();
        
        if (trades.length === 0) {
            showAlert('No trades to save. Please add some trades first.', 'warning');
            return;
        }
        
        // Create save data object
        const saveData = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            tokenName: tokenName,
            trades: trades,
            metadata: {
                totalTrades: trades.length,
                application: 'Trading Average Calculator',
                savedBy: 'User',
                tokenSymbol: tokenName.toUpperCase()
            }
        };
        
        console.log('Save data object created:', saveData);
        
        // Convert to JSON
        const jsonData = JSON.stringify(saveData, null, 2);
        
        console.log('JSON data to save:', jsonData);
        
        // Create filename with token name
        const sanitizedTokenName = tokenName.replace(/[^a-zA-Z0-9]/g, '_');
        const filename = `${sanitizedTokenName}_trades_${getCurrentDateString()}.json`;
        
        console.log('Filename:', filename);
        
        // Create and download file
        downloadJSON(jsonData, filename);
        
        showAlert(`Successfully saved ${trades.length} trades for ${tokenName} to JSON file.`, 'success');
    });
    
    // Load Trades functionality
    $('#loadTrades').click(function() {
        $('#fileInput').click();
    });
    
    // File input change handler
    $('#fileInput').change(function(event) {
        const file = event.target.files[0];
        
        if (!file) {
            return;
        }
        
        if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
            showAlert('Please select a valid JSON file.', 'danger');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const jsonData = JSON.parse(e.target.result);
                loadTradesFromJSON(jsonData);
            } catch (error) {
                console.error('Error parsing JSON:', error);
                showAlert('Invalid JSON file format. Please check the file.', 'danger');
            }
        };
        
        reader.onerror = function() {
            showAlert('Error reading file. Please try again.', 'danger');
        };
        
        reader.readAsText(file);
        
        // Reset file input
        $(this).val('');
    });
    
    // Helper function to collect current trades
    function collectCurrentTrades() {
        const trades = [];
        
        $('.trade-row').each(function(index) {
            const volume = parseFloat($(this).find('.volume-input').val());
            const price = parseFloat($(this).find('.price-input').val());
            const leverage = parseFloat($(this).find('.leverage-input').val()) || 1;
            
            // Only collect valid trades
            if (!isNaN(volume) && !isNaN(price) && volume > 0 && price > 0 && leverage >= 1) {
                trades.push({
                    tradeNumber: index + 1,
                    volume: volume,
                    price: price,
                    leverage: leverage
                });
            }
        });
        
        return trades;
    }
    
    // Helper function to download JSON
    function downloadJSON(jsonData, filename) {
        console.log('downloadJSON function called');
        console.log('JSON data length:', jsonData.length);
        console.log('Filename:', filename);
        console.log('JSON data preview:', jsonData.substring(0, 200) + '...');
        
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        window.URL.revokeObjectURL(url);
        
        console.log('Download triggered successfully');
    }
    
    // Helper function to get current date string
    function getCurrentDateString() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        
        return `${year}${month}${day}_${hours}${minutes}`;
    }
    
    // Function to load trades from JSON data
    function loadTradesFromJSON(jsonData) {
        // Validate JSON structure
        if (!jsonData || !jsonData.trades || !Array.isArray(jsonData.trades)) {
            showAlert('Invalid JSON format. Missing trades data.', 'danger');
            return;
        }
        
        const trades = jsonData.trades;
        
        if (trades.length === 0) {
            showAlert('No trades found in the JSON file.', 'warning');
            return;
        }
        
        // Load token name if available
        if (jsonData.tokenName) {
            $('#tokenName').val(jsonData.tokenName);
        }
        
        // Clear existing trades
        $('#tradesContainer').empty();
        
        // Add trades from JSON
        trades.forEach((trade, index) => {
            // Validate trade data
            if (!trade.volume || !trade.price || trade.volume <= 0 || trade.price <= 0) {
                console.warn(`Skipping invalid trade ${index + 1}:`, trade);
                return;
            }
            
            const leverage = trade.leverage || 1;
            
            const tradeRow = `
                <div class="trade-row mb-3 p-3 border rounded fade-in">
                    <div class="row">
                        <div class="col-md-3">
                            <label class="form-label">Volume</label>
                            <input type="number" step="0.001" class="form-control volume-input" placeholder="Enter volume" value="${trade.volume}" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Entry Price</label>
                            <input type="number" step="0.01" class="form-control price-input" placeholder="Enter price" value="${trade.price}" required>
                        </div>
                        <div class="col-md-3">
                            <label class="form-label">Leverage</label>
                            <input type="number" step="1" class="form-control leverage-input" placeholder="Enter leverage" value="${leverage}" required>
                        </div>
                        <div class="col-md-3 d-flex align-items-end">
                            <button type="button" class="btn btn-danger remove-trade" title="Remove Trade">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            $('#tradesContainer').append(tradeRow);
        });
        
        // Update trade count
        tradeCount = trades.length;
        
        // Hide results section
        $('#results').addClass('d-none');
        
        // Show success message with file info
        let message = `Successfully loaded ${trades.length} trades`;
        if (jsonData.tokenName) {
            message += ` for ${jsonData.tokenName}`;
        }
        message += ` from JSON file.`;
        
        if (jsonData.timestamp) {
            const savedDate = new Date(jsonData.timestamp).toLocaleString();
            message += ` (Saved: ${savedDate})`;
        }
        
        showAlert(message, 'success');
        
        // Initialize tooltips for new elements
        initializeTooltips();
    }
    
    // Trade Suggestion Calculator
    $('#calculateSuggestion').click(function() {
        calculateTradeSuggestion();
    });
    
    // Add suggested trade to the form
    $('#addSuggestedTrade').click(function() {
        addSuggestedTradeToForm();
    });
    
    function calculateTradeSuggestion() {
        const targetPrice = parseFloat($('#targetPrice').val());
        const newEntryPrice = parseFloat($('#newEntryPrice').val());
        
        // Validation
        if (isNaN(targetPrice) || targetPrice <= 0) {
            showAlert('Please enter a valid target average price.', 'warning');
            return;
        }
        
        if (isNaN(newEntryPrice) || newEntryPrice <= 0) {
            showAlert('Please enter a valid new entry price.', 'warning');
            return;
        }
        
        // Get current trades data
        const currentTrades = collectCurrentTrades();
        
        if (currentTrades.length === 0) {
            showAlert('Please add some trades first before calculating suggestions.', 'warning');
            return;
        }
        
        // Calculate current totals
        let currentTotalValue = 0;
        let currentTotalVolume = 0;
        let averageLeverage = 0;
        
        currentTrades.forEach(trade => {
            const effectiveVolume = trade.volume * trade.leverage;
            currentTotalValue += effectiveVolume * trade.price;
            currentTotalVolume += effectiveVolume;
            averageLeverage += trade.leverage;
        });
        
        averageLeverage = averageLeverage / currentTrades.length;
        const currentAveragePrice = currentTotalValue / currentTotalVolume;
        
        console.log('Current Average Price:', currentAveragePrice);
        console.log('Target Price:', targetPrice);
        console.log('New Entry Price:', newEntryPrice);
        
        // Check if target is achievable and provide helpful guidance
        let errorMessage = '';
        
        if (Math.abs(newEntryPrice - targetPrice) < 0.000001) {
            errorMessage = 'New entry price cannot be equal to target price.';
        } else if (Math.abs(newEntryPrice - currentAveragePrice) < 0.000001) {
            errorMessage = 'New entry price cannot be equal to current average price.';
        } else if (newEntryPrice > currentAveragePrice && targetPrice > currentAveragePrice) {
            if (targetPrice <= newEntryPrice) {
                errorMessage = `Target price ($${targetPrice.toFixed(6)}) must be higher than new entry price ($${newEntryPrice.toFixed(6)}) when both are above current average ($${currentAveragePrice.toFixed(6)}).`;
            }
        } else if (newEntryPrice < currentAveragePrice && targetPrice < currentAveragePrice) {
            if (targetPrice >= newEntryPrice) {
                errorMessage = `Target price ($${targetPrice.toFixed(6)}) must be lower than new entry price ($${newEntryPrice.toFixed(6)}) when both are below current average ($${currentAveragePrice.toFixed(6)}).`;
            }
        } else if (newEntryPrice > currentAveragePrice && targetPrice < currentAveragePrice) {
            errorMessage = `Cannot reach target price ($${targetPrice.toFixed(6)}) below current average ($${currentAveragePrice.toFixed(6)}) by buying above average at $${newEntryPrice.toFixed(6)}.`;
        } else if (newEntryPrice < currentAveragePrice && targetPrice > currentAveragePrice) {
            errorMessage = `Cannot reach target price ($${targetPrice.toFixed(6)}) above current average ($${currentAveragePrice.toFixed(6)}) by buying below average at $${newEntryPrice.toFixed(6)}.`;
        }
        
        if (errorMessage) {
            showAlert(errorMessage, 'danger');
            
            // Provide helpful suggestions
            let suggestion = '';
            if (targetPrice < currentAveragePrice) {
                suggestion = `💡 Suggestion: To lower average to $${targetPrice.toFixed(6)}, enter a price below $${currentAveragePrice.toFixed(6)}.`;
            } else {
                suggestion = `💡 Suggestion: To raise average to $${targetPrice.toFixed(6)}, enter a price above $${currentAveragePrice.toFixed(6)}.`;
            }
            
            setTimeout(() => {
                showAlert(suggestion, 'info');
            }, 2000);
            
            return;
        }
        
        // Calculate required effective volume for new trade
        // Formula: targetPrice = (currentTotalValue + newEffectiveVolume * newEntryPrice) / (currentTotalVolume + newEffectiveVolume)
        // Solving for newEffectiveVolume:
        // newEffectiveVolume = (targetPrice * currentTotalVolume - currentTotalValue) / (newEntryPrice - targetPrice)
        
        const numerator = targetPrice * currentTotalVolume - currentTotalValue;
        const denominator = newEntryPrice - targetPrice;
        
        if (Math.abs(denominator) < 0.000001) {
            showAlert('Cannot calculate suggestion: new entry price is too close to target price.', 'danger');
            return;
        }
        
        const requiredEffectiveVolume = numerator / denominator;
        
        console.log('Calculation details:');
        console.log('- Current Average:', currentAveragePrice.toFixed(6));
        console.log('- Target Price:', targetPrice.toFixed(6));
        console.log('- New Entry Price:', newEntryPrice.toFixed(6));
        console.log('- Numerator:', numerator.toFixed(6));
        console.log('- Denominator:', denominator.toFixed(6));
        console.log('- Required Effective Volume:', requiredEffectiveVolume.toFixed(6));
        
        if (requiredEffectiveVolume <= 0) {
            let explanation = '';
            if (numerator <= 0 && denominator > 0) {
                explanation = 'The target price is not achievable with the current positions and new entry price.';
            } else if (numerator > 0 && denominator < 0) {
                explanation = 'Mathematical conflict: target and entry prices create impossible scenario.';
            } else {
                explanation = 'The calculation resulted in zero or negative volume requirement.';
            }
            
            showAlert(`Cannot calculate valid suggestion: ${explanation}`, 'danger');
            
            // Show helpful information
            setTimeout(() => {
                showAlert(`📊 Current average: $${currentAveragePrice.toFixed(6)} | Target: $${targetPrice.toFixed(6)} | Entry: $${newEntryPrice.toFixed(6)}`, 'info');
            }, 1500);
            
            return;
        }
        
        // Use average leverage from existing trades
        const suggestedLeverage = Math.max(1, Math.round(averageLeverage));
        const suggestedVolume = requiredEffectiveVolume / suggestedLeverage;
        
        // Calculate new totals for verification
        const newTotalValue = currentTotalValue + requiredEffectiveVolume * newEntryPrice;
        const newTotalVolume = currentTotalVolume + requiredEffectiveVolume;
        const calculatedAveragePrice = newTotalValue / newTotalVolume;
        
        // Display results
        displaySuggestionResults({
            suggestedVolume: suggestedVolume,
            suggestedLeverage: suggestedLeverage,
            newAveragePrice: calculatedAveragePrice,
            totalEffectiveVolume: newTotalVolume,
            newEntryPrice: newEntryPrice
        });
        
        // Store for adding to form
        window.lastSuggestion = {
            volume: suggestedVolume,
            price: newEntryPrice,
            leverage: suggestedLeverage
        };
        
        showAlert('Trade suggestion calculated successfully!', 'success');
    }
    
    function displaySuggestionResults(results) {
        $('#suggestedVolume').text(results.suggestedVolume.toFixed(3));
        $('#suggestedLeverage').text(results.suggestedLeverage + 'x');
        $('#newAveragePrice').text('$' + results.newAveragePrice.toFixed(6));
        $('#totalEffectiveVolume').text(results.totalEffectiveVolume.toLocaleString());
        
        $('#suggestionResults').removeClass('d-none').addClass('fade-in');
        
        // Scroll to results
        $('html, body').animate({
            scrollTop: $('#suggestionResults').offset().top - 100
        }, 500);
    }
    
    function addSuggestedTradeToForm() {
        if (!window.lastSuggestion) {
            showAlert('No suggestion available. Please calculate a suggestion first.', 'warning');
            return;
        }
        
        const suggestion = window.lastSuggestion;
        
        // Add new trade row
        const newTradeRow = `
            <div class="trade-row mb-3 p-3 border rounded bounce-in">
                <div class="row">
                    <div class="col-md-3">
                        <label class="form-label">Volume</label>
                        <input type="number" step="0.001" class="form-control volume-input" placeholder="Enter volume" value="${suggestion.volume.toFixed(3)}" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Entry Price</label>
                        <input type="number" step="0.000001" class="form-control price-input" placeholder="Enter price" value="${suggestion.price.toFixed(6)}" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Leverage</label>
                        <input type="number" step="1" class="form-control leverage-input" placeholder="Enter leverage" value="${suggestion.leverage}" required>
                    </div>
                    <div class="col-md-3 d-flex align-items-end">
                        <button type="button" class="btn btn-danger remove-trade" title="Remove Trade">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        $('#tradesContainer').append(newTradeRow);
        tradeCount++;
        
        // Clear suggestion inputs
        $('#targetPrice').val('');
        $('#newEntryPrice').val('');
        $('#suggestionResults').addClass('d-none');
        
        showAlert('Suggested trade added successfully! You can now calculate the average.', 'success');
        
        // Initialize tooltips for new elements
        initializeTooltips();
        
        // Clear stored suggestion
        window.lastSuggestion = null;
    }

    // Initialize tooltips on page load
    initializeTooltips();
    
    /**
     * Fetch current price and calculate additional metrics
     */
    async function fetchCurrentPriceAndCalculateMetrics(tokenName, data) {
        if (!priceFetcher || !tokenName) {
            $('#currentPrice').text('N/A');
            $('#pnlStatus').text('N/A');
            $('#liquidationPrice').text('N/A');
            $('#riskLevel').text('N/A');
            return;
        }
        
        try {
            // Show loading state
            $('#currentPrice').html('<div class="spinner-border spinner-border-sm" role="status"></div>');
            
            // Fetch current price
            const priceData = await priceFetcher.getCurrentPrice(tokenName);
            const currentPrice = priceData.price;
            
            // Update current price display
            $('#currentPrice').text(priceFetcher.formatPrice(currentPrice));
            
            // Calculate average leverage
            const totalLeverageWeight = data.trades.reduce((sum, trade) => sum + (trade.leverage * trade.effective_volume), 0);
            const avgLeverage = totalLeverageWeight / data.total_volume;
            
            // Calculate P&L
            const pnlData = priceFetcher.calculatePnL(data.average_price, currentPrice, data.total_volume, true);
            
            // Update P&L display
            const pnlClass = pnlData.isProfit ? 'text-success' : 'text-danger';
            $('#pnlStatus').removeClass('text-success text-danger').addClass(pnlClass);
            $('#pnlStatus').text(priceFetcher.formatPnL(pnlData.totalPnL, pnlData.isProfit));
            $('#pnlPercentage').text(`${pnlData.percentage.toFixed(2)}%`);
            
            // Update liquidation method display
            const liquidationMethod = $('#liquidationMethod').val() || 'hyperliquid';
            $('#liquidationMethodDisplay').text(liquidationMethod === 'hyperliquid' ? 'Hyperliquid' : 'Generic');
            
            // Calculate liquidation price using selected method
            const liquidationPrice = priceFetcher.calculateLiquidationPriceByMethod(data.average_price, avgLeverage, true, liquidationMethod);
            $('#liquidationPrice').text(priceFetcher.formatPrice(liquidationPrice));
            
            // Calculate risk level
            const riskData = priceFetcher.calculateRiskLevel(currentPrice, liquidationPrice, data.average_price, true);
            $('#riskLevel').removeClass('text-success text-warning text-danger')
                          .addClass(`text-${riskData.color}`)
                          .text(`${riskData.level} (${riskData.percentage.toFixed(1)}%)`);
            
            console.log('Price metrics calculated:', {
                currentPrice,
                avgLeverage,
                liquidationMethod,
                pnlData,
                liquidationPrice,
                riskData,
                maintenanceMargin: priceFetcher.getHyperliquidMaintenanceMargin(avgLeverage)
            });
            
        } catch (error) {
            console.error('Error fetching price data:', error);
            $('#currentPrice').text('Error');
            $('#pnlStatus').text('N/A');
            $('#liquidationPrice').text('N/A');
            $('#riskLevel').text('Error');
            
            // Show user-friendly error message
            showAlert(`Could not fetch current price for ${tokenName}. Please check the token symbol.`, 'warning');
        }
    }
    
    // Refresh price button functionality
    $(document).on('click', '#refreshPrice', function() {
        const tokenName = $('#tokenName').val().trim();
        
        if (!tokenName) {
            showAlert('Please enter a token name first.', 'warning');
            return;
        }
        
        // Check if we have calculated data
        const averagePrice = $('#averagePrice').text().replace('$', '');
        const totalVolume = $('#totalVolume').text().replace(/,/g, '');
        
        if (averagePrice === '0.00' || !averagePrice) {
            showAlert('Please calculate average price first.', 'warning');
            return;
        }
        
        // Create minimal data object for refresh
        const currentTrades = collectCurrentTrades();
        if (currentTrades.length === 0) {
            showAlert('No trade data available for price refresh.', 'warning');
            return;
        }
        
        // Calculate effective data
        let totalWeightedValue = 0;
        let totalEffectiveVolume = 0;
        const processedTrades = [];
        
        currentTrades.forEach((trade, index) => {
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
            totalEffectiveVolume += effectiveVolume;
        });
        
        const refreshData = {
            average_price: totalWeightedValue / totalEffectiveVolume,
            total_volume: totalEffectiveVolume,
            trades: processedTrades
        };
        
        // Refresh price data
        fetchCurrentPriceAndCalculateMetrics(tokenName, refreshData);
        
        showAlert('Price data refreshed!', 'success');
    });
    
    // Compare liquidation methods
    $(document).on('click', '#compareLiquidation', function() {
        const tokenName = $('#tokenName').val().trim();
        const averagePrice = parseFloat($('#averagePrice').text().replace('$', ''));
        
        if (!tokenName || !averagePrice || averagePrice === 0) {
            showAlert('Please calculate average price first.', 'warning');
            return;
        }
        
        // Get current trades to calculate average leverage
        const currentTrades = collectCurrentTrades();
        if (currentTrades.length === 0) {
            showAlert('No trade data available.', 'warning');
            return;
        }
        
        // Calculate average leverage
        let totalLeverageWeight = 0;
        let totalEffectiveVolume = 0;
        
        currentTrades.forEach(trade => {
            const effectiveVolume = trade.volume * trade.leverage;
            totalLeverageWeight += trade.leverage * effectiveVolume;
            totalEffectiveVolume += effectiveVolume;
        });
        
        const avgLeverage = totalLeverageWeight / totalEffectiveVolume;
        
        // Calculate with both methods
        const hyperliquidPrice = priceFetcher.calculateLiquidationPriceByMethod(averagePrice, avgLeverage, true, 'hyperliquid');
        const genericPrice = priceFetcher.calculateLiquidationPriceByMethod(averagePrice, avgLeverage, true, 'generic');
        const difference = Math.abs(hyperliquidPrice - genericPrice);
        const differencePercent = ((difference / averagePrice) * 100).toFixed(2);
        
        // Get maintenance margin info
        const mmr = priceFetcher.getHyperliquidMaintenanceMargin(avgLeverage);
        
        const comparisonHtml = `
            <div class="alert alert-info">
                <h6><i class="fas fa-balance-scale me-2"></i>Liquidation Price Comparison</h6>
                <div class="row">
                    <div class="col-md-6">
                        <strong>Hyperliquid Method:</strong><br>
                        <span class="text-primary">${priceFetcher.formatPrice(hyperliquidPrice)}</span><br>
                        <small>MMR: ${(mmr * 100).toFixed(2)}% for ${avgLeverage.toFixed(1)}x leverage</small>
                    </div>
                    <div class="col-md-6">
                        <strong>Generic Method:</strong><br>
                        <span class="text-secondary">${priceFetcher.formatPrice(genericPrice)}</span><br>
                        <small>Standard 1% maintenance margin</small>
                    </div>
                </div>
                <hr>
                <div class="text-center">
                    <strong>Difference:</strong> ${priceFetcher.formatPrice(difference)} (${differencePercent}%)<br>
                    <small class="text-muted">Entry Price: ${priceFetcher.formatPrice(averagePrice)} | Leverage: ${avgLeverage.toFixed(1)}x</small>
                </div>
            </div>
        `;
        
        // Remove existing comparison and add new one
        $('.liquidation-comparison').remove();
        $('#results').append(`<div class="liquidation-comparison mt-3">${comparisonHtml}</div>`);
        
        // Scroll to comparison
        $('html, body').animate({
            scrollTop: $('.liquidation-comparison').offset().top - 100
        }, 500);
    });
    
    // Check if Chart.js is loaded (SES-safe)
    function checkChartJS() {
        try {
            return typeof Chart !== 'undefined' && Chart.version;
        } catch (e) {
            console.warn('Chart.js check failed:', e);
            return false;
        }
    }
    
    if (!checkChartJS()) {
        console.error('Chart.js is not loaded! Charts will not be available.');
        setTimeout(function() {
            $('h6:contains("Trading Analytics")').closest('.mt-4').hide();
            showAlert('Charts are temporarily unavailable.', 'warning');
        }, 1000);
    } else {
        console.log('Chart.js loaded successfully');
    }

    function displayStatistics(stats) {
        // Add statistics section if it doesn't exist
        if ($('#statistics').length === 0) {
            $('#results').append(`
                <div id="statistics" class="mt-4">
                    <h6 class="text-primary mb-3">
                        <i class="fas fa-chart-pie me-2"></i>Trading Statistics
                    </h6>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="card bg-light">
                                <div class="card-body">
                                    <div class="row">
                                        <div class="col-6">
                                            <small class="text-muted">Min Price:</small>
                                            <div class="fw-bold" id="minPrice">$0.00</div>
                                        </div>
                                        <div class="col-6">
                                            <small class="text-muted">Max Price:</small>
                                            <div class="fw-bold" id="maxPrice">$0.00</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card bg-light">
                                <div class="card-body">
                                    <div class="row">
                                        <div class="col-6">
                                            <small class="text-muted">Avg Trade Size:</small>
                                            <div class="fw-bold" id="avgTradeSize">0</div>
                                        </div>
                                        <div class="col-6">
                                            <small class="text-muted">Price Range:</small>
                                            <div class="fw-bold" id="priceRange">$0.00</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `);
        }

        // Update statistics
        $('#minPrice').text('$' + stats.min_price.toFixed(6));
        $('#maxPrice').text('$' + stats.max_price.toFixed(6));
        $('#avgTradeSize').text(stats.average_trade_size.toLocaleString());
        $('#priceRange').text('$' + stats.price_range.toFixed(6));
    }

    function renderCharts(data) {
        console.log('Starting chart rendering process...');
        console.log('Chart data:', data);
        
        // Check if Chart.js is available
        if (typeof Chart === 'undefined') {
            console.error('Chart.js not available for rendering');
            showAlert('Charts are not available. Chart.js library not loaded.', 'warning');
            return;
        }
        
        // Destroy existing charts
        Object.keys(charts).forEach(key => {
            if (charts[key] && typeof charts[key].destroy === 'function') {
                try {
                    charts[key].destroy();
                    console.log(`Destroyed chart: ${key}`);
                } catch (e) {
                    console.warn(`Error destroying chart ${key}:`, e);
                }
            }
        });

        // Prepare data for charts
        const trades = data.trades;
        const averagePrice = data.average_price;
        
        if (!trades || trades.length === 0) {
            console.error('No trades data available for charts');
            showAlert('No trade data available for chart rendering.', 'warning');
            return;
        }
        
        console.log(`Rendering charts for ${trades.length} trades`);
        
        // Chart colors
        const colors = {
            primary: '#667eea',
            success: '#56ab2f',
            info: '#17a2b8',
            warning: '#ffc107',
            danger: '#dc3545',
            gradient: ['#667eea', '#764ba2', '#56ab2f', '#a8e6cf', '#ff6b6b']
        };

        try {
            // 1. Price vs Volume Scatter Chart
            console.log('Rendering Price Volume Chart...');
            renderPriceVolumeChart(trades, averagePrice, colors);
            
            // 2. Volume Distribution Pie Chart
            console.log('Rendering Volume Distribution Chart...');
            renderVolumeDistributionChart(trades, colors);
            
            // 3. Trade Analysis Bar Chart
            console.log('Rendering Trade Analysis Chart...');
            renderTradeAnalysisChart(trades, averagePrice, colors);
            
            console.log('All charts rendered successfully');
        } catch (error) {
            console.error('Error rendering charts:', error);
            showAlert('Error rendering charts: ' + error.message, 'danger');
        }
    }

    function renderPriceVolumeChart(trades, averagePrice, colors) {
        try {
            const ctx = document.getElementById('priceVolumeChart');
            if (!ctx) {
                console.error('Price Volume Chart canvas not found');
                return;
            }
            
            const chartCtx = ctx.getContext('2d');
            console.log('Rendering Price Volume Chart');
            
            const scatterData = trades.map(trade => ({
                x: trade.price,
                y: trade.effective_volume,
                tradeNumber: trade.trade_number,
                volume: trade.volume,
                leverage: trade.leverage
            }));

            charts.priceVolume = new Chart(chartCtx, {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: 'Trades (Price vs Effective Volume)',
                        data: scatterData,
                        backgroundColor: colors.primary + '80',
                        borderColor: colors.primary,
                        borderWidth: 2,
                        pointRadius: 8,
                        pointHoverRadius: 12
                    }, {
                        label: 'Average Price Line',
                        type: 'line',
                        data: [{
                            x: averagePrice,
                            y: 0
                        }, {
                            x: averagePrice,
                            y: Math.max(...scatterData.map(d => d.y))
                        }],
                        borderColor: colors.danger,
                        borderWidth: 3,
                        borderDash: [5, 5],
                        pointRadius: 0,
                        fill: false
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Price vs Effective Volume Analysis'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    if (context.datasetIndex === 0) {
                                        const trade = context.raw;
                                        return [
                                            `Trade ${trade.tradeNumber}`,
                                            `Price: $${trade.x.toFixed(6)}`,
                                            `Effective Volume: ${trade.y.toLocaleString()}`,
                                            `Original Volume: ${trade.volume.toLocaleString()}`,
                                            `Leverage: ${trade.leverage}x`
                                        ];
                                    }
                                    return `Average Price: $${averagePrice.toFixed(6)}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: 'Entry Price ($)'
                            },
                            grid: {
                                color: '#e9ecef'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Effective Volume'
                            },
                            grid: {
                                color: '#e9ecef'
                            }
                        }
                    }
                }
            });
            console.log('Price Volume Chart created successfully');
        } catch (error) {
            console.error('Error creating Price Volume Chart:', error);
        }
    }

    function renderVolumeDistributionChart(trades, colors) {
        try {
            const ctx = document.getElementById('volumeDistributionChart');
            if (!ctx) {
                console.error('Volume Distribution Chart canvas not found');
                return;
            }
            
            const chartCtx = ctx.getContext('2d');
            console.log('Rendering Volume Distribution Chart');
            
            const labels = trades.map(trade => `Trade ${trade.trade_number}`);
            const volumes = trades.map(trade => trade.effective_volume);
            const backgroundColors = trades.map((_, index) => colors.gradient[index % colors.gradient.length] + '80');
            const borderColors = trades.map((_, index) => colors.gradient[index % colors.gradient.length]);

            charts.volumeDistribution = new Chart(chartCtx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Effective Volume Distribution',
                        data: volumes,
                        backgroundColor: backgroundColors,
                        borderColor: borderColors,
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Volume Distribution by Trade'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const trade = trades[context.dataIndex];
                                    const percentage = ((context.parsed / context.dataset.data.reduce((a, b) => a + b, 0)) * 100).toFixed(1);
                                    return [
                                        `${context.label}`,
                                        `Effective Volume: ${context.parsed.toLocaleString()}`,
                                        `Percentage: ${percentage}%`,
                                        `Original Volume: ${trade.volume.toLocaleString()}`,
                                        `Leverage: ${trade.leverage}x`
                                    ];
                                }
                            }
                        },
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
            console.log('Volume Distribution Chart created successfully');
        } catch (error) {
            console.error('Error creating Volume Distribution Chart:', error);
        }
    }

    function renderTradeAnalysisChart(trades, averagePrice, colors) {
        try {
            const ctx = document.getElementById('tradeAnalysisChart');
            if (!ctx) {
                console.error('Trade Analysis Chart canvas not found');
                return;
            }
            
            const chartCtx = ctx.getContext('2d');
            console.log('Rendering Trade Analysis Chart');
            
            const labels = trades.map(trade => `Trade ${trade.trade_number}`);
            const prices = trades.map(trade => trade.price);
            const volumes = trades.map(trade => trade.effective_volume);
            const totalValues = trades.map(trade => trade.total_value);
            
            // Normalize volume data for secondary y-axis
            const maxVolume = Math.max(...volumes);
            const maxPrice = Math.max(...prices);
            const normalizedVolumes = volumes.map(vol => (vol / maxVolume) * maxPrice);

            charts.tradeAnalysis = new Chart(chartCtx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Entry Price',
                        type: 'line',
                        data: prices,
                        borderColor: colors.primary,
                        backgroundColor: colors.primary + '20',
                        borderWidth: 3,
                        pointRadius: 6,
                        pointHoverRadius: 8,
                        fill: false,
                        yAxisID: 'y'
                    }, {
                        label: 'Average Price Line',
                        type: 'line',
                        data: new Array(trades.length).fill(averagePrice),
                        borderColor: colors.danger,
                        borderWidth: 2,
                        borderDash: [5, 5],
                        pointRadius: 0,
                        fill: false,
                        yAxisID: 'y'
                    }, {
                        label: 'Effective Volume (Normalized)',
                        data: normalizedVolumes,
                        backgroundColor: colors.success + '60',
                        borderColor: colors.success,
                        borderWidth: 1,
                        yAxisID: 'y1'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: 'index',
                        intersect: false
                    },
                    plugins: {
                        title: {
                            display: true,
                            text: 'Comprehensive Trade Analysis'
                        },
                        tooltip: {
                            callbacks: {
                                afterBody: function(tooltipItems) {
                                    const index = tooltipItems[0].dataIndex;
                                    const trade = trades[index];
                                    return [
                                        '',
                                        `Original Volume: ${trade.volume.toLocaleString()}`,
                                        `Leverage: ${trade.leverage}x`,
                                        `Tokens Count: ${trade.total_value.toLocaleString()}`
                                    ];
                                }
                            }
                        },
                        legend: {
                            position: 'top'
                        }
                    },
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: 'Trades'
                            },
                            grid: {
                                color: '#e9ecef'
                            }
                        },
                        y: {
                            type: 'linear',
                            display: true,
                            position: 'left',
                            title: {
                                display: true,
                                text: 'Price ($)'
                            },
                            grid: {
                                color: '#e9ecef'
                            }
                        },
                        y1: {
                            type: 'linear',
                            display: true,
                            position: 'right',
                            title: {
                                display: true,
                                text: 'Volume (Normalized)'
                            },
                            grid: {
                                drawOnChartArea: false
                            }
                        }
                    }
                }
            });
            console.log('Trade Analysis Chart created successfully');
        } catch (error) {
            console.error('Error creating Trade Analysis Chart:', error);
        }
    }

    function clearCharts() {
        // Destroy all existing charts
        Object.keys(charts).forEach(key => {
            if (charts[key]) {
                charts[key].destroy();
                charts[key] = null;
            }
        });
    }

    // Profit/Loss Calculation Function
    function calculateProfitLoss() {
        const tokenName = $('#tokenName').val().trim();
        
        if (!tokenName) {
            showAlert('Please enter a token name before calculating profit/loss.', 'warning');
            $('#tokenName').focus();
            return;
        }
        
        // First, calculate entry average if not already done
        const entryTrades = [];
        let hasEntryErrors = false;
        
        $('.trade-row').each(function(index) {
            const volume = parseFloat($(this).find('.volume-input').val());
            const price = parseFloat($(this).find('.price-input').val());
            const leverage = parseFloat($(this).find('.leverage-input').val()) || 1;
            
            if (isNaN(volume) || volume <= 0 || isNaN(price) || price <= 0 || isNaN(leverage) || leverage < 1) {
                showAlert(`Invalid entry trade data in trade ${index + 1}`, 'danger');
                hasEntryErrors = true;
                return;
            }
            
            entryTrades.push({ volume, price, leverage });
        });
        
        if (hasEntryErrors || entryTrades.length === 0) {
            showAlert('Please fix entry trade data before calculating profit/loss.', 'danger');
            return;
        }
        
        // Collect exit trades
        const exitTrades = [];
        let hasExitErrors = false;
        
        $('.exit-trade-row').each(function(index) {
            const volume = parseFloat($(this).find('.exit-volume-input').val());
            const price = parseFloat($(this).find('.exit-price-input').val());
            
            if (isNaN(volume) || volume <= 0 || isNaN(price) || price <= 0) {
                showAlert(`Invalid exit trade data in exit ${index + 1}`, 'danger');
                hasExitErrors = true;
                return;
            }
            
            exitTrades.push({ volume, price });
        });
        
        if (hasExitErrors) {
            return;
        }
        
        if (exitTrades.length === 0) {
            showAlert('Please add at least one exit trade to calculate profit/loss.', 'warning');
            return;
        }
        
        // Try server-side calculation first, fallback to client-side
        console.log('Starting profit/loss calculation...');
        
        calculateProfitWithAPI(entryTrades, exitTrades)
            .then(result => {
                console.log('API profit calculation result:', result);
                if (result.success) {
                    displayAPIProfitResults(result.data);
                    showAlert('Profit/Loss calculated successfully!', 'success');
                } else {
                    throw new Error(result.message || 'Server calculation failed');
                }
            })
            .catch(error => {
                console.warn('API profit calculation failed, using client-side:', error);
                calculateProfitClientSide(entryTrades, exitTrades);
            });
    }
    
    function calculateProfitWithAPI(entryTrades, exitTrades) {
        return fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'profit_loss',
                entry_trades: entryTrades,
                exit_trades: exitTrades
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        });
    }
    
    function calculateProfitClientSide(entryTrades, exitTrades) {
        // Calculate entry position
        let totalWeightedValue = 0;
        let totalEffectiveVolume = 0;
        
        entryTrades.forEach(trade => {
            const effectiveVolume = trade.volume * trade.leverage;
            totalWeightedValue += effectiveVolume * trade.price;
            totalEffectiveVolume += effectiveVolume;
        });
        
        const averageEntryPrice = totalWeightedValue / totalEffectiveVolume;
        
        // Calculate exit totals
        let totalExitVolume = 0;
        let totalExitValue = 0;
        const processedExitTrades = [];
        
        exitTrades.forEach((trade, index) => {
            totalExitVolume += trade.volume;
            const exitValue = trade.volume * trade.price;
            totalExitValue += exitValue;
            
            // Calculate allocated cost (proportional to average entry price)
            const allocatedCost = trade.volume * averageEntryPrice;
            const profit = exitValue - allocatedCost;
            const profitPercentage = ((profit / allocatedCost) * 100);
            
            processedExitTrades.push({
                index: index + 1,
                volume: trade.volume,
                price: trade.price,
                exitValue: exitValue,
                allocatedCost: allocatedCost,
                profit: profit,
                profitPercentage: profitPercentage
            });
        });
        
        // Validate exit volume doesn't exceed entry volume
        if (totalExitVolume > totalEffectiveVolume) {
            showAlert(`Exit volume (${totalExitVolume.toLocaleString()}) exceeds total entry volume (${totalEffectiveVolume.toLocaleString()})`, 'danger');
            return;
        }
        
        // Calculate overall metrics
        const totalInvestment = totalExitVolume * averageEntryPrice;
        const totalProfit = totalExitValue - totalInvestment;
        const profitPercentage = ((totalProfit / totalInvestment) * 100);
        const remainingVolume = totalEffectiveVolume - totalExitVolume;
        
        // Display results
        displayProfitResults({
            totalProfit,
            profitPercentage,
            totalInvestment,
            totalExitVolume,
            remainingVolume,
            averageEntryPrice,
            exitTrades: processedExitTrades
        });
        
        showAlert('Profit/Loss calculated successfully! (Client-side calculation)', 'success');
    }
    
    function displayAPIProfitResults(data) {
        // Convert API data format to display format
        const displayData = {
            totalProfit: data.profit_analysis.total_profit,
            profitPercentage: data.profit_analysis.profit_percentage,
            totalInvestment: data.profit_analysis.total_investment,
            totalExitVolume: data.exit_summary.total_exit_volume,
            remainingVolume: data.exit_summary.remaining_volume,
            averageEntryPrice: data.entry_position.average_price,
            exitTrades: data.exit_trades.map(trade => ({
                index: trade.exit_number,
                volume: trade.volume,
                price: trade.price,
                exitValue: trade.exit_value,
                allocatedCost: trade.allocated_cost,
                profit: trade.profit,
                profitPercentage: trade.profit_percentage
            }))
        };
        
        displayProfitResults(displayData);
        
        // Show additional statistics if available
        if (data.statistics) {
            console.log('Profit Statistics:', data.statistics);
        }
    }
    
    function displayProfitResults(data) {
        // Update main profit metrics
        $('#totalProfit').text('$' + data.totalProfit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}));
        $('#totalProfit').removeClass('text-success text-danger').addClass(data.totalProfit >= 0 ? 'text-success' : 'text-danger');
        
        $('#profitPercentage').text(data.profitPercentage.toFixed(2) + '%');
        $('#totalInvestment').text('$' + data.totalInvestment.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}));
        $('#totalExitVolume').text(data.totalExitVolume.toLocaleString());
        $('#remainingVolume').text(data.remainingVolume.toLocaleString());
        
        // Update exit trades table
        let tableRows = '';
        data.exitTrades.forEach(trade => {
            const profitClass = trade.profit >= 0 ? 'text-success' : 'text-danger';
            tableRows += `
                <tr>
                    <td><strong>Exit ${trade.index}</strong></td>
                    <td>${trade.volume.toLocaleString()}</td>
                    <td>$${trade.price.toFixed(6)}</td>
                    <td>$${trade.exitValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td>$${trade.allocatedCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                    <td class="${profitClass}"><strong>$${trade.profit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</strong></td>
                    <td class="${profitClass}"><strong>${trade.profitPercentage.toFixed(2)}%</strong></td>
                </tr>
            `;
        });
        $('#exitTradesTable').html(tableRows);
        
        // Render profit charts
        renderProfitCharts(data);
        
        // Show profit results section
        $('#profitResults').removeClass('d-none').addClass('bounce-in');
        $('#profitChartsSection').removeClass('d-none');
        
        // Scroll to profit results
        $('html, body').animate({
            scrollTop: $('#profitResults').offset().top - 100
        }, 500);
    }
    
    function renderProfitCharts(data) {
        // Entry vs Exit Prices Chart
        try {
            const entryExitCtx = document.getElementById('entryExitChart').getContext('2d');
            
            if (charts.entryExit) {
                charts.entryExit.destroy();
            }
            
            charts.entryExit = new Chart(entryExitCtx, {
                type: 'bar',
                data: {
                    labels: data.exitTrades.map(trade => `Exit ${trade.index}`),
                    datasets: [{
                        label: 'Entry Price (Avg)',
                        data: data.exitTrades.map(() => data.averageEntryPrice),
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }, {
                        label: 'Exit Price',
                        data: data.exitTrades.map(trade => trade.price),
                        backgroundColor: 'rgba(75, 192, 192, 0.7)',
                        borderColor: 'rgba(75, 192, 192, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Entry vs Exit Prices Comparison'
                        },
                        legend: {
                            display: true
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            title: {
                                display: true,
                                text: 'Price ($)'
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error creating Entry vs Exit chart:', error);
        }
        
        // Profit Distribution Chart
        try {
            const profitDistCtx = document.getElementById('profitDistributionChart').getContext('2d');
            
            if (charts.profitDistribution) {
                charts.profitDistribution.destroy();
            }
            
            const profitColors = data.exitTrades.map(trade => 
                trade.profit >= 0 ? 'rgba(75, 192, 192, 0.7)' : 'rgba(255, 99, 132, 0.7)'
            );
            
            charts.profitDistribution = new Chart(profitDistCtx, {
                type: 'doughnut',
                data: {
                    labels: data.exitTrades.map(trade => `Exit ${trade.index}`),
                    datasets: [{
                        label: 'Profit/Loss ($)',
                        data: data.exitTrades.map(trade => Math.abs(trade.profit)),
                        backgroundColor: profitColors,
                        borderColor: profitColors.map(color => color.replace('0.7', '1')),
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Profit/Loss Distribution by Exit'
                        },
                        legend: {
                            display: true,
                            position: 'bottom'
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const trade = data.exitTrades[context.dataIndex];
                                    return `${context.label}: $${trade.profit.toFixed(2)} (${trade.profitPercentage.toFixed(2)}%)`;
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error('Error creating Profit Distribution chart:', error);
        }
    }

    // Add keyboard shortcut hints
    $('body').append(`
        <div class="position-fixed bottom-0 end-0 p-3" style="z-index: 1050;">
            <div class="card" style="width: 280px;">
                <div class="card-body p-2">
                    <small class="text-muted">
                        <strong>Keyboard Shortcuts:</strong><br>
                        Ctrl+Enter: Calculate<br>
                        Ctrl+N: Add Trade<br>
                        Ctrl+S: Save Trades<br>
                        Ctrl+O: Load Trades
                    </small>
                </div>
            </div>
        </div>
    `);

    // Hide shortcuts hint after 5 seconds
    setTimeout(() => {
        $('.position-fixed .card').fadeOut();
    }, 5000);
});

// Additional initialization when window is fully loaded
$(window).on('load', function() {
    console.log('Window fully loaded, checking Chart.js availability...');
    
    if (typeof Chart !== 'undefined') {
        console.log('Chart.js is available and ready');
        
        // Test chart creation capability
        try {
            // Create a temporary small chart to test
            const testCanvas = document.createElement('canvas');
            testCanvas.width = 10;
            testCanvas.height = 10;
            const testCtx = testCanvas.getContext('2d');
            
            const testChart = new Chart(testCtx, {
                type: 'line',
                data: {
                    labels: ['test'],
                    datasets: [{
                        data: [1]
                    }]
                },
                options: {
                    animation: false
                }
            });
            
            testChart.destroy();
            console.log('Chart.js functionality test passed');
        } catch (error) {
            console.error('Chart.js functionality test failed:', error);
        }
    } else {
        console.error('Chart.js is still not available after window load');
        
        // Show user-friendly message
        if ($('.alert-warning').length === 0) {
            const alertHtml = `
                <div class="alert alert-warning alert-dismissible fade show" role="alert">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Charts are temporarily unavailable. Please refresh the page or check your internet connection.
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
            $('.card-body').first().prepend(alertHtml);
        }
    }
});
