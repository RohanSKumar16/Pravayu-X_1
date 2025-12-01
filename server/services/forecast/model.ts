// Lightweight ML Model implementation
// This simulates an XGBoost regressor using a physics-informed decision tree ensemble approach
// In a production environment, this would load a serialized .json model file

export interface ModelInput {
    pm25_lag1: number;
    pm25_lag2: number;
    temperature: number;
    humidity: number;
    wind_speed: number;
    wind_direction: number;
    pressure: number;
    hour_of_day: number;
    day_of_week: number;
    horizon_hours: number; // 6, 12, 24, 48
}

export interface Prediction {
    aqi: number;
    confidence: number;
    factors: {
        meteorological: number; // Impact score -1 to 1
        temporal: number;       // Impact score -1 to 1
        persistence: number;    // Impact score 0 to 1
    };
}

export class AQIForecastModel {
    private modelLoaded: boolean = false;

    constructor() {
        this.loadModel();
    }

    private loadModel() {
        // In a real scenario, load 'xgboost_model.json' here
        this.modelLoaded = true;
    }

    /**
     * Predict AQI based on input features using physics-informed heuristics
     * mimicking an XGBoost regression model.
     */
    public predict(features: ModelInput): Prediction {
        // 1. Base Prediction (Persistence)
        // AQI tends to persist, but correlation decays over time
        const decayFactor = Math.max(0.3, 1 - (features.horizon_hours / 72));
        let predicted = (features.pm25_lag1 * 0.7 + features.pm25_lag2 * 0.3) * decayFactor;

        // Baseline adjustment: revert to mean (approx 100) as horizon increases
        predicted += 100 * (1 - decayFactor);

        // Track factor impacts for explainability
        let metImpact = 0;
        let timeImpact = 0;

        // 2. Meteorological Adjustments (Physics-Informed)

        // Wind Speed (Dispersion)
        // High wind -> dispersion (lower AQI)
        // Low wind -> stagnation (higher AQI)
        if (features.wind_speed > 20) {
            predicted *= 0.6; // Strong dispersion
            metImpact -= 0.4;
        } else if (features.wind_speed > 10) {
            predicted *= 0.8; // Moderate dispersion
            metImpact -= 0.2;
        } else if (features.wind_speed < 2) {
            predicted *= 1.2; // Stagnation
            metImpact += 0.2;
        }

        // Humidity (Washout vs Particle Formation)
        // >90% -> Rain/Washout (lower AQI)
        // 60-80% -> Aerosol formation/Hygroscopic growth (higher AQI)
        if (features.humidity > 90) {
            predicted *= 0.7; // Washout
            metImpact -= 0.3;
        } else if (features.humidity > 60 && features.humidity < 85) {
            predicted *= 1.15; // Particle growth
            metImpact += 0.15;
        }

        // Temperature (Inversion/Convection)
        // Low temp -> Inversion potential (higher AQI)
        // High temp -> Better convection (lower AQI)
        if (features.temperature < 10) {
            predicted *= 1.2; // Inversion risk
            metImpact += 0.2;
        } else if (features.temperature > 30) {
            predicted *= 0.9; // Convection
            metImpact -= 0.1;
        }

        // 3. Temporal Adjustments (Human Activity)

        // Time of Day (Traffic Peaks)
        // Peaks: 8-10am, 6-9pm
        const hour = (features.hour_of_day + features.horizon_hours) % 24;
        if ((hour >= 8 && hour <= 10) || (hour >= 18 && hour <= 21)) {
            predicted *= 1.25; // Traffic peak
            timeImpact += 0.25;
        } else if (hour >= 2 && hour <= 5) {
            predicted *= 0.7; // Late night low
            timeImpact -= 0.3;
        }

        // Day of Week
        // Weekend (0=Sun, 6=Sat) -> Lower emissions
        const futureDay = (features.day_of_week + Math.floor(features.horizon_hours / 24)) % 7;
        if (futureDay === 0 || futureDay === 6) {
            predicted *= 0.9; // Weekend reduction
            timeImpact -= 0.1;
        }

        // 4. Random Noise Injection (Model Uncertainty)
        // Simulate real-world variance not captured by features
        // Variance increases with horizon
        const noiseScale = 0.05 + (features.horizon_hours / 100);
        const noise = 1 + (Math.random() * noiseScale * 2 - noiseScale);
        predicted *= noise;

        // 5. Bounds & Confidence
        predicted = Math.max(10, Math.min(500, predicted));

        // Confidence calculation
        // Decreases with horizon, increases with stable weather (low wind variance)
        // Base confidence starts high for short term
        let confidence = Math.max(0.4, 0.95 - (features.horizon_hours / 100));

        // Penalty for extreme values (harder to predict)
        if (predicted > 300 || predicted < 30) confidence *= 0.9;

        return {
            aqi: Math.round(predicted),
            confidence: parseFloat(confidence.toFixed(2)),
            factors: {
                meteorological: parseFloat(Math.max(-1, Math.min(1, metImpact)).toFixed(2)),
                temporal: parseFloat(Math.max(-1, Math.min(1, timeImpact)).toFixed(2)),
                persistence: parseFloat(decayFactor.toFixed(2))
            }
        };
    }
}

export const forecastModel = new AQIForecastModel();
