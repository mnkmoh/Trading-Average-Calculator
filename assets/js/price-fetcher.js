/**
 * Price Fetcher - CoinMarketCap Integration
 * Fetches current cryptocurrency prices and calculates liquidation prices
 */

class PriceFetcher {
    constructor() {
        this.apiKey = null; // CoinMarketCap API key would go here
        this.baseUrl = 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest';
        this.fallbackApiUrl = 'https://api.coingecko.com/api/v3/simple/price';
        this.cache = new Map();
        this.cacheTimeout = 60000; // 1 minute cache
    }

    /**
     * Get current price for a token
     * @param {string} tokenSymbol Token symbol (e.g., BTC, ETH)
     * @returns {Promise<Object>} Price data
     */
    async getCurrentPrice(tokenSymbol) {
        const cacheKey = tokenSymbol.toUpperCase();
        const cached = this.cache.get(cacheKey);
        
        if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
            return cached.data;
        }

        try {
            // Try CoinGecko API first (free, no API key required)
            const price = await this.fetchFromCoinGecko(tokenSymbol);
            
            const priceData = {
                symbol: tokenSymbol.toUpperCase(),
                price: price,
                timestamp: new Date().toISOString(),
                source: 'CoinGecko'
            };

            // Cache the result
            this.cache.set(cacheKey, {
                data: priceData,
                timestamp: Date.now()
            });

            return priceData;
        } catch (error) {
            console.error('Error fetching price:', error);
            throw new Error(`Unable to fetch price for ${tokenSymbol}`);
        }
    }

    /**
     * Fetch price from CoinGecko API
     * @param {string} tokenSymbol Token symbol
     * @returns {Promise<number>} Price in USD
     */
    async fetchFromCoinGecko(tokenSymbol) {
        const tokenMap = {
            'BTC': 'bitcoin',
            'ETH': 'ethereum',
            'SOL': 'solana',
            'DOGE': 'dogecoin',
            'ADA': 'cardano',
            'DOT': 'polkadot',
            'LINK': 'chainlink',
            'LTC': 'litecoin',
            'BCH': 'bitcoin-cash',
            'XRP': 'ripple',
            'MATIC': 'matic-network',
            'AVAX': 'avalanche-2',
            'ATOM': 'cosmos',
            'UNI': 'uniswap'
        };

        const coinId = tokenMap[tokenSymbol.toUpperCase()] || tokenSymbol.toLowerCase();
        const url = `${this.fallbackApiUrl}?ids=${coinId}&vs_currencies=usd`;

        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        if (!data[coinId] || !data[coinId].usd) {
            throw new Error(`Price not found for ${tokenSymbol}`);
        }

        return data[coinId].usd;
    }

    /**
     * Calculate liquidation price using Hyperliquid methodology
     * @param {number} entryPrice Average entry price
     * @param {number} leverage Average leverage
     * @param {boolean} isLong Position type (true for long, false for short)
     * @param {number} maintenanceMargin Maintenance margin ratio
     * @param {number} positionSize Position size in USD
     * @returns {number} Liquidation price
     */
    calculateLiquidationPrice(entryPrice, leverage, isLong = true, maintenanceMargin = null, positionSize = 1000) {

        if (leverage <= 1) {
            return isLong ? 0 : Infinity; // No liquidation for spot trading
        }

        // Hyperliquid maintenance margin rates by leverage
        const hyperliquidMaintenanceMargins = {
            1: 0.00,    // No leverage
            2: 0.005,   // 0.5%
            3: 0.005,   // 0.5%
            4: 0.0075,  // 0.75%
            5: 0.01,    // 1%
            10: 0.015,  // 1.5%
            15: 0.02,   // 2%
            20: 0.025,  // 2.5%
            25: 0.03,   // 3%
            30: 0.035,  // 3.5%
            40: 0.04,   // 4%
            50: 0.05    // 5%
        };

        // Get appropriate maintenance margin for the leverage
        let mmr = maintenanceMargin;
        if (mmr === null) {
            // Find the closest leverage tier
            const leverageTiers = Object.keys(hyperliquidMaintenanceMargins).map(Number).sort((a, b) => a - b);
            let selectedTier = leverageTiers[0];
            
            for (let tier of leverageTiers) {
                if (leverage <= tier) {
                    selectedTier = tier;
                    break;
                }
                selectedTier = tier; // Use highest tier if leverage exceeds all tiers
            }
            
            mmr = hyperliquidMaintenanceMargins[selectedTier];
        }

        // Hyperliquid liquidation formula
        // For long positions: Liq Price = Entry Price * (1 - (1/leverage) + MMR)
        // For short positions: Liq Price = Entry Price * (1 + (1/leverage) - MMR)
        
        const initialMarginRatio = 1 / leverage;
        
        if (isLong) {
            // Long position liquidation
            const liquidationMultiplier = 1 - initialMarginRatio + mmr;
            return entryPrice * liquidationMultiplier;
        } else {
            // Short position liquidation
            const liquidationMultiplier = 1 + initialMarginRatio - mmr;
            return entryPrice * liquidationMultiplier;
        }
    }

    /**
     * Calculate Hyperliquid-style liquidation price (alternative method)
     * This method accounts for unrealized PnL and margin balance
     * @param {number} entryPrice Average entry price
     * @param {number} leverage Average leverage
     * @param {number} positionSize Position size in tokens/contracts
     * @param {number} marginBalance Available margin balance
     * @param {boolean} isLong Position type
     * @returns {number} Liquidation price
     */
    calculateHyperliquidLiquidationAdvanced(entryPrice, leverage, positionSize, marginBalance, isLong = true) {
        if (leverage <= 1) {
            return isLong ? 0 : Infinity;
        }

        // Get maintenance margin rate
        const mmr = this.getHyperliquidMaintenanceMargin(leverage);
        
        // Calculate required margin
        const notionalValue = entryPrice * positionSize;
        const requiredMargin = notionalValue * mmr;
        
        // For long positions: PnL = (Current Price - Entry Price) * Position Size
        // Liquidation occurs when: Margin Balance + PnL = Required Margin
        // (Margin Balance + (Liq Price - Entry Price) * Position Size) = Required Margin
        // Solving for Liq Price:
        
        if (isLong) {
            // Long: Liq Price = Entry Price + (Required Margin - Margin Balance) / Position Size
            return entryPrice + (requiredMargin - marginBalance) / positionSize;
        } else {
            // Short: Liq Price = Entry Price - (Required Margin - Margin Balance) / Position Size  
            return entryPrice - (requiredMargin - marginBalance) / positionSize;
        }
    }

    /**
     * Get Hyperliquid maintenance margin for given leverage
     * @param {number} leverage Leverage amount
     * @returns {number} Maintenance margin ratio
     */
    getHyperliquidMaintenanceMargin(leverage) {
        const hyperliquidMM = {
            1: 0.00,    
            2: 0.005,   
            3: 0.005,   
            4: 0.0075,  
            5: 0.01,    
            10: 0.015,  
            15: 0.02,   
            20: 0.025,  
            25: 0.03,   
            30: 0.035,  
            40: 0.04,   
            50: 0.05    
        };

        const leverageTiers = Object.keys(hyperliquidMM).map(Number).sort((a, b) => a - b);
        let selectedTier = leverageTiers[0];
        
        for (let tier of leverageTiers) {
            if (leverage <= tier) {
                selectedTier = tier;
                break;
            }
            selectedTier = tier;
        }
        
        return hyperliquidMM[selectedTier];
    }

    /**
     * Calculate liquidation price using generic/standard method
     * @param {number} entryPrice Average entry price
     * @param {number} leverage Average leverage
     * @param {boolean} isLong Position type
     * @param {number} maintenanceMargin Maintenance margin ratio
     * @returns {number} Liquidation price
     */
    calculateGenericLiquidationPrice(entryPrice, leverage, isLong = true, maintenanceMargin = 0.01) {
        if (leverage <= 1) {
            return isLong ? 0 : Infinity;
        }

        const marginRatio = 1 / leverage;
        const liquidationRatio = marginRatio - maintenanceMargin;

        if (isLong) {
            return entryPrice * (1 - liquidationRatio);
        } else {
            return entryPrice * (1 + liquidationRatio);
        }
    }

    /**
     * Calculate liquidation price based on selected method
     * @param {number} entryPrice Average entry price
     * @param {number} leverage Average leverage
     * @param {boolean} isLong Position type
     * @param {string} method Calculation method ('hyperliquid' or 'generic')
     * @returns {number} Liquidation price
     */
    calculateLiquidationPriceByMethod(entryPrice, leverage, isLong = true, method = 'hyperliquid') {
        if (method === 'hyperliquid') {
            return this.calculateLiquidationPrice(entryPrice, leverage, isLong);
        } else {
            return this.calculateGenericLiquidationPrice(entryPrice, leverage, isLong);
        }
    }

    /**
     * Calculate P&L and percentage
     * @param {number} entryPrice Average entry price
     * @param {number} currentPrice Current market price
     * @param {number} totalVolume Total volume
     * @param {boolean} isLong Position type
     * @returns {Object} P&L data
     */
    calculatePnL(entryPrice, currentPrice, totalVolume, isLong = true) {
        const priceDiff = isLong ? (currentPrice - entryPrice) : (entryPrice - currentPrice);
        const totalPnL = priceDiff * totalVolume;
        const pnlPercentage = (priceDiff / entryPrice) * 100;

        return {
            totalPnL: totalPnL,
            percentage: pnlPercentage,
            isProfit: totalPnL > 0
        };
    }

    /**
     * Calculate risk level based on current price and liquidation price
     * @param {number} currentPrice Current market price
     * @param {number} liquidationPrice Liquidation price
     * @param {number} entryPrice Entry price
     * @param {boolean} isLong Position type
     * @returns {Object} Risk assessment
     */
    calculateRiskLevel(currentPrice, liquidationPrice, entryPrice, isLong = true) {
        if (liquidationPrice === 0 || liquidationPrice === Infinity) {
            return { level: 'No Risk', color: 'success', percentage: 0 };
        }

        let distanceToLiquidation;
        if (isLong) {
            distanceToLiquidation = ((currentPrice - liquidationPrice) / currentPrice) * 100;
        } else {
            distanceToLiquidation = ((liquidationPrice - currentPrice) / currentPrice) * 100;
        }

        if (distanceToLiquidation > 50) {
            return { level: 'Low Risk', color: 'success', percentage: distanceToLiquidation };
        } else if (distanceToLiquidation > 25) {
            return { level: 'Medium Risk', color: 'warning', percentage: distanceToLiquidation };
        } else if (distanceToLiquidation > 10) {
            return { level: 'High Risk', color: 'danger', percentage: distanceToLiquidation };
        } else {
            return { level: 'Critical Risk', color: 'danger', percentage: distanceToLiquidation };
        }
    }

    /**
     * Format price for display
     * @param {number} price Price value
     * @returns {string} Formatted price
     */
    formatPrice(price) {
        if (price === 0 || price === Infinity) {
            return 'N/A';
        }
        
        if (price >= 1) {
            return '$' + price.toFixed(2);
        } else if (price >= 0.01) {
            return '$' + price.toFixed(4);
        } else {
            return '$' + price.toFixed(6);
        }
    }

    /**
     * Format P&L for display
     * @param {number} pnl P&L value
     * @param {boolean} isProfit Is profit or loss
     * @returns {string} Formatted P&L
     */
    formatPnL(pnl, isProfit) {
        const formattedValue = Math.abs(pnl).toFixed(2);
        const sign = isProfit ? '+' : '-';
        return `${sign}$${formattedValue}`;
    }
}

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.PriceFetcher = PriceFetcher;
}