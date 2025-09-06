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
     * Save calculation to history (for future enhancement)
     * @param array $calculation Calculation data
     * @return bool Success status
     */
    public function saveToHistory($calculation) {
        // This could save to database or file for history tracking
        // For now, just return true
        return true;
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
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Invalid action or missing trades data'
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
                'POST /api.php' => 'Calculate average entry price'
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