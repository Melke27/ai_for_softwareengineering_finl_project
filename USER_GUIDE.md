# EpiPredict User Guide

## Table of Contents
1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [Viewing Predictions](#viewing-predictions)
4. [Managing Alerts](#managing-alerts)
5. [Understanding Risk Levels](#understanding-risk-levels)
6. [Data Interpretation](#data-interpretation)
7. [Admin Functions](#admin-functions)
8. [FAQ](#faq)

---

## Getting Started

### Logging In
1. Navigate to the EpiPredict homepage
2. Click the "Sign In" button
3. Authenticate using your credentials via the OAuth provider
4. Upon successful login, you'll be redirected to the dashboard

### First Time Setup
After logging in for the first time:
- Familiarize yourself with the dashboard layout
- Check your user role (displayed in the navigation menu)
- Review active alerts if any
- Explore the predictions for your region of interest

---

## Dashboard Overview

The main dashboard provides a quick overview of the current outbreak situation:

### Key Metrics
- **Active Alerts**: Total number of unacknowledged alerts with severity breakdown
  - Critical (red): Immediate action required
  - High (orange): Urgent attention needed
  - Medium (yellow): Monitor closely
  - Low (green): Standard monitoring

- **High-Risk Regions**: Count of regions currently at high or critical risk level

- **Latest Predictions**: Most recent outbreak predictions across all monitored regions

### Dashboard Sections

#### 1. Alert Summary
Displays the most recent alerts with:
- Disease type
- Region affected
- Risk level
- Time generated
- Quick action buttons

#### 2. Prediction Overview
Shows upcoming predictions with:
- Forecasted case counts
- Confidence levels
- Model version used
- Prediction dates

#### 3. Quick Actions
Provides shortcuts to:
- View all predictions
- Manage alerts
- Add new data (admin only)
- View model metrics

---

## Viewing Predictions

### Accessing Predictions
1. Click "Predictions" in the navigation menu
2. The predictions page displays all outbreak forecasts

### Filtering Predictions
Use the filter controls to narrow down results:

**By Region**
- Select from dropdown: Southeast Asia, South Asia, Africa, Latin America, Caribbean, etc.
- Or choose "All Regions" to see predictions globally

**By Disease**
- Dengue Fever
- Malaria
- Influenza
- Or "All Diseases" for comprehensive view

**By Date Range**
- Use the date picker to select custom date ranges
- Default shows the next 30 days

### Interpreting Prediction Cards

Each prediction card displays:

```
┌─────────────────────────────────────────┐
│ Region: Southeast Asia                  │
│ Disease: Dengue                         │
│─────────────────────────────────────────│
│ Predicted Cases: 1,250                  │
│ Risk Level: High ⚠️                     │
│ Confidence: 87%                         │
│ Prediction Date: 2025-11-20             │
│ Model: Random Forest v2.1               │
└─────────────────────────────────────────┘
```

**Key Fields:**
- **Predicted Cases**: Forecasted number of disease cases
- **Risk Level**: Classification based on increase from baseline
- **Confidence**: Model's certainty in the prediction (higher is better)
- **Prediction Date**: When the outbreak is expected
- **Model**: ML algorithm and version used

### Exporting Predictions
1. Select predictions you want to export
2. Click "Export" button
3. Choose format (CSV, PDF, or JSON)
4. Data will download to your device

---

## Managing Alerts

### Understanding Alerts

Alerts are automatically generated when predictions exceed risk thresholds:
- **Critical**: >100% increase from baseline
- **High**: 50-100% increase
- **Medium**: 10-50% increase
- **Low**: <10% increase

### Viewing Active Alerts
1. Navigate to "Alerts" page
2. Active (unacknowledged) alerts appear at the top
3. Alerts are color-coded by severity:
   - 🔴 Red: Critical
   - 🟠 Orange: High
   - 🟡 Yellow: Medium
   - 🟢 Green: Low

### Acknowledging Alerts
When you've reviewed and taken action on an alert:
1. Click on the alert to view details
2. Review the full information
3. Click "Acknowledge" button
4. Add optional notes about actions taken
5. Alert moves to "Acknowledged" section

**Important**: Acknowledging an alert indicates that health authorities have been notified and appropriate response measures are being implemented.

### Alert Notifications
- Desktop notifications (if enabled)
- Email alerts for critical risk levels
- In-app notification badge
- Alert summary in daily digest email

### Bulk Actions
For multiple alerts:
1. Select checkboxes next to alerts
2. Use bulk action menu:
   - Acknowledge selected
   - Export selected
   - Filter by severity

---

## Understanding Risk Levels

### Risk Classification

The system uses a four-tier risk classification:

#### Low Risk 🟢
- **Criteria**: <10% increase from baseline
- **Action**: Continue standard monitoring
- **Response Time**: Routine surveillance
- **Example**: 50 cases predicted vs. 48 baseline

#### Medium Risk 🟡
- **Criteria**: 10-50% increase from baseline
- **Action**: Prepare response resources
- **Response Time**: Within 1 week
- **Example**: 150 cases predicted vs. 120 baseline

#### High Risk 🟠
- **Criteria**: 50-100% increase from baseline
- **Action**: Activate response protocols
- **Response Time**: Within 48 hours
- **Example**: 400 cases predicted vs. 250 baseline

#### Critical Risk 🔴
- **Criteria**: >100% increase from baseline
- **Action**: Emergency response required
- **Response Time**: Immediate (within 24 hours)
- **Example**: 1,000 cases predicted vs. 450 baseline

### What Each Risk Level Means

**Low**: Business as usual. Continue monitoring trends.

**Medium**: Enhanced surveillance. Prepare supplies and personnel.

**High**: Mobilize response teams. Alert healthcare facilities.

**Critical**: Full emergency activation. Coordinate with national authorities.

---

## Data Interpretation

### Model Confidence

Confidence scores indicate how certain the model is about its prediction:

- **90-100%**: Very high confidence - strong data patterns
- **80-89%**: High confidence - reliable prediction
- **70-79%**: Moderate confidence - monitor closely
- **Below 70%**: Lower confidence - use with caution

**Factors affecting confidence:**
- Data completeness
- Historical pattern consistency
- Environmental variable stability
- Recent data quality

### Time-Series Trends

Understanding the visualizations:

**Upward Trend** 📈
- Cases increasing over time
- May indicate outbreak onset
- Requires increased vigilance

**Downward Trend** 📉
- Cases decreasing
- Interventions may be working
- Continue current measures

**Seasonal Pattern** 🔄
- Predictable fluctuations
- Expected for certain diseases
- Plan interventions accordingly

**Sudden Spike** ⚡
- Rapid increase
- Potential outbreak signal
- Investigate immediately

### Environmental Factors

Weather conditions affecting disease spread:

**Dengue**
- High temperatures (25-30°C)
- High humidity (>70%)
- Rainfall creating breeding sites

**Malaria**
- Warm temperatures (20-30°C)
- High humidity
- Standing water

**Influenza**
- Cooler temperatures (<15°C)
- Low humidity (<50%)
- Indoor crowding conditions

---

## Admin Functions

### Adding Disease Data

**For Administrators Only**

1. Navigate to Admin Panel
2. Select "Add Disease Case Data"
3. Fill in required fields:
   - Region
   - Disease type
   - Number of cases
   - Date reported
   - Population (optional)
4. Click "Submit"
5. Data is validated and added to database

### Adding Weather Data

1. Access Admin Panel → "Add Weather Data"
2. Enter information:
   - Region
   - Date
   - Temperature (°C)
   - Humidity (%)
   - Precipitation (mm)
3. Submit for processing

### Managing Predictions

Manually create predictions:
1. Admin Panel → "Generate Prediction"
2. Select:
   - Region
   - Disease
   - Date range
3. System runs ML model
4. Review and approve prediction
5. Publish to dashboard

### User Management

Admins can:
- View all users
- Assign/modify roles
- Deactivate accounts
- Review user activity logs

---

## FAQ

### General Questions

**Q: How often are predictions updated?**
A: Predictions are generated daily using the latest data. New predictions typically appear by 6 AM local time.

**Q: What is the prediction accuracy?**
A: Model accuracy varies by disease and region but typically ranges from 75-90%. Check the "Model Metrics" page for detailed performance statistics.

**Q: Can I view historical predictions?**
A: Yes, use the date range filter on the Predictions page to view past predictions and compare with actual outcomes.

**Q: Why do some regions have more predictions than others?**
A: Data availability varies by region. More comprehensive data leads to more frequent and accurate predictions.

### Technical Questions

**Q: What machine learning models are used?**
A: The system uses multiple algorithms:
- Random Forest (primary)
- Gradient Boosting
- ARIMA/SARIMA (time-series)
- Prophet (seasonal patterns)

**Q: How is weather data integrated?**
A: Weather data is automatically collected from OpenWeatherMap API and correlated with disease case data to identify environmental triggers.

**Q: Can I export data for my own analysis?**
A: Yes, use the Export function on any page to download data in CSV or JSON format.

**Q: How do I report incorrect data?**
A: Contact your system administrator or use the "Report Issue" link in the footer.

### Troubleshooting

**Q: Predictions aren't loading**
- Check your internet connection
- Refresh the page
- Clear browser cache
- Contact support if issue persists

**Q: Can't acknowledge alerts**
- Ensure you're logged in
- Check your user role permissions
- Try a different browser

**Q: Charts not displaying**
- Enable JavaScript in your browser
- Update to the latest browser version
- Disable ad blockers

**Q: Forgotten password**
- Use "Forgot Password" link on login page
- Contact your organization's IT administrator
- Check spam folder for reset email

---

## Best Practices

### For Health Professionals
1. **Check the dashboard daily** - Stay informed of new predictions
2. **Respond to alerts promptly** - Time is critical for outbreak response
3. **Document your actions** - Add notes when acknowledging alerts
4. **Share insights** - Report observed trends to administrators
5. **Verify predictions** - Cross-reference with local surveillance data

### For Administrators
1. **Maintain data quality** - Regular data validation
2. **Monitor model performance** - Review metrics weekly
3. **Update user permissions** - Keep roles current
4. **Back up data regularly** - Ensure data integrity
5. **Train new users** - Provide orientation for new staff

### For Researchers
1. **Export data regularly** - For offline analysis
2. **Compare model predictions** - Validate against actual outcomes
3. **Suggest improvements** - Share findings with development team
4. **Document methodology** - Track your analysis process
5. **Collaborate** - Share insights with other users

---

## Getting Help

### Support Resources
- **Documentation**: PROJECT_DESIGN.md for technical details
- **Video Tutorials**: Available in the Help menu
- **Email Support**: support@epipredict.org
- **User Forum**: community.epipredict.org

### Reporting Issues
When reporting problems, include:
1. Your username (not password!)
2. Browser and version
3. Page where issue occurred
4. Steps to reproduce
5. Screenshot if possible

### Feature Requests
We welcome suggestions! Submit via:
- Feature request form (in Help menu)
- User feedback surveys
- Community forum discussions

---

## Updates and Changes

**Version 1.0.0 - November 2025**
- Initial release
- Support for 3 diseases (Dengue, Malaria, Influenza)
- 5 default regions
- Multiple ML models
- Alert system
- Role-based access control

Check the application footer for current version information and release notes.

---

**Last Updated**: November 2025  
**Document Version**: 1.0.0  
**For Technical Support**: support@epipredict.org

