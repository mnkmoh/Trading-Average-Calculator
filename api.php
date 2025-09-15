<?php
/**
 * Trading Average Calculator API
 * Professional Futures Trading Tool
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

class TradingCalculator {
    
    /**
     * Calculate weighted average entry price
     * @param array $trades Array of trade data
     * @return array Calculation results
     */
    public function calculateAverage($trades) {
        $results = [
            'success' => false,
            'data' => [],
            'message' => '',
            'errors' => []
        ];
        
        try {
            // Validate input
            if (empty($trades) || !is_array($trades)) {
                throw new Exception('No trades provided');
            }
            
            $totalWeightedValue = 0;
            $totalVolume = 0;
            $processedTrades = [];
            
            foreach ($trades as $index => $trade) {
                // Validate trade data
                $validation = $this->validateTrade($trade, $index + 1);
                if (!$validation['valid']) {
                    $results['errors'] = array_merge($results['errors'], $validation['errors']);
                    continue;
                }
                
                $volume = floatval($trade['volume']);
                $price = floatval($trade['price']);
                $leverage = floatval($trade['leverage']) ?: 1;
                
                // Calculate effective volume and total value
                $effectiveVolume = $volume * $leverage;
                $totalValue = $effectiveVolume * $price;
                
                $processedTrades[] = [
                    'trade_number' => $index + 1,
                    'volume' => $volume,
                    'price' => $price,
                    'leverage' => $leverage,
                    'effective_volume' => $effectiveVolume,
                    'total_value' => $totalValue
                ];
                
                $totalWeightedValue += $totalValue;
                $totalVolume += $effectiveVolume;
            }
            
            // Check if we have errors
            if (!empty($results['errors'])) {
                $results['message'] = 'Validation errors occurred';
                return $results;
            }
            
            // Check for zero volume
            if ($totalVolume == 0) {
                throw new Exception('Total volume cannot be zero');
            }
            
            // Calculate average price
            $averagePrice = $totalWeightedValue / $totalVolume;
            
            $results['success'] = true;
            $results['data'] = [
                'average_price' => round($averagePrice, 6),
                'total_volume' => $totalVolume,
                'total_value' => $totalWeightedValue,
                'trades_count' => count($processedTrades),
                'trades' => $processedTrades,
                'calculation_date' => date('Y-m-d H:i:s'),
                'statistics' => $this->calculateStatistics($processedTrades, $averagePrice)
            ];
            $results['message'] = 'Calculation completed successfully';
            
        } catch (Exception $e) {
            $results['message'] = $e->getMessage();
            $results['errors'][] = $e->getMessage();
        }
        
        return $results;
    }
    
    /**
     * Validate individual trade data
     * @param array $trade Trade data
     * @param int $tradeNumber Trade number for error messages
     * @return array Validation result
     */
    private function validateTrade($trade, $tradeNumber) {
        $errors = [];
        $valid = true;
        
        // Check required fields
        $requiredFields = ['volume', 'price'];
        foreach ($requiredFields as $field) {
            if (!isset($trade[$field]) || $trade[$field] === '') {
                $errors[] = "Trade {$tradeNumber}: {$field} is required";
                $valid = false;
            }
        }
        
        // Validate numeric values
        if (isset($trade['volume'])) {
            $volume = floatval($trade['volume']);
            if ($volume <= 0) {
                $errors[] = "Trade {$tradeNumber}: Volume must be greater than 0";
                $valid = false;
            }
        }
        
        if (isset($trade['price'])) {
            $price = floatval($trade['price']);
            if ($price <= 0) {
                $errors[] = "Trade {$tradeNumber}: Price must be greater than 0";
                $valid = false;
            }
        }
        
        if (isset($trade['leverage'])) {
            $leverage = floatval($trade['leverage']);
            if ($leverage < 1) {
                $errors[] = "Trade {$tradeNumber}: Leverage must be at least 1";
                $valid = false;
            }
        }
        
        return ['valid' => $valid, 'errors' => $errors];
    }
    
    /**
     * Calculate additional statistics
     * @param array $trades Processed trades
     * @param float $averagePrice Average price
     * @return array Statistics
     */
    private function calculateStatistics($trades, $averagePrice) {
        $prices = array_column($trades, 'price');
        $volumes = array_column($trades, 'effective_volume');
        
        return [
            'min_price' => min($prices),
            'max_price' => max($prices),
            'price_range' => max($prices) - min($prices),
            'total_trades' => count($trades),
            'average_trade_size' => array_sum($volumes) / count($volumes),
            'largest_trade' => max($volumes),
            'smallest_trade' => min($volumes)
        ];
    }
    
    /**
     * Calculate profit/loss from entry and exit trades
     * @param array $entryTrades Array of entry trade data
     * @param array $exitTrades Array of exit trade data  
     * @return array Profit/loss calculation results
     */
    public function calculateProfitLoss($entryTrades, $exitTrades) {
        $results = [
            'success' => false,
            'data' => [],
            'message' => '',
            'errors' => []
        ];
        
        try {
            // Validate inputs
            if (empty($entryTrades) || !is_array($entryTrades)) {
                throw new Exception('No entry trades provided');
            }
            
            if (empty($exitTrades) || !is_array($exitTrades)) {
                throw new Exception('No exit trades provided');
            }
            
            // Calculate entry position first
            $entryResult = $this->calculateAverage($entryTrades);
            if (!$entryResult['success']) {
                throw new Exception('Failed to calculate entry position: ' . $entryResult['message']);
            }
            
            $averageEntryPrice = $entryResult['data']['average_price'];
            $totalEntryVolume = $entryResult['data']['total_volume'];
            
            // Process exit trades
            $processedExitTrades = [];
            $totalExitVolume = 0;
            $totalExitValue = 0;
            
            foreach ($exitTrades as $index => $trade) {
                // Validate exit trade
                $validation = $this->validateExitTrade($trade, $index + 1);
                if (!$validation['valid']) {
                    $results['errors'] = array_merge($results['errors'], $validation['errors']);
                    continue;
                }
                
                $volume = floatval($trade['volume']);
                $price = floatval($trade['price']);
                
                $exitValue = $volume * $price;
                $allocatedCost = $volume * $averageEntryPrice;
                $profit = $exitValue - $allocatedCost;
                $profitPercentage = ($allocatedCost > 0) ? (($profit / $allocatedCost) * 100) : 0;
                
                $processedExitTrades[] = [
                    'exit_number' => $index + 1,
                    'volume' => $volume,
                    'price' => $price,
                    'exit_value' => $exitValue,
                    'allocated_cost' => $allocatedCost,
                    'profit' => $profit,
                    'profit_percentage' => round($profitPercentage, 2)
                ];
                
                $totalExitVolume += $volume;
                $totalExitValue += $exitValue;
            }
            
            // Check for validation errors
            if (!empty($results['errors'])) {
                $results['message'] = 'Validation errors occurred';
                return $results;
            }
            
            // Validate exit volume doesn't exceed entry volume
            if ($totalExitVolume > $totalEntryVolume) {
                throw new Exception("Exit volume ({$totalExitVolume}) exceeds total entry volume ({$totalEntryVolume})");
            }
            
            // Calculate overall metrics
            $totalInvestment = $totalExitVolume * $averageEntryPrice;
            $totalProfit = $totalExitValue - $totalInvestment;
            $overallProfitPercentage = ($totalInvestment > 0) ? (($totalProfit / $totalInvestment) * 100) : 0;
            $remainingVolume = $totalEntryVolume - $totalExitVolume;
            
            $results['success'] = true;
            $results['data'] = [
                'entry_position' => [
                    'average_price' => $averageEntryPrice,
                    'total_volume' => $totalEntryVolume,
                    'total_value' => $entryResult['data']['total_value']
                ],
                'exit_summary' => [
                    'total_exit_volume' => $totalExitVolume,
                    'total_exit_value' => $totalExitValue,
                    'remaining_volume' => $remainingVolume
                ],
                'profit_analysis' => [
                    'total_investment' => $totalInvestment,
                    'total_profit' => round($totalProfit, 2),
                    'profit_percentage' => round($overallProfitPercentage, 2),
                    'is_profitable' => $totalProfit >= 0
                ],
                'exit_trades' => $processedExitTrades,
                'calculation_date' => date('Y-m-d H:i:s'),
                'statistics' => $this->calculateProfitStatistics($processedExitTrades, $totalProfit)
            ];
            $results['message'] = 'Profit/Loss calculation completed successfully';
            
        } catch (Exception $e) {
            $results['message'] = $e->getMessage();
            $results['errors'][] = $e->getMessage();
        }
        
        return $results;
    }
    
    /**
     * Validate exit trade data
     * @param array $trade Exit trade data
     * @param int $tradeNumber Trade number for error messages
     * @return array Validation result
     */
    private function validateExitTrade($trade, $tradeNumber) {
        $errors = [];
        $valid = true;
        
        // Check required fields
        $requiredFields = ['volume', 'price'];
        foreach ($requiredFields as $field) {
            if (!isset($trade[$field]) || $trade[$field] === '') {
                $errors[] = "Exit Trade {$tradeNumber}: {$field} is required";
                $valid = false;
            }
        }
        
        // Validate numeric values
        if (isset($trade['volume'])) {
            $volume = floatval($trade['volume']);
            if ($volume <= 0) {
                $errors[] = "Exit Trade {$tradeNumber}: Volume must be greater than 0";
                $valid = false;
            }
        }
        
        if (isset($trade['price'])) {
            $price = floatval($trade['price']);
            if ($price <= 0) {
                $errors[] = "Exit Trade {$tradeNumber}: Price must be greater than 0";
                $valid = false;
            }
        }
        
        return ['valid' => $valid, 'errors' => $errors];
    }
    
    /**
     * Calculate profit-related statistics
     * @param array $exitTrades Processed exit trades
     * @param float $totalProfit Total profit
     * @return array Profit statistics
     */
    private function calculateProfitStatistics($exitTrades, $totalProfit) {
        if (empty($exitTrades)) {
            return [];
        }
        
        $profits = array_column($exitTrades, 'profit');
        $profitPercentages = array_column($exitTrades, 'profit_percentage');
        $exitPrices = array_column($exitTrades, 'price');
        
        $profitableTrades = array_filter($profits, function($profit) { return $profit > 0; });
        $losingTrades = array_filter($profits, function($profit) { return $profit < 0; });
        
        return [
            'total_exit_trades' => count($exitTrades),
            'profitable_trades' => count($profitableTrades),
            'losing_trades' => count($losingTrades),
            'win_rate' => count($exitTrades) > 0 ? (count($profitableTrades) / count($exitTrades)) * 100 : 0,
            'best_trade_profit' => !empty($profits) ? max($profits) : 0,
            'worst_trade_profit' => !empty($profits) ? min($profits) : 0,
            'average_profit_per_trade' => !empty($profits) ? array_sum($profits) / count($profits) : 0,
            'highest_exit_price' => !empty($exitPrices) ? max($exitPrices) : 0,
            'lowest_exit_price' => !empty($exitPrices) ? min($exitPrices) : 0,
            'avg_profit_percentage' => !empty($profitPercentages) ? array_sum($profitPercentages) / count($profitPercentages) : 0
        ];
    }
}

// Handle API requests
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (isset($input['action']) && $input['action'] === 'calculate') {
            $calculator = new TradingCalculator();
            $result = $calculator->calculateAverage($input['trades']);
            echo json_encode($result);
        } elseif (isset($input['action']) && $input['action'] === 'profit_loss') {
            $calculator = new TradingCalculator();
            $result = $calculator->calculateProfitLoss($input['entry_trades'], $input['exit_trades']);
            echo json_encode($result);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Invalid action or missing required data'
            ]);
        }
        break;
        
    case 'GET':
        // Health check or info endpoint
        echo json_encode([
            'success' => true,
            'message' => 'Trading Calculator API is running',
            'version' => '1.0.0',
            'endpoints' => [
                'POST /api.php with action=calculate' => 'Calculate average entry price',
                'POST /api.php with action=profit_loss' => 'Calculate profit/loss from entry and exit trades'
            ]
        ]);
        break;
        
    default:
        http_response_code(405);
        echo json_encode([
            'success' => false,
            'message' => 'Method not allowed'
        ]);
        break;
}
?>