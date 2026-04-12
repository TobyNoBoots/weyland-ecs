/**
 * Browser and Next.js-oriented helpers: random numbers, DOM events, image preloading, HTTP JSON helpers.
 *
 * @author Max
 */

/**
 * Returns a random integer in the inclusive range `[low, high]`.
 *
 * @param low - Minimum value (default `1`).
 * @param high - Maximum value (default `10`).
 * @returns Rounded random integer between `low` and `high`.
 * @author Max
 */
export function getRandom(low: number = 1, high: number = 10) {
    let randomNumber: number;
    randomNumber = Math.round(Math.random() * (high - low)) + low;
    return randomNumber;
}

/**
 * Registers a global `keydown` listener that invokes a callback when `keyToDetect` is pressed.
 *
 * @param functionToCall - Handler invoked on matching key.
 * @param keyToDetect - `KeyboardEvent.code` value to match (default `"Enter"`).
 * @remarks Does not remove the listener; multiple calls stack listeners. Calls `preventDefault` when matched.
 * @author Max
 */
export function addKey(functionToCall: Function, keyToDetect: string = "Enter") {
    document.addEventListener("keydown", (e: KeyboardEvent) => {

        console.log("Key down: " + e.code);

        if (e.code === keyToDetect) {
            e.preventDefault();
            functionToCall();
            return false;
        }
    });
}

let loadedCount: number, images: HTMLImageElement[];

/**
 * Preloads images by filename so the browser caches them; runs `callback` when all have loaded.
 *
 * @param imageFilenames - Base filenames to load.
 * @param path - Directory or URL prefix prepended to each filename.
 * @param callback - Optional function invoked after every image fires `load`.
 * @author Max
 */
export function cacheImages(imageFilenames: string[], path: string, callback: Function) {
    loadedCount = 0;
    images = [];

    for (let filename of imageFilenames) {
        let image: HTMLImageElement = new Image();
        image.addEventListener("load", (e: Event) => {
            loadedCount++;
            if (loadedCount >= imageFilenames.length) {
                if (callback) callback();
            }
        });
        image.src = path + filename;
        images.push(image);
    }
}

/**
 * Async delay for tests or loading UI (blocks approximately `seconds` seconds).
 *
 * @param seconds - Duration in seconds.
 * @author Max
 */
export async function pauser(seconds: number) {
    await new Promise(resolve => setTimeout(resolve, 1000 * seconds));
}

/**
 * Logs pretty-printed JSON to the console (debug utility).
 *
 * @param data - Value to stringify and print.
 * @author Max
 */
export function jsondump(data: any) {
    console.log(JSON.stringify(data, null, "\t"));
}

/**
 * Fetches JSON from a URL using Next.js `fetch` caching options when running on the server.
 *
 * @param retrieveScript - Absolute or relative URL to fetch.
 * @param cacheExpiry - Revalidate interval in seconds, `0` to disable cache, or `false` for static-time fetch in server components. Ignored in typical client usage.
 * @param debug - If `true`, rethrows fetch/parse errors; if `false`, logs and returns `null`.
 * @returns Parsed JSON body, or `null` when `debug` is `false` and an error occurs.
 * @author Max
 */
export async function getJSONData(retrieveScript: string, cacheExpiry: number | false = 600, debug: boolean = true) {
    try {
        const response: Response = await fetch(retrieveScript, { next: { revalidate: cacheExpiry } });
        const data: any = await response.json();
        return data;
    } catch (error: any) {
        console.log(`>>> FETCH ERROR: ${error.message}`);
        if (debug) throw error;
        return null;
    }
}

/**
 * Sends a JSON body with `fetch` and returns both parsed JSON and HTTP status (`cache: 'no-store'`).
 *
 * @param sendURL - Endpoint URL.
 * @param sendJSON - Serializable object for the request body.
 * @param requestType - HTTP method (default `"POST"`).
 * @param debug - If `true`, rethrows on network failure; if `false`, logs and returns `null`.
 * @returns `{ data, status }` from the response body and status code, or `null` on failure when `debug` is `false`.
 * @author Max
 */
export async function sendJSONData(sendURL: string, sendJSON: any, requestType: string = "POST", debug: boolean = true) {
    try {
        const response: Response = await fetch(sendURL, {
            method: requestType,
            headers: { "content-type": "application/json" },
            body: JSON.stringify(sendJSON),
            cache: 'no-store'
        });
        const responseData: any = await response.json();
        return { data: responseData, status: response.status };
    } catch (error: any) {
        console.log(`>>> FETCH ERROR: ${error.message}`);
        if (debug) throw error;
        return null;
    }
}
