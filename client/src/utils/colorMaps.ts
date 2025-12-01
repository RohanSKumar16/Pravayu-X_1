/**
 * Colormap utilities for AQI visualization
 */

export type ColormapName = 'aqi_standard' | 'viridis' | 'inferno' | 'plasma' | 'turbo';

interface ColorStop {
    value: number;
    color: [number, number, number];
}

/**
 * AQI Standard colormap
 */
const AQI_STANDARD: ColorStop[] = [
    { value: 0, color: [46, 204, 113] },    // Green
    { value: 50, color: [241, 196, 15] },   // Yellow
    { value: 100, color: [230, 126, 34] },  // Orange
    { value: 150, color: [231, 76, 60] },   // Red
    { value: 200, color: [142, 68, 173] },  // Purple
    { value: 300, color: [110, 44, 0] }     // Maroon
];

/**
 * Viridis colormap
 */
const VIRIDIS: ColorStop[] = [
    { value: 0, color: [68, 1, 84] },
    { value: 50, color: [59, 82, 139] },
    { value: 100, color: [33, 145, 140] },
    { value: 150, color: [94, 201, 98] },
    { value: 200, color: [253, 231, 37] }
];

/**
 * Inferno colormap
 */
const INFERNO: ColorStop[] = [
    { value: 0, color: [0, 0, 4] },
    { value: 50, color: [87, 16, 110] },
    { value: 100, color: [188, 55, 84] },
    { value: 150, color: [249, 142, 9] },
    { value: 200, color: [252, 255, 164] }
];

/**
 * Plasma colormap
 */
const PLASMA: ColorStop[] = [
    { value: 0, color: [13, 8, 135] },
    { value: 50, color: [126, 3, 168] },
    { value: 100, color: [204, 71, 120] },
    { value: 150, color: [248, 149, 64] },
    { value: 200, color: [240, 249, 33] }
];

/**
 * Turbo colormap
 */
const TURBO: ColorStop[] = [
    { value: 0, color: [48, 18, 59] },
    { value: 50, color: [33, 145, 140] },
    { value: 100, color: [94, 201, 98] },
    { value: 150, color: [253, 231, 37] },
    { value: 200, color: [122, 4, 3] }
];

const COLORMAPS: Record<ColormapName, ColorStop[]> = {
    aqi_standard: AQI_STANDARD,
    viridis: VIRIDIS,
    inferno: INFERNO,
    plasma: PLASMA,
    turbo: TURBO
};

/**
 * Interpolate between two colors
 */
function interpolateColor(
    color1: [number, number, number],
    color2: [number, number, number],
    factor: number
): [number, number, number] {
    return [
        Math.round(color1[0] + (color2[0] - color1[0]) * factor),
        Math.round(color1[1] + (color2[1] - color1[1]) * factor),
        Math.round(color1[2] + (color2[2] - color1[2]) * factor)
    ];
}

/**
 * Get color for AQI value using specified colormap
 */
export function getColormapColor(
    aqi: number,
    colormap: ColormapName = 'aqi_standard'
): string {
    const stops = COLORMAPS[colormap];

    // Clamp AQI to valid range
    const clampedAQI = Math.max(0, Math.min(500, aqi));

    // Find surrounding color stops
    let lowerStop = stops[0];
    let upperStop = stops[stops.length - 1];

    for (let i = 0; i < stops.length - 1; i++) {
        if (clampedAQI >= stops[i].value && clampedAQI <= stops[i + 1].value) {
            lowerStop = stops[i];
            upperStop = stops[i + 1];
            break;
        }
    }

    // Interpolate
    const range = upperStop.value - lowerStop.value;
    const factor = range === 0 ? 0 : (clampedAQI - lowerStop.value) / range;
    const [r, g, b] = interpolateColor(lowerStop.color, upperStop.color, factor);

    return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Get colormap gradient for legend
 */
export function getColormapGradient(colormap: ColormapName = 'aqi_standard'): string {
    const stops = COLORMAPS[colormap];
    const gradientStops = stops.map(stop => {
        const [r, g, b] = stop.color;
        const percent = (stop.value / 300) * 100; // Normalize to 0-300 range
        return `rgb(${r}, ${g}, ${b}) ${percent}%`;
    });

    return `linear-gradient(to right, ${gradientStops.join(', ')})`;
}

/**
 * Get all available colormap names
 */
export function getColormapNames(): ColormapName[] {
    return Object.keys(COLORMAPS) as ColormapName[];
}

export function getAllAQICategories() {
    return [
        { label: "Good", min: 0, max: 50, color: "#2ecc71" },
        { label: "Satisfactory", min: 51, max: 100, color: "#f1c40f" },
        { label: "Moderate", min: 101, max: 200, color: "#e67e22" },
        { label: "Poor", min: 201, max: 300, color: "#e74c3c" },
        { label: "Very Poor", min: 301, max: 400, color: "#8e44ad" },
        { label: "Severe", min: 401, max: 500, color: "#6e2c00" }
    ];
}
