// Demo Trading Data for Testing
// This file contains sample trading scenarios for testing the calculator

const demoScenarios = {
    // Scenario 1: Basic averaging down strategy
    scenario1: {
        name: "Basic Averaging Down",
        tokenName: "BTC",
        description: "Simple averaging down with increasing positions at lower prices",
        trades: [
            { volume: 100, price: 50.000000, leverage: 1 },
            { volume: 200, price: 45.000000, leverage: 1 }
        ],
        exitTrades: [
            { volume: 150, price: 52.000000 },
            { volume: 150, price: 48.000000 }
        ],
        expectedAverage: 46.67,
        suggestionExample: {
            targetPrice: 44.000000,
            newEntryPrice: 40.000000
        }
    },

    // Scenario 2: Leveraged futures trading
    scenario2: {
        name: "Leveraged Futures Trading",
        tokenName: "ETH",
        description: "Multiple trades with different leverage ratios",
        trades: [
            { volume: 50, price: 100.000000, leverage: 2 },
            { volume: 75, price: 95.000000, leverage: 3 }
        ],
        exitTrades: [
            { volume: 100, price: 105.000000 },
            { volume: 25, price: 102.000000 }
        ],
        expectedAverage: 96.67,
        suggestionExample: {
            targetPrice: 94.000000,
            newEntryPrice: 88.000000
        }
    },

    // Scenario 3: High-frequency trading
    scenario3: {
        name: "High-Frequency Trading",
        tokenName: "SOL",
        description: "Multiple small trades at various price points",
        trades: [
            { volume: 10, price: 25.500000, leverage: 1 },
            { volume: 15, price: 25.750000, leverage: 1 },
            { volume: 20, price: 25.250000, leverage: 1 }
        ],
        exitTrades: [
            { volume: 20, price: 26.000000 },
            { volume: 25, price: 25.500000 }
        ],
        expectedAverage: 25.44,
        suggestionExample: {
            targetPrice: 25.200000,
            newEntryPrice: 24.800000
        }
    },

    // Scenario 4: Mixed strategy with high leverage
    scenario4: {
        name: "Crypto DCA Strategy",
        tokenName: "DOGE",
        description: "Dollar Cost Averaging in cryptocurrency market with partial exits",
        trades: [
            { volume: 0.5, price: 45000.000000, leverage: 1 },
            { volume: 0.7, price: 42000.000000, leverage: 1 },
            { volume: 1.0, price: 40000.000000, leverage: 1 }
        ],
        exitTrades: [
            { volume: 0.8, price: 46000.000000 },
            { volume: 0.4, price: 43000.000000 }
        ],
        expectedAverage: 41590.91,
        suggestionExample: {
            targetPrice: 40000.000000,
            newEntryPrice: 38000.000000
        }
    }
};

// Function to load demo data into the form
function loadDemoScenario(scenarioKey) {
    const scenario = demoScenarios[scenarioKey];
    if (!scenario) {
        console.error('Demo scenario not found:', scenarioKey);
        return;
    }

    console.log('Loading demo scenario:', scenario.name);

    // Set token name if available
    if (scenario.tokenName && $('#tokenName').length) {
        $('#tokenName').val(scenario.tokenName);
    }

    // Clear existing trades first
    $('#tradesContainer').empty();
    $('#exitTradesContainer').empty();

    // Add first trade
    const firstTradeRow = `
        <div class="trade-row mb-3 p-3 border rounded">
            <div class="row">
                <div class="col-md-3">
                    <label class="form-label">Volume</label>
                    <input type="number" step="0.001" class="form-control volume-input" placeholder="Enter volume" value="${scenario.trades[0].volume}" required>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Entry Price</label>
                    <input type="number" step="0.000001" class="form-control price-input" placeholder="Enter price" value="${scenario.trades[0].price}" required>
                </div>
                <div class="col-md-3">
                    <label class="form-label">Leverage</label>
                    <input type="number" step="1" class="form-control leverage-input" placeholder="Enter leverage" value="${scenario.trades[0].leverage}" required>
                </div>
                <div class="col-md-3 d-flex align-items-end">
                    <button type="button" class="btn btn-danger remove-trade" title="Remove Trade">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    $('#tradesContainer').append(firstTradeRow);

    // Add remaining trades
    for (let i = 1; i < scenario.trades.length; i++) {
        const trade = scenario.trades[i];
        const tradeRow = `
            <div class="trade-row mb-3 p-3 border rounded fade-in">
                <div class="row">
                    <div class="col-md-3">
                        <label class="form-label">Volume</label>
                        <input type="number" step="0.001" class="form-control volume-input" placeholder="Enter volume" value="${trade.volume}" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Entry Price</label>
                        <input type="number" step="0.000001" class="form-control price-input" placeholder="Enter price" value="${trade.price}" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label">Leverage</label>
                        <input type="number" step="1" class="form-control leverage-input" placeholder="Enter leverage" value="${trade.leverage}" required>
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
    }

    // Add exit trades if they exist
    if (scenario.exitTrades && scenario.exitTrades.length > 0) {
        for (let i = 0; i < scenario.exitTrades.length; i++) {
            const exitTrade = scenario.exitTrades[i];
            const exitTradeRow = `
                <div class="exit-trade-row mb-3 p-3 border rounded fade-in" style="background-color: #fff3cd;">
                    <div class="row">
                        <div class="col-md-4">
                            <label class="form-label">Exit Volume</label>
                            <input type="number" step="0.001" class="form-control exit-volume-input" placeholder="Enter exit volume" value="${exitTrade.volume}" required>
                            <small class="form-text text-muted">Tokens sold</small>
                        </div>
                        <div class="col-md-4">
                            <label class="form-label">Exit Price</label>
                            <input type="number" step="0.000001" class="form-control exit-price-input" placeholder="Enter exit price" value="${exitTrade.price}" required>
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
            $('#exitTradesContainer').append(exitTradeRow);
        }
    }

    // Hide results sections
    $('#results').addClass('d-none');
    $('#profitResults').addClass('d-none');
    $('#profitChartsSection').addClass('d-none');

    // Show info about loaded scenario
    console.log(`Loaded demo: ${scenario.name} - ${scenario.description}`);
    
    // Show success message in UI if possible
    if (typeof $ !== 'undefined' && $('.alert').length === 0) {
        const exitInfo = scenario.exitTrades && scenario.exitTrades.length > 0 ? ` (includes ${scenario.exitTrades.length} exit trades)` : '';
        const alertHtml = `
            <div class="alert alert-info alert-dismissible fade show" role="alert">
                <i class="fas fa-info-circle me-2"></i>
                Loaded demo: ${scenario.name} - ${scenario.description}${exitInfo}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        $('.card-body').first().prepend(alertHtml);
        
        // Auto-hide after 4 seconds
        setTimeout(() => {
            $('.alert-info').fadeOut();
        }, 4000);
    }
}

// Export for use in console
if (typeof window !== 'undefined') {
    window.demoScenarios = demoScenarios;
    window.loadDemoScenario = loadDemoScenario;
}