/**
 * Detects if a message is a greeting (Good Morning/Good Night)
 */

export interface GreetingInfo {
    isGreeting: boolean;
    type: 'morning' | 'night' | null;
    confidence: number;
}

export function detectGreeting(content: string): GreetingInfo {
    const lowerContent = content.toLowerCase().trim();

    // Morning patterns
    const morningPatterns = [
        /\b(good\s+)?morning\b/i,
        /\bgm\b/i,
        /\bgood\s+day\b/i,
        /\brising\s+and\s+shining\b/i,
        /\bwake\s+up\b/i,
        /\b🌅\b/,
        /\b🌞\b/,
        /\b☀️\b/,
    ];

    // Night patterns
    const nightPatterns = [
        /\b(good\s+)?night\b/i,
        /\bgn\b/i,
        /\bgood\s+evening\b/i,
        /\bsweet\s+dreams\b/i,
        /\bsleep\s+well\b/i,
        /\b🌙\b/,
        /\b🌛\b/,
        /\b🌜\b/,
        /\b🌚\b/,
        /\b💤\b/,
    ];

    // Check for morning
    const isMorning = morningPatterns.some(pattern => pattern.test(lowerContent));
    if (isMorning) {
        return {
            isGreeting: true,
            type: 'morning',
            confidence: 0.9,
        };
    }

    // Check for night
    const isNight = nightPatterns.some(pattern => pattern.test(lowerContent));
    if (isNight) {
        return {
            isGreeting: true,
            type: 'night',
            confidence: 0.9,
        };
    }

    // Time-based detection (if message sent at specific times)
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12 && lowerContent.length < 20) {
        // Morning hours, short message might be greeting
        return {
            isGreeting: true,
            type: 'morning',
            confidence: 0.6,
        };
    }

    if (hour >= 20 || hour < 5) {
        // Night hours, short message might be greeting
        return {
            isGreeting: true,
            type: 'night',
            confidence: 0.6,
        };
    }

    return {
        isGreeting: false,
        type: null,
        confidence: 0,
    };
}
