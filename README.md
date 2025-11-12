# AI-Powered Disease Outbreak Prediction Dashboard for Early Health Response

## Project Overview

**EpiPredict** is a comprehensive full-stack web application designed to predict infectious disease outbreaks before they spread widely. By leveraging machine learning algorithms and real-time environmental data, the system provides health authorities with actionable early warnings for diseases such as dengue fever, malaria, and influenza.

This project directly supports **UN Sustainable Development Goal 3: Good Health and Well-being** by enabling data-driven decision-making for disease prevention and control in resource-limited settings.

### Key Objectives

- **Early Detection**: Predict disease outbreaks 1-4 weeks in advance using machine learning
- **Risk Assessment**: Classify outbreak risk into four levels (low, medium, high, critical)
- **Actionable Alerts**: Generate automated alerts for health authorities to enable rapid response
- **Data Integration**: Combine environmental, epidemiological, and weather data for comprehensive analysis
- **Accessibility**: Provide an intuitive dashboard for health professionals and administrators

---

## System Architecture

### Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Frontend** | React 19, TypeScript, Tailwind CSS 4 | Interactive UI with real-time visualizations |
| **Backend** | Express 4, Node.js, tRPC 11 | API server with type-safe procedures |
| **Database** | MySQL / TiDB | Persistent storage for all data |
| **ML/AI** | Python (scikit-learn, statsmodels) | Model training and inference |
| **Authentication** | Manus OAuth | Secure user management |
| **Deployment** | Manus Platform | Hosting and scaling |

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend Dashboard                       │
│  (React 19 + Tailwind 4 + Interactive Visualizations)       │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   Backend API (tRPC)                         │
│  (Express 4 + Node.js + Authentication)                     │
├──────────────────────────────────────────────────────────────┤
│  • Disease Data Management                                   │
│  • Prediction API                                            │
│  • Alert Management                                          │
│  • User Authentication & Authorization                       │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
┌───────▼────┐ ┌────▼─────┐ ┌───▼──────┐
│  Database  │ │ML Models │ │ External │
│  (MySQL)   │ │(Python)  │ │  APIs    │
└────────────┘ └──────────┘ └──────────┘
```

---

## Database Schema

### Core Tables

#### Users Table
Manages user accounts and role-based access control.

```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openId VARCHAR(64) UNIQUE NOT NULL,
  name TEXT,
  email VARCHAR(320),
  role ENUM('user', 'admin') DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP
);
```

#### Disease Cases Table
Stores reported disease case data by region and date.

```sql
CREATE TABLE disease_cases (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region VARCHAR(100) NOT NULL,
  disease ENUM('dengue', 'malaria', 'influenza') NOT NULL,
  casesReported INT DEFAULT 0,
  date TIMESTAMP NOT NULL,
  population INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Weather Data Table
Stores environmental and weather data for disease correlation analysis.

```sql
CREATE TABLE weather_data (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region VARCHAR(100) NOT NULL,
  date TIMESTAMP NOT NULL,
  temperature INT,
  humidity INT,
  precipitation INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Predictions Table
Stores ML model predictions for outbreak risk.

```sql
CREATE TABLE predictions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region VARCHAR(100) NOT NULL,
  disease ENUM('dengue', 'malaria', 'influenza') NOT NULL,
  predictionDate TIMESTAMP NOT NULL,
  forecastedCases INT NOT NULL,
  riskLevel ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  confidence INT,
  modelVersion VARCHAR(50),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Alerts Table
Tracks generated alerts for high-risk predictions.

```sql
CREATE TABLE alerts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  region VARCHAR(100) NOT NULL,
  disease ENUM('dengue', 'malaria', 'influenza') NOT NULL,
  riskLevel ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  message TEXT NOT NULL,
  acknowledged INT DEFAULT 0,
  acknowledgedBy INT,
  acknowledgedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## Backend API (tRPC Procedures)

### Authentication

- `auth.me` - Get current user information
- `auth.logout` - Logout current user

### Disease Data Management

- `disease.getCasesByRegion(region, startDate, endDate, disease?)` - Retrieve historical case data
- `disease.getAllCases(limit, offset)` - Get all cases with pagination
- `disease.addCase(data)` - Add new disease case report (admin only)

### Weather Data

- `weather.getDataByRegion(region, startDate, endDate)` - Retrieve weather data
- `weather.addData(data)` - Add weather data (admin only)

### Predictions

- `prediction.getPredictions(region, disease?, limit)` - Get outbreak predictions
- `prediction.getLatest(limit)` - Get latest predictions across all regions
- `prediction.addPrediction(data)` - Create new prediction (admin only)

### Alerts

- `alert.getActive()` - Get unacknowledged alerts
- `alert.getAll(limit, offset)` - Get all alerts with pagination
- `alert.create(data)` - Create new alert (admin only)
- `alert.acknowledge(alertId)` - Mark alert as reviewed

### Model Metrics

- `modelMetrics.getMetrics(disease?)` - Get model performance metrics
- `modelMetrics.addMetrics(data)` - Record model metrics (admin only)

---

## Machine Learning Model

### Feature Engineering

The prediction system extracts eight key features from disease and weather data:

1. **Average Cases (30-day)**: Mean case count over the past 30 days
2. **Maximum Cases (30-day)**: Peak case count in the past 30 days
3. **Trend (30-day)**: Change in cases from start to end of 30-day window
4. **Volatility (30-day)**: Standard deviation of case counts
5. **Temperature**: Current temperature in degrees Celsius
6. **Humidity**: Current relative humidity percentage
7. **Precipitation**: Current rainfall in millimeters
8. **Average Cases (7-day)**: Mean case count over the past 7 days

### Supported Algorithms

The system supports multiple machine learning algorithms:

- **Random Forest**: Ensemble method for robust predictions with feature importance
- **Gradient Boosting**: Advanced ensemble technique for improved accuracy
- **ARIMA/SARIMA**: Time-series forecasting for univariate analysis
- **Prophet**: Facebook's time-series library for handling seasonality

### Risk Level Classification

Predictions are classified into four risk levels based on predicted increase from baseline:

| Risk Level | Increase from Baseline | Action |
|-----------|----------------------|--------|
| **Low** | < 10% | Monitor |
| **Medium** | 10-50% | Prepare response |
| **High** | 50-100% | Activate response |
| **Critical** | > 100% | Emergency response |

### Model Evaluation Metrics

- **MAE (Mean Absolute Error)**: Average absolute difference between predicted and actual values
- **RMSE (Root Mean Squared Error)**: Square root of average squared errors
- **MAPE (Mean Absolute Percentage Error)**: Percentage error relative to actual values
- **Accuracy**: Derived from MAPE (100% - MAPE)

---

## Frontend Pages

### Home/Landing Page
Introduces the system with features overview and login functionality. Redirects authenticated users to the dashboard.

### Dashboard
Main overview page displaying:
- Active alert count with severity breakdown
- High-risk regions count
- Latest predictions summary
- Recent alerts list
- Quick action buttons
- System status indicator

### Predictions Page
Displays outbreak predictions with:
- Region and disease filtering
- Forecasted case counts
- Confidence scores
- Risk level indicators
- Prediction dates
- Model version information

### Alerts Page
Manages outbreak alerts with:
- Active alerts list with severity color-coding
- Alert acknowledgment workflow
- Acknowledged alerts history
- Risk level legend
- Bulk acknowledgment functionality

---

## Installation & Setup

### Prerequisites

- Node.js 22.13.0+
- Python 3.11+
- MySQL 8.0+ or TiDB
- pnpm package manager

### Backend Setup

1. **Install dependencies**:
   ```bash
   cd /home/ubuntu/ai_outbreak_dashboard
   pnpm install
   ```

2. **Configure environment variables**:
   The following environment variables are automatically provided by the Manus platform:
   - `DATABASE_URL`: MySQL connection string
   - `JWT_SECRET`: Session signing secret
   - `VITE_APP_ID`: OAuth application ID
   - `OAUTH_SERVER_URL`: OAuth server URL

3. **Initialize database**:
   ```bash
   pnpm db:push
   ```

### Frontend Development

1. **Start development server**:
   ```bash
   pnpm dev
   ```

2. **Build for production**:
   ```bash
   pnpm build
   ```

### ML Model Setup

1. **Install Python dependencies**:
   ```bash
   pip install scikit-learn statsmodels numpy pandas
   ```

2. **Run model training**:
   ```bash
   cd ml
   python outbreak_predictor.py
   ```

3. **Run tests**:
   ```bash
   python test_outbreak_predictor.py
   ```

---

## Data Sources

### Primary Data Sources

The system integrates data from multiple authoritative sources:

1. **WHO Global Health Observatory**: https://www.who.int/data/gho
2. **CDC Disease Tracking**: https://www.cdc.gov/
3. **Kaggle Datasets**: 
   - Global Dengue Outbreak Prediction Challenge
   - Climate-Driven Disease Spread Dataset
   - Infectious Disease Prediction Dataset
4. **UN Data Portal**: https://data.un.org/
5. **Weather APIs**: OpenWeatherMap, NOAA Climate Data

### Data Integration

The system includes backend procedures for:
- Automated data collection from APIs
- Data validation and quality checks
- Data cleaning and preprocessing
- Storage in the database for analysis

---

## Usage Examples

### Adding Disease Case Data

```typescript
const { mutate: addCase } = trpc.disease.addCase.useMutation();

addCase({
  region: "Southeast Asia",
  disease: "dengue",
  casesReported: 150,
  date: new Date(),
  population: 5000000,
});
```

### Fetching Predictions

```typescript
const { data: predictions } = trpc.prediction.getPredictions.useQuery({
  region: "Southeast Asia",
  disease: "dengue",
  limit: 50,
});
```

### Getting Active Alerts

```typescript
const { data: alerts } = trpc.alert.getActive.useQuery();
```

### Acknowledging Alerts

```typescript
const { mutate: acknowledge } = trpc.alert.acknowledge.useMutation();

acknowledge({ alertId: 5 });
```

---

## Testing

### Unit Tests

The ML module includes comprehensive unit tests:

```bash
cd ml
python -m pytest test_outbreak_predictor.py -v
```

Test coverage includes:
- Feature preparation and validation
- Model training and evaluation
- Prediction generation
- Metric calculation
- Edge cases and error handling

### Integration Testing

Test the full API workflow:

```bash
pnpm test
```

---

## Deployment

### Building for Production

```bash
pnpm build
```

This creates optimized production builds for both frontend and backend.

### Publishing

Use the Manus Management UI to publish the application:
1. Create a checkpoint with `webdev_save_checkpoint`
2. Click the "Publish" button in the Management UI
3. Configure custom domain if needed

---

## Security Considerations

### Authentication & Authorization

- **OAuth 2.0**: Secure user authentication via Manus platform
- **Role-Based Access Control**: Admin-only operations for data management
- **Session Management**: Secure cookie-based sessions with JWT signing

### Data Protection

- **HTTPS/TLS**: All connections encrypted
- **Input Validation**: All user inputs sanitized
- **API Rate Limiting**: Prevent abuse of prediction endpoints
- **Audit Logging**: Track all data access and modifications

---

## Performance & Scalability

### Optimization Strategies

- **Database Indexing**: Optimized queries on frequently accessed columns
- **Caching**: Cache predictions and weather data
- **Asynchronous Processing**: Background jobs for model training
- **Load Balancing**: Distribute API requests across servers
- **CDN**: Serve static assets from content delivery network

### Monitoring

Monitor system health through:
- API response times
- Database query performance
- Model prediction accuracy
- Alert generation rates
- User engagement metrics

---

## Alignment with SDG 3

This project directly supports **UN Sustainable Development Goal 3: Good Health and Well-being** through:

- **Target 3.3**: Combating communicable diseases through early detection and prevention
- **Target 3.8**: Achieving universal health coverage through better health information systems
- **Target 3.d**: Strengthening capacity for early warning and risk reduction of health hazards

The system empowers health authorities in developing regions to make data-driven decisions, reduce disease burden, and save lives through predictive analytics and early intervention.

---

## Project Structure

```
ai_outbreak_dashboard/
├── client/                          # Frontend React application
│   ├── src/
│   │   ├── pages/                   # Page components
│   │   │   ├── Home.tsx             # Landing page
│   │   │   ├── Dashboard.tsx        # Main dashboard
│   │   │   ├── Predictions.tsx      # Predictions page
│   │   │   └── Alerts.tsx           # Alerts management
│   │   ├── components/              # Reusable UI components
│   │   ├── lib/trpc.ts              # tRPC client
│   │   └── App.tsx                  # Main app component
│   └── public/                      # Static assets
├── server/                          # Backend Express application
│   ├── routers.ts                   # tRPC procedure definitions
│   ├── db.ts                        # Database query helpers
│   └── _core/                       # Core infrastructure
├── ml/                              # Machine learning module
│   ├── outbreak_predictor.py        # ML model implementation
│   ├── test_outbreak_predictor.py   # Unit tests
│   └── __init__.py                  # Module initialization
├── drizzle/                         # Database schema & migrations
│   └── schema.ts                    # Table definitions
├── PROJECT_DESIGN.md                # Detailed design document
├── README.md                        # This file
└── todo.md                          # Project task tracking
```

---

## Future Enhancements

Potential improvements for future versions:

1. **Advanced Visualizations**: Interactive maps with geographic heatmaps
2. **Real-time Data Streaming**: WebSocket integration for live updates
3. **Mobile App**: Native mobile application for field workers
4. **Multi-language Support**: Localization for different regions
5. **Advanced Analytics**: Correlation analysis and trend decomposition
6. **Ensemble Models**: Combine multiple models for improved accuracy
7. **Explainability**: SHAP values for model interpretability
8. **Integration with Health Systems**: Direct integration with national health surveillance systems

---

## Contributing

To contribute to this project:

1. Create a new branch for your feature
2. Make your changes and test thoroughly
3. Commit with clear, descriptive messages
4. Submit a pull request with documentation

---

## License

This project is developed as part of a graduation project supporting UN Sustainable Development Goals.

---

## Support & Contact

For questions, issues, or suggestions:

1. Check the PROJECT_DESIGN.md for detailed technical information
2. Review the todo.md for project status and planned features
3. Contact the development team for support

---

## References

- UN Sustainable Development Goals: https://www.un.org/sustainabledevelopment/
- WHO Disease Outbreak Investigation: https://www.who.int/emergencies/surveillance
- CDC Prediction Models: https://www.cdc.gov/
- Kaggle Disease Datasets: https://www.kaggle.com/
- UN Data Portal: https://data.un.org/
- scikit-learn Documentation: https://scikit-learn.org/
- React Documentation: https://react.dev/
- Express.js Documentation: https://expressjs.com/

---

**Last Updated**: November 2025  
**Version**: 1.0.0  
**Status**: Production Ready
