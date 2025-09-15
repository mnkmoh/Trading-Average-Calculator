<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trading Average Calculator</title>
    
    <!-- Bootstrap 5.3 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    
    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Custom CSS -->
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="bg-light">
    <div class="container-fluid">
        <div class="row">
            <!-- Header -->
            <div class="col-12">
                <nav class="navbar navbar-dark bg-dark mb-4">
                    <div class="container-fluid">
                        <span class="navbar-brand mb-0 h1">
                            <i class="fas fa-chart-line me-2"></i>Trading Average Calculator
                        </span>
                        <span class="navbar-text">
                            Professional Futures Trading Tool
                        </span>
                    </div>
                </nav>
            </div>
        </div>

        <div class="row">
            <!-- Main Content -->
            <div class="col-12">
                <div class="card shadow">
                    <div class="card-header bg-primary text-white">
                        <h5 class="mb-0">
                            <i class="fas fa-calculator me-2"></i>Positions
                        </h5>
                    </div>
                    <div class="card-body">
                        <form id="tradingForm">
                            <!-- Token Name Section -->
                            <div class="row mb-4">
                                <div class="col-12">
                                    <h6 class="text-primary mb-3">
                                        <i class="fas fa-coins me-2"></i>Token Information
                                    </h6>
                                    <div class="col-md-6">
                                        <label class="form-label fw-bold">Token Name</label>
                                        <input type="text" class="form-control" id="tokenName" placeholder="Enter token name (e.g., BTC, ETH, SOL)" required>
                                        <small class="form-text text-muted">This will be used for saving/exporting trade data</small>
                                    </div>
                                    <div class="col-md-6">
                                        <label class="form-label fw-bold">Liquidation Method</label>
                                        <select class="form-control" id="liquidationMethod">
                                            <option value="hyperliquid">Hyperliquid (Accurate)</option>
                                            <option value="generic">Generic Formula</option>
                                        </select>
                                        <small class="form-text text-muted">Choose platform-specific calculation</small>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Trade Entries Section -->
                            <div class="row mb-4">
                                <div class="col-12">
                                    <h6 class="text-primary mb-3">
                                        <i class="fas fa-plus-circle me-2"></i>Add Trade Entries
                                    </h6>
                                    <div id="tradesContainer">
                                        <!-- Initial trade row -->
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
                                    </div>
                                    
                                    <button type="button" id="addTrade" class="btn btn-success mb-3">
                                        <i class="fas fa-plus me-2"></i>Add Another Trade
                                    </button>
                                    
                                    <!-- Demo Data Dropdown -->
                                    <div class="dropdown d-inline-block ms-2">
                                        <button class="btn btn-info dropdown-toggle mb-3" type="button" data-bs-toggle="dropdown">
                                            <i class="fas fa-play me-2"></i>Load Demo
                                        </button>
                                        <ul class="dropdown-menu">
                                            <li><a class="dropdown-item" href="#" onclick="loadDemoScenario('scenario1')">Basic Averaging Down</a></li>
                                            <li><a class="dropdown-item" href="#" onclick="loadDemoScenario('scenario2')">Leveraged Futures Trading</a></li>
                                            <li><a class="dropdown-item" href="#" onclick="loadDemoScenario('scenario3')">High-Frequency Trading</a></li>
                                            <li><a class="dropdown-item" href="#" onclick="loadDemoScenario('scenario4')">Mixed Strategy</a></li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <!-- Exit Trades Section -->
                            <div class="row mb-4" id="exitTradesSection">
                                <div class="col-12">
                                    <h6 class="text-warning mb-3">
                                        <i class="fas fa-sign-out-alt me-2"></i>Exit Trades (Optional)
                                        <small class="text-muted">Add exit positions to calculate profit/loss</small>
                                    </h6>
                                    <div id="exitTradesContainer">
                                        <!-- Exit trades will be added here dynamically -->
                                    </div>
                                    
                                    <button type="button" id="addExitTrade" class="btn btn-warning mb-3">
                                        <i class="fas fa-plus me-2"></i>Add Exit Trade
                                    </button>
                                    <button type="button" id="clearExitTrades" class="btn btn-outline-warning mb-3 ms-2">
                                        <i class="fas fa-trash me-2"></i>Clear All Exits
                                    </button>
                                </div>
                            </div>

                            <!-- Calculate Button -->
                            <div class="row mb-4">
                                <div class="col-12 text-center">
                                    <button type="submit" class="btn btn-primary btn-lg">
                                        <i class="fas fa-calculator me-2"></i>Calculate Average Entry
                                    </button>
                                    <button type="button" id="calculateProfit" class="btn btn-success btn-lg ms-2">
                                        <i class="fas fa-chart-line me-2"></i>Calculate Profit/Loss
                                    </button>
                                    <button type="button" id="clearAll" class="btn btn-secondary btn-lg ms-2">
                                        <i class="fas fa-eraser me-2"></i>Clear All
                                    </button>
                                    
                                    <!-- Save/Load Section -->
                                    <div class="btn-group ms-2" role="group">
                                        <button type="button" id="saveTrades" class="btn btn-success btn-lg" title="Save current trades">
                                            <i class="fas fa-save me-2"></i>Save
                                        </button>
                                        <button type="button" id="loadTrades" class="btn btn-primary btn-lg" title="Load trades from file">
                                            <i class="fas fa-upload me-2"></i>Load
                                        </button>
                                    </div>
                                    
                                    <!-- Hidden file input for loading -->
                                    <input type="file" id="fileInput" accept=".json" style="display: none;">
                                </div>
                            </div>
                        </form>

                        <!-- Results Section -->
                        <div id="results" class="d-none">
                            <hr>
                            <h6 class="text-success mb-3">
                                <i class="fas fa-chart-bar me-2"></i>Calculation Results for <span id="resultTokenName" class="text-primary"></span>
                            </h6>
                            <div class="row">
                                <div class="col-md-4">
                                    <div class="card bg-light">
                                        <div class="card-body text-center">
                                            <h5 class="card-title text-primary">Average Entry Price</h5>
                                            <h3 class="text-success" id="averagePrice">$0.00</h3>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="card bg-light">
                                        <div class="card-body text-center">
                                            <h5 class="card-title text-primary">
                                                Current Price
                                                <button type="button" id="refreshPrice" class="btn btn-sm btn-outline-primary ms-2" title="Refresh Price">
                                                    <i class="fas fa-sync-alt"></i>
                                                </button>
                                            </h5>
                                            <h3 class="text-info" id="currentPrice">Loading...</h3>
                                            <!-- <small class="text-muted">CoinGecko API</small> -->
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="card bg-light">
                                        <div class="card-body text-center">
                                            <h5 class="card-title text-primary">Total Volume</h5>
                                            <h3 class="text-info" id="totalVolume">0</h3>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Price Analysis Row -->
                            <div class="row mt-3">
                                <div class="col-md-6">
                                    <div class="card bg-light">
                                        <div class="card-body text-center">
                                            <h5 class="card-title text-primary">P&L Status</h5>
                                            <h3 id="pnlStatus">-</h3>
                                            <small class="text-muted" id="pnlPercentage">-</small>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="card bg-light">
                                        <div class="card-body text-center">
                                            <h5 class="card-title text-primary">Liquidation Price</h5>
                                            <h3 id="liquidationPrice">$0.00</h3>
                                            <small class="text-muted">Risk Level: <span id="riskLevel">-</span></small>
                                            <div class="mt-2">
                                                <small class="text-muted d-block">Method: <span id="liquidationMethodDisplay">Hyperliquid</span></small>
                                                <button type="button" id="compareLiquidation" class="btn btn-sm btn-outline-info mt-1" title="Compare Methods">
                                                    <i class="fas fa-balance-scale"></i> Compare
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Profit/Loss Results Section -->
                            <div class="mt-4 d-none" id="profitResults">
                                <h6 class="text-success mb-3">
                                    <i class="fas fa-money-bill-wave me-2"></i>Profit/Loss Analysis
                                </h6>
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="card bg-light">
                                            <div class="card-body text-center">
                                                <h5 class="card-title text-primary">Total Profit/Loss</h5>
                                                <h3 id="totalProfit" class="text-success">$0.00</h3>
                                                <small class="text-muted" id="profitPercentage">0%</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="card bg-light">
                                            <div class="card-body text-center">
                                                <h5 class="card-title text-primary">Total Investment</h5>
                                                <h3 id="totalInvestment" class="text-info">$0.00</h3>
                                                <small class="text-muted">Entry Value</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="card bg-light">
                                            <div class="card-body text-center">
                                                <h5 class="card-title text-primary">Exit Volume</h5>
                                                <h3 id="totalExitVolume" class="text-warning">0</h3>
                                                <small class="text-muted">Tokens Sold</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="card bg-light">
                                            <div class="card-body text-center">
                                                <h5 class="card-title text-primary">Remaining Volume</h5>
                                                <h3 id="remainingVolume" class="text-secondary">0</h3>
                                                <small class="text-muted">Still Holding</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Exit Trades Table -->
                                <div class="mt-4">
                                    <h6 class="text-warning mb-3">
                                        <i class="fas fa-table me-2"></i>Exit Trade Details
                                    </h6>
                                    <div class="table-responsive">
                                        <table class="table table-striped table-hover">
                                            <thead class="table-warning">
                                                <tr>
                                                    <th>Exit #</th>
                                                    <th>Volume</th>
                                                    <th>Exit Price</th>
                                                    <th>Exit Value</th>
                                                    <th>Allocated Cost</th>
                                                    <th>Profit/Loss</th>
                                                    <th>P/L %</th>
                                                </tr>
                                            </thead>
                                            <tbody id="exitTradesTable">
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Detailed Results Table -->
                            <div class="mt-4">
                                <h6 class="text-primary mb-3">
                                    <i class="fas fa-table me-2"></i>Trade Details
                                </h6>
                                <div class="table-responsive">
                                    <table class="table table-striped table-hover">
                                        <thead class="table-dark">
                                            <tr>
                                                <th>Trade #</th>
                                                <th>Volume</th>
                                                <th>Price</th>
                                                <th>Leverage</th>
                                                <th>Effective Volume</th>
                                                <th>Tokens Count</th>
                                            </tr>
                                        </thead>
                                        <tbody id="tradesTable">
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            
                            <!-- Trade Suggestion Section -->
                            <div class="mt-4" id="tradeSuggestion">
                                <h6 class="text-success mb-3">
                                    <i class="fas fa-lightbulb me-2"></i>Trade Suggestion Calculator
                                </h6>
                                <div class="card bg-light">
                                    <div class="card-body">
                                        <p class="text-muted mb-3">
                                            <i class="fas fa-info-circle me-2"></i>
                                            Calculate the required volume and leverage to reach your target average price
                                            <br>
                                            <small>
                                                <strong>Rules:</strong> 
                                                To <strong>lower</strong> average → Enter price <strong>below</strong> current average | 
                                                To <strong>raise</strong> average → Enter price <strong>above</strong> current average
                                            </small>
                                        </p>
                                        <div class="row">
                                            <div class="col-md-4">
                                                <label class="form-label fw-bold">Target Average Price</label>
                                                <input type="number" step="0.000001" class="form-control" id="targetPrice" placeholder="Enter target average">
                                            </div>
                                            <div class="col-md-4">
                                                <label class="form-label fw-bold">New Entry Price</label>
                                                <input type="number" step="0.000001" class="form-control" id="newEntryPrice" placeholder="Enter new trade price">
                                            </div>
                                            <div class="col-md-4 d-flex align-items-end">
                                                <button type="button" id="calculateSuggestion" class="btn btn-success w-100">
                                                    <i class="fas fa-calculator me-2"></i>Calculate Suggestion
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <!-- Suggestion Results -->
                                        <div id="suggestionResults" class="mt-4 d-none">
                                            <hr>
                                            <div class="row">
                                                <div class="col-md-6">
                                                    <div class="card border-success">
                                                        <div class="card-header bg-success text-white">
                                                            <h6 class="mb-0"><i class="fas fa-chart-line me-2"></i>Suggested Trade</h6>
                                                        </div>
                                                        <div class="card-body">
                                                            <div class="row text-center">
                                                                <div class="col-6">
                                                                    <h5 class="text-success mb-1" id="suggestedVolume">0</h5>
                                                                    <small class="text-muted">Volume</small>
                                                                </div>
                                                                <div class="col-6">
                                                                    <h5 class="text-info mb-1" id="suggestedLeverage">1x</h5>
                                                                    <small class="text-muted">Leverage</small>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div class="col-md-6">
                                                    <div class="card border-info">
                                                        <div class="card-header bg-info text-white">
                                                            <h6 class="mb-0"><i class="fas fa-info-circle me-2"></i>Result Preview</h6>
                                                        </div>
                                                        <div class="card-body">
                                                            <div class="row text-center">
                                                                <div class="col-6">
                                                                    <h5 class="text-primary mb-1" id="newAveragePrice">$0.00</h5>
                                                                    <small class="text-muted">New Average</small>
                                                                </div>
                                                                <div class="col-6">
                                                                    <h5 class="text-secondary mb-1" id="totalEffectiveVolume">0</h5>
                                                                    <small class="text-muted">Total Volume</small>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <!-- Add Suggested Trade Button -->
                                            <div class="text-center mt-3">
                                                <button type="button" id="addSuggestedTrade" class="btn btn-primary">
                                                    <i class="fas fa-plus me-2"></i>Add Suggested Trade
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                                        
                            <!-- Charts Section -->
                            <div class="mt-4">
                                <h6 class="text-primary mb-3">
                                    <i class="fas fa-chart-bar me-2"></i>Trading Analytics
                                </h6>
                                <div class="row">
                                    <div class="col-md-6 mb-4">
                                        <div class="card">
                                            <div class="card-header bg-primary text-white">
                                                <h6 class="mb-0"><i class="fas fa-chart-line me-2"></i>Price vs Volume</h6>
                                            </div>
                                            <div class="card-body">
                                                <canvas id="priceVolumeChart" width="400" height="300"></canvas>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div class="card">
                                            <div class="card-header bg-success text-white">
                                                <h6 class="mb-0"><i class="fas fa-chart-pie me-2"></i>Volume Distribution</h6>
                                            </div>
                                            <div class="card-body">
                                                <canvas id="volumeDistributionChart" width="400" height="300"></canvas>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-12 mb-4">
                                        <div class="card">
                                            <div class="card-header bg-info text-white">
                                                <h6 class="mb-0"><i class="fas fa-chart-area me-2"></i>Trade Analysis</h6>
                                            </div>
                                            <div class="card-body">
                                                <canvas id="tradeAnalysisChart" width="800" height="400"></canvas>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Profit/Loss Charts Section (shown only when exit trades exist) -->
                                <div class="row d-none" id="profitChartsSection">
                                    <div class="col-md-6 mb-4">
                                        <div class="card">
                                            <div class="card-header bg-success text-white">
                                                <h6 class="mb-0"><i class="fas fa-chart-bar me-2"></i>Entry vs Exit Prices</h6>
                                            </div>
                                            <div class="card-body">
                                                <canvas id="entryExitChart" width="400" height="300"></canvas>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-6 mb-4">
                                        <div class="card">
                                            <div class="card-header bg-warning text-white">
                                                <h6 class="mb-0"><i class="fas fa-chart-pie me-2"></i>Profit Distribution</h6>
                                            </div>
                                            <div class="card-body">
                                                <canvas id="profitDistributionChart" width="400" height="300"></canvas>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <footer class="mt-5 py-3 bg-dark text-light text-center">
            <p>&copy; 2025 Trading Average Calculator</p>
        </footer>
    </div>

    <!-- Bootstrap 5.3 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    
    <!-- jQuery 3.7 -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    
    <!-- Chart.js for data visualization -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
    
    <!-- Custom JavaScript -->
    <script src="assets/js/ses-safe.js?v=4"></script>
    <script src="assets/js/price-fetcher.js?v=4"></script>
    <script src="assets/js/calculator.js?v=4"></script>
    <script src="assets/js/demo.js?v=4"></script>
</body>
</html>