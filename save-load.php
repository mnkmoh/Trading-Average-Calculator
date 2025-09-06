<?php
/**
 * Trading Calculator - Save/Load Endpoint
 * Handles server-side file operations for trade data
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Create saves directory if it doesn't exist
$savesDir = __DIR__ . '/saves';
if (!is_dir($savesDir)) {
    mkdir($savesDir, 0755, true);
}

class TradeFileManager {
    
    private $savesDir;
    
    public function __construct($savesDir) {
        $this->savesDir = $savesDir;
    }
    
    /**
     * Save trades to server
     */
    public function saveTrades($data) {
        $result = [
            'success' => false,
            'message' => '',
            'filename' => ''
        ];
        
        try {
            // Validate input
            if (!isset($data['trades']) || !is_array($data['trades'])) {
                throw new Exception('Invalid trades data');
            }
            
            // Get token name (default to 'Unknown' if not provided)
            $tokenName = isset($data['tokenName']) ? trim($data['tokenName']) : 'Unknown';
            $sanitizedTokenName = preg_replace('/[^a-zA-Z0-9]/', '_', $tokenName);
            
            // Generate filename with token name
            $timestamp = date('Y-m-d_H-i-s');
            $filename = "{$sanitizedTokenName}_trades_{$timestamp}.json";
            $filepath = $this->savesDir . '/' . $filename;
            
            // Prepare save data
            $saveData = [
                'version' => '1.0',
                'timestamp' => date('c'),
                'tokenName' => $tokenName,
                'trades' => $data['trades'],
                'metadata' => [
                    'totalTrades' => count($data['trades']),
                    'application' => 'Trading Average Calculator',
                    'savedBy' => 'Server',
                    'tokenSymbol' => strtoupper($tokenName),
                    'userAgent' => $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown'
                ]
            ];
            
            // Save to file
            $jsonData = json_encode($saveData, JSON_PRETTY_PRINT);
            
            if (file_put_contents($filepath, $jsonData) === false) {
                throw new Exception('Failed to write file');
            }
            
            $result['success'] = true;
            $result['message'] = "Trades for {$tokenName} saved successfully";
            $result['filename'] = $filename;
            $result['filepath'] = $filepath;
            
        } catch (Exception $e) {
            $result['message'] = $e->getMessage();
        }
        
        return $result;
    }
    
    /**
     * Load trades from server
     */
    public function loadTrades($filename) {
        $result = [
            'success' => false,
            'message' => '',
            'data' => null
        ];
        
        try {
            $filepath = $this->savesDir . '/' . basename($filename);
            
            if (!file_exists($filepath)) {
                throw new Exception('File not found');
            }
            
            $jsonData = file_get_contents($filepath);
            
            if ($jsonData === false) {
                throw new Exception('Failed to read file');
            }
            
            $data = json_decode($jsonData, true);
            
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new Exception('Invalid JSON format');
            }
            
            $result['success'] = true;
            $result['message'] = 'Trades loaded successfully';
            $result['data'] = $data;
            
        } catch (Exception $e) {
            $result['message'] = $e->getMessage();
        }
        
        return $result;
    }
    
    /**
     * List available save files
     */
    public function listSaves() {
        $result = [
            'success' => false,
            'message' => '',
            'files' => []
        ];
        
        try {
            $files = glob($this->savesDir . '/*_trades_*.json');
            $saveFiles = [];
            
            foreach ($files as $file) {
                $filename = basename($file);
                $filesize = filesize($file);
                $modified = filemtime($file);
                
                // Try to get trade count and token name from file
                $tradeCount = 0;
                $tokenName = 'Unknown';
                $jsonData = file_get_contents($file);
                if ($jsonData) {
                    $data = json_decode($jsonData, true);
                    if ($data) {
                        if (isset($data['trades'])) {
                            $tradeCount = count($data['trades']);
                        }
                        if (isset($data['tokenName'])) {
                            $tokenName = $data['tokenName'];
                        }
                    }
                }
                
                $saveFiles[] = [
                    'filename' => $filename,
                    'tokenName' => $tokenName,
                    'size' => $filesize,
                    'modified' => date('Y-m-d H:i:s', $modified),
                    'tradeCount' => $tradeCount
                ];
            }
            
            // Sort by modification time (newest first)
            usort($saveFiles, function($a, $b) {
                return strcmp($b['modified'], $a['modified']);
            });
            
            $result['success'] = true;
            $result['message'] = 'File list retrieved successfully';
            $result['files'] = $saveFiles;
            
        } catch (Exception $e) {
            $result['message'] = $e->getMessage();
        }
        
        return $result;
    }
}

// Handle API requests
$method = $_SERVER['REQUEST_METHOD'];
$fileManager = new TradeFileManager($savesDir);

switch ($method) {
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input || !isset($input['action'])) {
            echo json_encode(['success' => false, 'message' => 'Invalid request']);
            exit;
        }
        
        switch ($input['action']) {
            case 'save':
                $result = $fileManager->saveTrades($input);
                echo json_encode($result);
                break;
                
            case 'load':
                if (!isset($input['filename'])) {
                    echo json_encode(['success' => false, 'message' => 'Filename required']);
                    exit;
                }
                $result = $fileManager->loadTrades($input['filename']);
                echo json_encode($result);
                break;
                
            default:
                echo json_encode(['success' => false, 'message' => 'Unknown action']);
                break;
        }
        break;
        
    case 'GET':
        // List available saves
        $result = $fileManager->listSaves();
        echo json_encode($result);
        break;
        
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
        break;
}
?>