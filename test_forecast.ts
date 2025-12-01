
import { generateForecast } from "./server/services/forecast/combine";

async function testForecast() {
    console.log("Starting Forecast Test...");

    try {
        // Test Case 1: Delhi (Known high pollution area)
        console.log("\nTesting Delhi (28.61, 77.20)...");
        const start = Date.now();
        const result = await generateForecast("Delhi", 28.61, 77.20);
        const duration = Date.now() - start;

        console.log(`✅ Forecast generated in ${duration}ms`);
        console.log(`City: ${result.city}`);
        console.log(`Trend: ${result.statistics.trend}`);
        console.log(`Confidence: ${result.confidence * 100}%`);
        console.log(`Forecast Points: ${result.forecast.length}`);

        // Validation
        if (result.forecast.length !== 48) throw new Error("Expected 48 forecast points");
        if (result.statistics.min < 0 || result.statistics.max > 1000) throw new Error("AQI out of reasonable range");
        if (!result.statistics.dominantPollutant) throw new Error("Missing dominant pollutant");

        console.log("Sample Forecast Point (12h):", result.forecast[11]);

        // Test Case 2: London (Different weather pattern)
        console.log("\nTesting London (51.50, -0.12)...");
        const result2 = await generateForecast("London", 51.50, -0.12);
        console.log(`✅ Forecast generated`);
        console.log(`Avg AQI: ${result2.statistics.avg}`);

    } catch (error) {
        console.error("❌ Test Failed:", error);
        process.exit(1);
    }
}

testForecast();
