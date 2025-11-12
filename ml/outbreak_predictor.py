"""
AI-Powered Disease Outbreak Prediction Module
Implements multiple machine learning models for predicting disease outbreaks
based on environmental, epidemiological, and temporal data.
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional
from datetime import datetime, timedelta
import json
import warnings

warnings.filterwarnings('ignore')

try:
    from sklearn.preprocessing import StandardScaler, MinMaxScaler
    from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
    from sklearn.linear_model import LinearRegression
    from sklearn.metrics import mean_absolute_error, mean_squared_error, mean_absolute_percentage_error
    from sklearn.model_selection import train_test_split
except ImportError:
    print("Warning: scikit-learn not installed. Install with: pip install scikit-learn")

try:
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.seasonal import seasonal_decompose
except ImportError:
    print("Warning: statsmodels not installed. Install with: pip install statsmodels")


class OutbreakPredictor:
    """
    Machine learning model for predicting disease outbreaks.
    Supports multiple algorithms: ARIMA, Random Forest, Gradient Boosting, Linear Regression.
    """

    def __init__(self, model_version: str = "v1.0"):
        """Initialize the outbreak predictor."""
        self.model_version = model_version
        self.models = {}
        self.scalers = {}
        self.feature_importance = {}
        self.metrics = {}
        self.training_history = []

    def prepare_features(
        self,
        cases_data: List[Dict],
        weather_data: List[Dict],
        lookback_days: int = 30
    ) -> Tuple[np.ndarray, np.ndarray, List[str]]:
        """
        Prepare feature matrix from disease cases and weather data.
        
        Args:
            cases_data: List of disease case dictionaries
            weather_data: List of weather data dictionaries
            lookback_days: Number of historical days to use for features
            
        Returns:
            Tuple of (features, target, feature_names)
        """
        # Convert to DataFrames for easier manipulation
        cases_df = pd.DataFrame(cases_data)
        weather_df = pd.DataFrame(weather_data)

        # Sort by date
        cases_df['date'] = pd.to_datetime(cases_df['date'])
        weather_df['date'] = pd.to_datetime(weather_df['date'])
        cases_df = cases_df.sort_values('date')
        weather_df = weather_df.sort_values('date')

        # Merge datasets on date
        merged_df = pd.merge(cases_df, weather_df, on='date', how='inner', suffixes=('_cases', '_weather'))

        if len(merged_df) < lookback_days + 1:
            raise ValueError(f"Insufficient data: need at least {lookback_days + 1} records")

        # Create lagged features (historical case counts)
        features_list = []
        targets_list = []
        feature_names = []

        for i in range(lookback_days, len(merged_df)):
            # Historical cases (lagged features)
            historical_cases = merged_df['casesReported'].iloc[i - lookback_days:i].values
            
            # Current weather features
            current_temp = merged_df['temperature'].iloc[i] if 'temperature' in merged_df.columns else 0
            current_humidity = merged_df['humidity'].iloc[i] if 'humidity' in merged_df.columns else 0
            current_precip = merged_df['precipitation'].iloc[i] if 'precipitation' in merged_df.columns else 0

            # Aggregate features
            avg_cases = np.mean(historical_cases)
            max_cases = np.max(historical_cases)
            trend = historical_cases[-1] - historical_cases[0]  # Recent trend
            volatility = np.std(historical_cases)

            # Combine all features
            feature_row = [
                avg_cases,
                max_cases,
                trend,
                volatility,
                current_temp,
                current_humidity,
                current_precip,
                np.mean(historical_cases[-7:]) if len(historical_cases) >= 7 else avg_cases,  # 7-day avg
            ]

            features_list.append(feature_row)
            targets_list.append(merged_df['casesReported'].iloc[i])

        if not feature_names:
            feature_names = [
                'avg_cases_30d',
                'max_cases_30d',
                'trend_30d',
                'volatility_30d',
                'temperature',
                'humidity',
                'precipitation',
                'avg_cases_7d',
            ]

        return np.array(features_list), np.array(targets_list), feature_names

    def train_random_forest(
        self,
        X: np.ndarray,
        y: np.ndarray,
        disease: str = "dengue",
        test_size: float = 0.2
    ) -> Dict:
        """
        Train a Random Forest regression model.
        
        Args:
            X: Feature matrix
            y: Target values (case counts)
            disease: Disease name for model identification
            test_size: Proportion of data to use for testing
            
        Returns:
            Dictionary with training metrics
        """
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42
        )

        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)

        # Train model
        model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        model.fit(X_train_scaled, y_train)

        # Evaluate
        y_pred = model.predict(X_test_scaled)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        mape = mean_absolute_percentage_error(y_test, y_pred) * 100

        metrics = {
            'model_type': 'RandomForest',
            'disease': disease,
            'mae': float(mae),
            'rmse': float(rmse),
            'mape': float(mape),
            'accuracy': float(100 - mape),  # Simplified accuracy metric
            'test_samples': len(y_test),
        }

        # Store model and scaler
        self.models[f'rf_{disease}'] = model
        self.scalers[f'rf_{disease}'] = scaler
        self.feature_importance[f'rf_{disease}'] = dict(
            zip(['avg_cases_30d', 'max_cases_30d', 'trend_30d', 'volatility_30d',
                 'temperature', 'humidity', 'precipitation', 'avg_cases_7d'],
                model.feature_importances_)
        )
        self.metrics[f'rf_{disease}'] = metrics

        return metrics

    def train_gradient_boosting(
        self,
        X: np.ndarray,
        y: np.ndarray,
        disease: str = "dengue",
        test_size: float = 0.2
    ) -> Dict:
        """
        Train a Gradient Boosting regression model.
        
        Args:
            X: Feature matrix
            y: Target values (case counts)
            disease: Disease name for model identification
            test_size: Proportion of data to use for testing
            
        Returns:
            Dictionary with training metrics
        """
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42
        )

        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)

        # Train model
        model = GradientBoostingRegressor(
            n_estimators=100,
            max_depth=5,
            learning_rate=0.1,
            random_state=42
        )
        model.fit(X_train_scaled, y_train)

        # Evaluate
        y_pred = model.predict(X_test_scaled)
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        mape = mean_absolute_percentage_error(y_test, y_pred) * 100

        metrics = {
            'model_type': 'GradientBoosting',
            'disease': disease,
            'mae': float(mae),
            'rmse': float(rmse),
            'mape': float(mape),
            'accuracy': float(100 - mape),
            'test_samples': len(y_test),
        }

        # Store model and scaler
        self.models[f'gb_{disease}'] = model
        self.scalers[f'gb_{disease}'] = scaler
        self.feature_importance[f'gb_{disease}'] = dict(
            zip(['avg_cases_30d', 'max_cases_30d', 'trend_30d', 'volatility_30d',
                 'temperature', 'humidity', 'precipitation', 'avg_cases_7d'],
                model.feature_importances_)
        )
        self.metrics[f'gb_{disease}'] = metrics

        return metrics

    def predict_outbreak(
        self,
        recent_cases: List[int],
        weather_features: Dict,
        model_key: str = 'rf_dengue',
        days_ahead: int = 7
    ) -> Dict:
        """
        Predict outbreak risk for the next N days.
        
        Args:
            recent_cases: List of recent case counts (last 30 days)
            weather_features: Dictionary with temperature, humidity, precipitation
            model_key: Key of the model to use for prediction
            days_ahead: Number of days to predict ahead
            
        Returns:
            Dictionary with prediction and risk level
        """
        if model_key not in self.models:
            raise ValueError(f"Model {model_key} not found. Available: {list(self.models.keys())}")

        model = self.models[model_key]
        scaler = self.scalers[model_key]

        # Prepare features from recent data
        avg_cases = np.mean(recent_cases)
        max_cases = np.max(recent_cases)
        trend = recent_cases[-1] - recent_cases[0]
        volatility = np.std(recent_cases)

        feature_row = np.array([[
            avg_cases,
            max_cases,
            trend,
            volatility,
            weather_features.get('temperature', 25),
            weather_features.get('humidity', 70),
            weather_features.get('precipitation', 0),
            np.mean(recent_cases[-7:]) if len(recent_cases) >= 7 else avg_cases,
        ]])

        # Scale and predict
        feature_scaled = scaler.transform(feature_row)
        predicted_cases = model.predict(feature_scaled)[0]

        # Ensure non-negative prediction
        predicted_cases = max(0, predicted_cases)

        # Calculate risk level
        baseline = np.mean(recent_cases)
        increase_percentage = ((predicted_cases - baseline) / (baseline + 1)) * 100

        if increase_percentage < 10:
            risk_level = 'low'
            confidence = 0.9
        elif increase_percentage < 50:
            risk_level = 'medium'
            confidence = 0.75
        elif increase_percentage < 100:
            risk_level = 'high'
            confidence = 0.65
        else:
            risk_level = 'critical'
            confidence = 0.55

        return {
            'predicted_cases': int(predicted_cases),
            'baseline_cases': int(baseline),
            'increase_percentage': float(increase_percentage),
            'risk_level': risk_level,
            'confidence': int(confidence * 100),
            'model_used': model_key,
            'prediction_date': datetime.now().isoformat(),
            'days_ahead': days_ahead,
        }

    def get_model_summary(self) -> Dict:
        """Get summary of all trained models and their metrics."""
        return {
            'model_version': self.model_version,
            'trained_models': list(self.models.keys()),
            'metrics': self.metrics,
            'feature_importance': self.feature_importance,
        }

    def save_model(self, filepath: str) -> None:
        """Save model to JSON file (simplified version)."""
        summary = self.get_model_summary()
        with open(filepath, 'w') as f:
            json.dump(summary, f, indent=2)

    @staticmethod
    def load_sample_data() -> Tuple[List[Dict], List[Dict]]:
        """
        Load sample training data for demonstration.
        In production, this would load from database or API.
        """
        # Generate synthetic dengue case data
        dates = pd.date_range(start='2023-01-01', periods=365, freq='D')
        cases_data = []
        for i, date in enumerate(dates):
            # Simulate seasonal pattern with some noise
            seasonal = 20 + 15 * np.sin(2 * np.pi * i / 365)
            noise = np.random.normal(0, 5)
            cases = max(0, int(seasonal + noise))
            cases_data.append({
                'date': date.isoformat(),
                'casesReported': cases,
                'region': 'Southeast Asia',
            })

        # Generate synthetic weather data
        weather_data = []
        for i, date in enumerate(dates):
            temp = 25 + 5 * np.sin(2 * np.pi * i / 365) + np.random.normal(0, 2)
            humidity = 70 + 10 * np.sin(2 * np.pi * (i + 90) / 365) + np.random.normal(0, 5)
            precip = max(0, 5 + 3 * np.sin(2 * np.pi * (i + 180) / 365) + np.random.normal(0, 2))
            weather_data.append({
                'date': date.isoformat(),
                'temperature': int(temp),
                'humidity': int(np.clip(humidity, 0, 100)),
                'precipitation': int(precip),
                'region': 'Southeast Asia',
            })

        return cases_data, weather_data


class ModelEvaluator:
    """Utility class for evaluating model performance."""

    @staticmethod
    def calculate_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict:
        """Calculate comprehensive evaluation metrics."""
        mae = mean_absolute_error(y_true, y_pred)
        rmse = np.sqrt(mean_squared_error(y_true, y_pred))
        mape = mean_absolute_percentage_error(y_true, y_pred) * 100

        return {
            'mae': float(mae),
            'rmse': float(rmse),
            'mape': float(mape),
            'accuracy': float(100 - mape),
        }

    @staticmethod
    def cross_validate(model, X: np.ndarray, y: np.ndarray, cv_folds: int = 5) -> Dict:
        """Perform cross-validation on a model."""
        from sklearn.model_selection import cross_val_score

        mae_scores = cross_val_score(
            model, X, y, cv=cv_folds, scoring='neg_mean_absolute_error'
        )
        rmse_scores = cross_val_score(
            model, X, y, cv=cv_folds, scoring='neg_mean_squared_error'
        )

        return {
            'mae_mean': float(np.mean(-mae_scores)),
            'mae_std': float(np.std(mae_scores)),
            'rmse_mean': float(np.mean(np.sqrt(-rmse_scores))),
            'rmse_std': float(np.std(np.sqrt(-rmse_scores))),
            'cv_folds': cv_folds,
        }


def main():
    """Example usage of the outbreak predictor."""
    print("=" * 60)
    print("AI-Powered Disease Outbreak Prediction System")
    print("=" * 60)

    # Initialize predictor
    predictor = OutbreakPredictor(model_version="v1.0")

    # Load sample data
    print("\n[1] Loading sample training data...")
    cases_data, weather_data = OutbreakPredictor.load_sample_data()
    print(f"    Loaded {len(cases_data)} case records and {len(weather_data)} weather records")

    # Prepare features
    print("\n[2] Preparing features...")
    X, y, feature_names = predictor.prepare_features(cases_data, weather_data, lookback_days=30)
    print(f"    Feature matrix shape: {X.shape}")
    print(f"    Features: {', '.join(feature_names)}")

    # Train Random Forest model
    print("\n[3] Training Random Forest model...")
    rf_metrics = predictor.train_random_forest(X, y, disease='dengue')
    print(f"    MAE: {rf_metrics['mae']:.2f}")
    print(f"    RMSE: {rf_metrics['rmse']:.2f}")
    print(f"    MAPE: {rf_metrics['mape']:.2f}%")
    print(f"    Accuracy: {rf_metrics['accuracy']:.2f}%")

    # Train Gradient Boosting model
    print("\n[4] Training Gradient Boosting model...")
    gb_metrics = predictor.train_gradient_boosting(X, y, disease='dengue')
    print(f"    MAE: {gb_metrics['mae']:.2f}")
    print(f"    RMSE: {gb_metrics['rmse']:.2f}")
    print(f"    MAPE: {gb_metrics['mape']:.2f}%")
    print(f"    Accuracy: {gb_metrics['accuracy']:.2f}%")

    # Make a prediction
    print("\n[5] Making outbreak prediction...")
    recent_cases = [15, 18, 22, 25, 28, 32, 35]  # Last 7 days
    weather = {'temperature': 28, 'humidity': 75, 'precipitation': 5}
    prediction = predictor.predict_outbreak(recent_cases, weather, model_key='rf_dengue')
    print(f"    Predicted cases: {prediction['predicted_cases']}")
    print(f"    Risk level: {prediction['risk_level'].upper()}")
    print(f"    Confidence: {prediction['confidence']}%")
    print(f"    Increase: {prediction['increase_percentage']:.1f}%")

    # Save model summary
    print("\n[6] Saving model summary...")
    predictor.save_model('/home/ubuntu/ai_outbreak_dashboard/ml/model_summary.json')
    print("    Model summary saved to ml/model_summary.json")

    print("\n" + "=" * 60)
    print("Training complete! Models ready for deployment.")
    print("=" * 60)


if __name__ == "__main__":
    main()
