"""
Unit tests for the outbreak prediction module.
Tests data preparation, model training, and prediction functionality.
"""

import unittest
import numpy as np
from datetime import datetime, timedelta
from outbreak_predictor import OutbreakPredictor, ModelEvaluator


class TestOutbreakPredictor(unittest.TestCase):
    """Test cases for OutbreakPredictor class."""

    def setUp(self):
        """Set up test fixtures."""
        self.predictor = OutbreakPredictor(model_version="test_v1.0")
        self.cases_data, self.weather_data = OutbreakPredictor.load_sample_data()

    def test_initialization(self):
        """Test predictor initialization."""
        self.assertEqual(self.predictor.model_version, "test_v1.0")
        self.assertEqual(len(self.predictor.models), 0)
        self.assertEqual(len(self.predictor.metrics), 0)

    def test_load_sample_data(self):
        """Test loading sample data."""
        cases_data, weather_data = OutbreakPredictor.load_sample_data()
        
        self.assertEqual(len(cases_data), 365)
        self.assertEqual(len(weather_data), 365)
        
        # Check data structure
        self.assertIn('date', cases_data[0])
        self.assertIn('casesReported', cases_data[0])
        self.assertIn('temperature', weather_data[0])
        self.assertIn('humidity', weather_data[0])
        self.assertIn('precipitation', weather_data[0])

    def test_prepare_features(self):
        """Test feature preparation."""
        X, y, feature_names = self.predictor.prepare_features(
            self.cases_data,
            self.weather_data,
            lookback_days=30
        )
        
        # Check shapes
        self.assertEqual(X.shape[1], 8)  # 8 features
        self.assertEqual(len(y), X.shape[0])
        self.assertEqual(len(feature_names), 8)
        
        # Check feature names
        expected_features = [
            'avg_cases_30d', 'max_cases_30d', 'trend_30d', 'volatility_30d',
            'temperature', 'humidity', 'precipitation', 'avg_cases_7d'
        ]
        self.assertEqual(feature_names, expected_features)
        
        # Check data validity
        self.assertTrue(np.all(np.isfinite(X)))
        self.assertTrue(np.all(np.isfinite(y)))

    def test_prepare_features_insufficient_data(self):
        """Test that prepare_features raises error with insufficient data."""
        small_data = self.cases_data[:10]
        small_weather = self.weather_data[:10]
        
        with self.assertRaises(ValueError):
            self.predictor.prepare_features(small_data, small_weather, lookback_days=30)

    def test_train_random_forest(self):
        """Test Random Forest model training."""
        X, y, _ = self.predictor.prepare_features(
            self.cases_data,
            self.weather_data,
            lookback_days=30
        )
        
        metrics = self.predictor.train_random_forest(X, y, disease='dengue')
        
        # Check metrics structure
        self.assertIn('model_type', metrics)
        self.assertIn('mae', metrics)
        self.assertIn('rmse', metrics)
        self.assertIn('mape', metrics)
        self.assertIn('accuracy', metrics)
        
        # Check metric values are reasonable
        self.assertGreater(metrics['mae'], 0)
        self.assertGreater(metrics['rmse'], 0)
        self.assertGreaterEqual(metrics['accuracy'], 0)
        self.assertLessEqual(metrics['accuracy'], 100)
        
        # Check model is stored
        self.assertIn('rf_dengue', self.predictor.models)
        self.assertIn('rf_dengue', self.predictor.scalers)

    def test_train_gradient_boosting(self):
        """Test Gradient Boosting model training."""
        X, y, _ = self.predictor.prepare_features(
            self.cases_data,
            self.weather_data,
            lookback_days=30
        )
        
        metrics = self.predictor.train_gradient_boosting(X, y, disease='dengue')
        
        # Check metrics structure
        self.assertIn('model_type', metrics)
        self.assertEqual(metrics['model_type'], 'GradientBoosting')
        
        # Check metric values are reasonable
        self.assertGreater(metrics['mae'], 0)
        self.assertGreater(metrics['rmse'], 0)
        
        # Check model is stored
        self.assertIn('gb_dengue', self.predictor.models)

    def test_predict_outbreak(self):
        """Test outbreak prediction."""
        # Train model first
        X, y, _ = self.predictor.prepare_features(
            self.cases_data,
            self.weather_data,
            lookback_days=30
        )
        self.predictor.train_random_forest(X, y, disease='dengue')
        
        # Make prediction
        recent_cases = [15, 18, 22, 25, 28, 32, 35]
        weather = {'temperature': 28, 'humidity': 75, 'precipitation': 5}
        
        prediction = self.predictor.predict_outbreak(
            recent_cases,
            weather,
            model_key='rf_dengue'
        )
        
        # Check prediction structure
        self.assertIn('predicted_cases', prediction)
        self.assertIn('baseline_cases', prediction)
        self.assertIn('risk_level', prediction)
        self.assertIn('confidence', prediction)
        
        # Check prediction values
        self.assertGreaterEqual(prediction['predicted_cases'], 0)
        self.assertIn(prediction['risk_level'], ['low', 'medium', 'high', 'critical'])
        self.assertGreaterEqual(prediction['confidence'], 0)
        self.assertLessEqual(prediction['confidence'], 100)

    def test_predict_outbreak_invalid_model(self):
        """Test that predict_outbreak raises error for invalid model."""
        recent_cases = [15, 18, 22, 25, 28, 32, 35]
        weather = {'temperature': 28, 'humidity': 75, 'precipitation': 5}
        
        with self.assertRaises(ValueError):
            self.predictor.predict_outbreak(
                recent_cases,
                weather,
                model_key='nonexistent_model'
            )

    def test_get_model_summary(self):
        """Test getting model summary."""
        X, y, _ = self.predictor.prepare_features(
            self.cases_data,
            self.weather_data,
            lookback_days=30
        )
        self.predictor.train_random_forest(X, y, disease='dengue')
        
        summary = self.predictor.get_model_summary()
        
        self.assertIn('model_version', summary)
        self.assertIn('trained_models', summary)
        self.assertIn('metrics', summary)
        self.assertIn('rf_dengue', summary['trained_models'])

    def test_feature_importance(self):
        """Test that feature importance is calculated."""
        X, y, _ = self.predictor.prepare_features(
            self.cases_data,
            self.weather_data,
            lookback_days=30
        )
        self.predictor.train_random_forest(X, y, disease='dengue')
        
        importance = self.predictor.feature_importance['rf_dengue']
        
        # Check all features have importance scores
        self.assertEqual(len(importance), 8)
        
        # Check importance scores sum to approximately 1
        total_importance = sum(importance.values())
        self.assertAlmostEqual(total_importance, 1.0, places=1)


class TestModelEvaluator(unittest.TestCase):
    """Test cases for ModelEvaluator class."""

    def test_calculate_metrics(self):
        """Test metric calculation."""
        y_true = np.array([10, 20, 30, 40, 50])
        y_pred = np.array([12, 18, 32, 38, 52])
        
        metrics = ModelEvaluator.calculate_metrics(y_true, y_pred)
        
        self.assertIn('mae', metrics)
        self.assertIn('rmse', metrics)
        self.assertIn('mape', metrics)
        self.assertIn('accuracy', metrics)
        
        # Check metric values
        self.assertGreater(metrics['mae'], 0)
        self.assertGreater(metrics['rmse'], 0)
        self.assertGreater(metrics['accuracy'], 0)

    def test_calculate_metrics_perfect_prediction(self):
        """Test metrics with perfect predictions."""
        y_true = np.array([10, 20, 30, 40, 50])
        y_pred = np.array([10, 20, 30, 40, 50])
        
        metrics = ModelEvaluator.calculate_metrics(y_true, y_pred)
        
        # Perfect prediction should have zero error
        self.assertEqual(metrics['mae'], 0.0)
        self.assertEqual(metrics['rmse'], 0.0)
        self.assertEqual(metrics['accuracy'], 100.0)


class TestDataIntegrity(unittest.TestCase):
    """Test data integrity and edge cases."""

    def setUp(self):
        """Set up test fixtures."""
        self.predictor = OutbreakPredictor()

    def test_negative_cases_handled(self):
        """Test that negative case counts are handled properly."""
        cases_data = [
            {'date': '2023-01-01', 'casesReported': 10, 'region': 'Test'},
            {'date': '2023-01-02', 'casesReported': -5, 'region': 'Test'},  # Invalid
            {'date': '2023-01-03', 'casesReported': 15, 'region': 'Test'},
        ]
        weather_data = [
            {'date': '2023-01-01', 'temperature': 25, 'humidity': 70, 'precipitation': 5, 'region': 'Test'},
            {'date': '2023-01-02', 'temperature': 26, 'humidity': 72, 'precipitation': 3, 'region': 'Test'},
            {'date': '2023-01-03', 'temperature': 27, 'humidity': 75, 'precipitation': 4, 'region': 'Test'},
        ]
        
        # Should handle gracefully (negative values may be present in data)
        X, y, _ = self.predictor.prepare_features(cases_data, weather_data, lookback_days=1)
        self.assertGreater(len(X), 0)

    def test_missing_weather_features(self):
        """Test handling of missing weather features."""
        cases_data = [
            {'date': f'2023-01-{i:02d}', 'casesReported': 10 + i, 'region': 'Test'}
            for i in range(1, 36)
        ]
        weather_data = [
            {'date': f'2023-01-{i:02d}', 'temperature': 25, 'region': 'Test'}  # Missing humidity and precipitation
            for i in range(1, 36)
        ]
        
        # Should handle gracefully with default values
        X, y, _ = self.predictor.prepare_features(cases_data, weather_data, lookback_days=5)
        self.assertGreater(len(X), 0)


def run_tests():
    """Run all tests."""
    unittest.main(argv=[''], exit=False, verbosity=2)


if __name__ == '__main__':
    run_tests()
