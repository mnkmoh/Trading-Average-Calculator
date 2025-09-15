<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TradeMaster Pro - Advanced Position Calculator</title>
    
    <!-- Bootstrap 5.3 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    
    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    
    <!-- Custom CSS -->
    <link rel="stylesheet" href="assets/css/style_new.css">
</head>
<body class="dark-theme">
    <!-- Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark fixed-top">
        <div class="container-fluid">
            <a class="navbar-brand" href="#" id="brand-logo">
                <i class="fas fa-chart-line-up brand-icon"></i>
                <span class="brand-text">TradeMaster</span>
                <span class="brand-pro">Pro</span>
            </a>
            
            <div class="navbar-nav ms-auto">
                <div class="nav-item dropdown">
                    <a class="nav-link dropdown-toggle theme-toggle" href="#" role="button" data-bs-toggle="dropdown">
                        <i class="fas fa-palette"></i> Theme
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><a class="dropdown-item" href="#" data-theme="dark"><i class="fas fa-moon"></i> Dark</a></li>
                        <li><a class="dropdown-item" href="#" data-theme="light"><i class="fas fa-sun"></i> Light</a></li>
                        <li><a class="dropdown-item" href="#" data-theme="trading"><i class="fas fa-chart-candlestick"></i> Trading</a></li>
                    </ul>
                </div>
            </div>
        </div>
    </nav>

    <!-- Main Container -->
    <div class="main-container">
        <!-- Sidebar -->
        <div class="sidebar">
            <div class="sidebar-header">
                <h6><i class="fas fa-calculator"></i> Calculator</h6>
            </div>
            
            <div class="sidebar-content">
                <!-- Token Configuration -->
                <div class="config-section">
                    <div class="section-header">
                        <h6><i class="fas fa-coins"></i> Asset Configuration</h6>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Asset Symbol</label>
                        <div class="input-with-icon">
                            <i class="fas fa-search input-icon"></i>
                            <input type="text" class="form-control" id="tokenName" placeholder="BTC, ETH, SOL..." autocomplete="off">
                            <div class="input-suggestions" id="tokenSuggestions"></div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Liquidation Method</label>
                        <select class="form-control" id="liquidationMethod">
                            <option value="hyperliquid">Hyperliquid</option>
                            <option value="generic">Generic</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Position Type</label>
                        <div class="position-toggle">
                            <input type="radio" id="posLong" name="positionType" value="long" checked>
                            <label for="posLong" class="position-btn long">
                                <i class="fas fa-arrow-up"></i> Long
                            </label>
                            <input type="radio" id="posShort" name="positionType" value="short">
                            <label for="posShort" class="position-btn short">
                                <i class="fas fa-arrow-down"></i> Short
                            </label>
                        </div>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="quick-actions">
                    <div class="section-header">
                        <h6><i class="fas fa-bolt"></i> Quick Actions</h6>
                    </div>
                    <div class="action-buttons">
                        <button class="btn btn-action" id="addTrade">
                            <i class="fas fa-plus"></i> Add Trade
                        </button>
                        <button class="btn btn-action" id="clearAll">
                            <i class="fas fa-trash"></i> Clear
                        </button>
                        <button class="btn btn-action" id="saveTrades">
                            <i class="fas fa-save"></i> Save
                        </button>
                        <button class="btn btn-action" id="loadTrades">
                            <i class="fas fa-folder-open"></i> Load
                        </button>
                    </div>
                </div>

                <!-- Demo Scenarios -->
                <div class="demo-section">
                    <div class="section-header">
                        <h6><i class="fas fa-play"></i> Demo Scenarios</h6>
                    </div>
                    <div class="demo-grid">
                        <button class="demo-card" onclick="loadDemoScenario('scenario1')">
                            <i class="fas fa-trending-down"></i>
                            <span>DCA Strategy</span>
                        </button>
                        <button class="demo-card" onclick="loadDemoScenario('scenario2')">
                            <i class="fas fa-rocket"></i>
                            <span>Leveraged</span>
                        </button>
                        <button class="demo-card" onclick="loadDemoScenario('scenario3')">
                            <i class="fas fa-zap"></i>
                            <span>Scalping</span>
                        </button>
                        <button class="demo-card" onclick="loadDemoScenario('scenario4')">
                            <i class="fas fa-chart-bar"></i>
                            <span>Mixed</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="main-content">
            <!-- Header Stats -->
            <div class="stats-header">
                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-coins"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-label">Current Price</div>
                        <div class="stat-value" id="currentPrice">Loading...</div>
                        <button class="refresh-btn" id="refreshPrice">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-calculator"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-label">Average Entry</div>
                        <div class="stat-value" id="averagePrice">$0.00</div>
                    </div>
                </div>
                
                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-chart-pie"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-label">Total Volume</div>
                        <div class="stat-value" id="totalVolume">0</div>
                    </div>
                </div>
                
                <div class="stat-card pnl-card">
                    <div class="stat-icon">
                        <i class="fas fa-chart-line"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-label">P&L</div>
                        <div class="stat-value" id="pnlStatus">-</div>
                        <div class="stat-sublabel" id="pnlPercentage">-</div>
                    </div>
                </div>
                
                <div class="stat-card risk-card">
                    <div class="stat-icon">
                        <i class="fas fa-shield-alt"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-label">Liquidation</div>
                        <div class="stat-value" id="liquidationPrice">$0.00</div>
                        <div class="stat-sublabel" id="riskLevel">-</div>
                    </div>
                </div>
            </div>

            <!-- Trading Form -->
            <div class="trading-section">
                <div class="section-header">
                    <h5><i class="fas fa-plus-circle"></i> Position Entries</h5>
                    <button class="btn btn-primary calculate-btn" id="calculateBtn">
                        <i class="fas fa-play"></i> Calculate
                    </button>
                </div>

                <form id="tradingForm">
                    <div class="trades-container" id="tradesContainer">
                        <!-- Trade entries will be dynamically added here -->
                        <div class="trade-entry" data-trade="1">
                            <div class="trade-header">
                                <span class="trade-number">Trade #1</span>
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
                    </div>
                </form>
            </div>

            <!-- Results Section -->
            <div class="results-section" id="results" style="display: none;">
                <div class="section-header">
                    <h5><i class="fas fa-chart-bar"></i> Analysis Results</h5>
                    <button class="btn btn-outline-primary" id="compareLiquidation">
                        <i class="fas fa-balance-scale"></i> Compare Methods
                    </button>
                </div>

                <!-- Detailed Results Table -->
                <div class="results-table-container">
                    <table class="results-table">
                        <thead>
                            <tr>
                                <th>Trade</th>
                                <th>Volume</th>
                                <th>Price</th>
                                <th>Leverage</th>
                                <th>Effective Volume</th>
                                <th>Total Value</th>
                            </tr>
                        </thead>
                        <tbody id="tradesTable">
                            <!-- Results will be populated here -->
                        </tbody>
                    </table>
                </div>

                <!-- Charts Section -->
                <div class="charts-section">
                    <div class="chart-container">
                        <div class="chart-header">
                            <h6>Price vs Volume Analysis</h6>
                        </div>
                        <canvas id="priceVolumeChart"></canvas>
                    </div>
                    
                    <div class="chart-container">
                        <div class="chart-header">
                            <h6>Volume Distribution</h6>
                        </div>
                        <canvas id="volumeDistributionChart"></canvas>
                    </div>
                </div>
            </div>

            <!-- Suggestion Calculator -->
            <div class="suggestion-section" id="tradeSuggestion" style="display: none;">
                <div class="section-header">
                    <h5><i class="fas fa-lightbulb"></i> Trade Suggestion Calculator</h5>
                </div>
                
                <div class="suggestion-form">
                    <div class="input-row">
                        <div class="input-group">
                            <label>Target Average Price</label>
                            <input type="number" class="form-control" id="targetPrice" placeholder="Enter target average" step="0.000001">
                        </div>
                        <div class="input-group">
                            <label>New Entry Price</label>
                            <input type="number" class="form-control" id="newEntryPrice" placeholder="Enter new trade price" step="0.000001">
                        </div>
                        <div class="input-group">
                            <button class="btn btn-success calculate-suggestion-btn" id="calculateSuggestion">
                                <i class="fas fa-calculator"></i> Calculate
                            </button>
                        </div>
                    </div>
                </div>

                <div class="suggestion-results" id="suggestionResults" style="display: none;">
                    <div class="suggestion-cards">
                        <div class="suggestion-card">
                            <div class="suggestion-label">Suggested Volume</div>
                            <div class="suggestion-value" id="suggestedVolume">0</div>
                        </div>
                        <div class="suggestion-card">
                            <div class="suggestion-label">Suggested Leverage</div>
                            <div class="suggestion-value" id="suggestedLeverage">1x</div>
                        </div>
                        <div class="suggestion-card">
                            <div class="suggestion-label">New Average</div>
                            <div class="suggestion-value" id="newAveragePrice">$0.00</div>
                        </div>
                    </div>
                    <button class="btn btn-primary" id="addSuggestedTrade">
                        <i class="fas fa-plus"></i> Add Suggested Trade
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Hidden file input -->
    <input type="file" id="fileInput" accept=".json" style="display: none;">

    <!-- Alert Container -->
    <div class="alert-container" id="alertContainer"></div>

    <!-- Loading Overlay -->
    <div class="loading-overlay" id="loadingOverlay" style="display: none;">
        <div class="loading-spinner">
            <div class="spinner"></div>
            <div class="loading-text">Calculating...</div>
        </div>
    </div>

    <!-- Bootstrap 5.3 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    
    <!-- jQuery 3.7 -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
    
    <!-- Chart.js for data visualization -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
    
    <!-- Custom JavaScript -->
    <script src="assets/js/ses-safe.js?v=5"></script>
    <script src="assets/js/price-fetcher.js?v=5"></script>
    <script src="assets/js/calculator_new.js?v=5"></script>
    <script src="assets/js/demo.js?v=5"></script>
</body>
</html>