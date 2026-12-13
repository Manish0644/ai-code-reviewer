const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function withRetry(operation, wait = sleep) {
    const retryable = [500, 502, 503, 504];
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const value = await operation();
            return { value, attempts: attempt };
        } catch (error) {
            const status = Number(error.status);
            if (attempt === maxAttempts || !retryable.includes(status)) {
                throw error;
            }
            const delay = 1000 * 2 ** (attempt - 1) + Math.floor(Math.random() * 500);
            console.log(`Retrying after HTTP ${status}: ${delay} ms`);
            await wait(delay);
        }
    }
}