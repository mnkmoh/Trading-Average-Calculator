# Trading Average Calculator

A professional PHP-based web application for calculating weighted average entry prices in futures trading. This tool helps traders manage their capital by computing average positions across multiple trades with different volumes, prices, and leverage ratios.

## Features

- 🎯 **Weighted Average Calculation**: Calculate accurate average entry prices considering volume and leverage
- 📊 **Multiple Trade Support**: Add unlimited trade entries with different parameters
- 🔢 **Leverage Support**: Factor in leverage ratios for futures trading
- 💾 **Save/Load Functionality**: Save trades to JSON files and load them later
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- ⚡ **Real-time Validation**: Instant feedback on input validation
- 🎨 **Modern UI**: Professional interface with Bootstrap 5 and custom styling
- ⌨️ **Keyboard Shortcuts**: Quick access with multiple keyboard shortcuts
- 📈 **Detailed Results**: Comprehensive breakdown of each trade and statistics
- 📊 **Interactive Charts**: Three different chart types for data visualization

## Requirements

- PHP 7.4 or higher
- Web server (Apache/Nginx) with PHP support
- Modern web browser with JavaScript enabled

## Installation

1. **Clone/Download** the project to your web server directory:
   ```
   d:\xampp\htdocs\trade\
   ```

2. **Start your web server** (XAMPP, WAMP, or similar)

3. **Access the application** in your browser:
   ```
   http://localhost/trade/
   ```

## File Structure

```
trade/
├── index.php              # Main application interface
├── api.php               # PHP backend API for calculations
├── assets/
│   ├── css/
│   │   └── style.css     # Custom styling
│   └── js/
│       └── calculator.js # JavaScript functionality
└── README.md             # This file
```

## Usage

### Basic Calculation

1. **Enter Trade Information**:
   - **Volume**: The trading volume for this position
   - **Entry Price**: The price at which you entered the trade
   - **Leverage**: The leverage ratio (default: 1x)

2. **Add Multiple Trades**:
   - Click "Add Another Trade" to add more positions
   - Remove trades using the trash icon

3. **Calculate Average**:
   - Click "Calculate Average Entry" or press Ctrl+Enter
   - View the weighted average price and detailed breakdown

### Save/Load Trades

1. **Save Current Trades**:
   - Click the "Save" button or press Ctrl+S
   - Automatically downloads a JSON file with timestamp
   - File includes all current trade data and metadata

2. **Load Saved Trades**:
   - Click the "Load" button or press Ctrl+O
   - Select a previously saved JSON file
   - All trades will be loaded and displayed
   - Previous trades will be replaced

3. **JSON File Format**:
   ```json
   {
     "version": "1.0",
     "timestamp": "2024-01-15T10:30:00.000Z",
     "trades": [
       {
         "tradeNumber": 1,
         "volume": 100,
         "price": 50.00,
         "leverage": 2
       }
     ],
     "metadata": {
       "totalTrades": 1,
       "application": "Trading Average Calculator"
     }
   }
   ```

### Example Calculation

If you have these trades:
- Trade 1: Volume = 100, Price = $50, Leverage = 2x
- Trade 2: Volume = 200, Price = $55, Leverage = 1x
- Trade 3: Volume = 150, Price = $52, Leverage = 3x

The calculation would be:
```
Effective Volumes:
- Trade 1: 100 × 2 = 200
- Trade 2: 200 × 1 = 200  
- Trade 3: 150 × 3 = 450

Total Values:
- Trade 1: 200 × $50 = $10,000
- Trade 2: 200 × $55 = $11,000
- Trade 3: 450 × $52 = $23,400

Average Price = ($10,000 + $11,000 + $23,400) ÷ (200 + 200 + 450)
             = $44,400 ÷ 850
             = $52.24
```

## API Usage

The application includes a REST API for server-side calculations:

### Calculate Average Entry Price

**POST** `/api.php`

```json
{
  "action": "calculate",
  "trades": [
    {
      "volume": 100,
      "price": 50.00,
      "leverage": 2
    },
    {
      "volume": 200,
      "price": 55.00,
      "leverage": 1
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "average_price": 52.24,
    "total_volume": 400,
    "total_value": 20900,
    "trades_count": 2,
    "trades": [...],
    "statistics": {...}
  },
  "message": "Calculation completed successfully"
}
```

### Health Check

**GET** `/api.php`

Returns API status and available endpoints.

## Keyboard Shortcuts

- **Ctrl + Enter**: Calculate average price
- **Ctrl + N**: Add new trade entry
- **Ctrl + S**: Save current trades to JSON file
- **Ctrl + O**: Load trades from JSON file

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## Security Features

- Input validation and sanitization
- XSS protection
- CSRF protection ready
- Secure number formatting

## Technical Details

### Frontend Technologies
- **Bootstrap 5.3**: Modern responsive framework
- **jQuery 3.7**: JavaScript library for DOM manipulation
- **Font Awesome 6.4**: Professional icons
- **CSS3**: Custom animations and gradients

### Backend Technologies
- **PHP 7.4+**: Server-side calculations
- **JSON API**: RESTful API design
- **Error Handling**: Comprehensive validation

### Calculation Method
The application uses weighted average calculation:

```
Average Price = Σ(Effective Volume × Price) ÷ Σ(Effective Volume)
```

Where:
- Effective Volume = Volume × Leverage
- Each trade contributes proportionally to its effective volume

## Customization

### Styling
Edit `assets/css/style.css` to customize the appearance:
- Colors and gradients
- Animations and transitions
- Responsive breakpoints

### Functionality
Modify `assets/js/calculator.js` to add features:
- Additional validation rules
- New calculation methods
- Enhanced UI interactions

### Backend
Extend `api.php` for advanced features:
- Database integration
- User authentication
- Trade history tracking

## Troubleshooting

### Common Issues

1. **Calculation not working**:
   - Check browser console for JavaScript errors
   - Ensure all required fields are filled
   - Verify numeric values are positive

2. **Styling issues**:
   - Clear browser cache
   - Check if CSS file is loading properly
   - Verify Bootstrap CDN connection

3. **PHP errors**:
   - Check PHP error logs
   - Ensure proper file permissions
   - Verify PHP version compatibility

### Error Messages

- **"Invalid volume/price"**: Enter positive numeric values only
- **"Total volume cannot be zero"**: At least one trade must have volume > 0
- **"Leverage must be at least 1"**: Leverage cannot be less than 1x

## License

This project is open source and available under the MIT License.

## Support

For support or feature requests, please refer to the project documentation or contact the development team.

---

**Professional Trading Tool** - Built for serious futures traders who need accurate position management and risk calculation tools.