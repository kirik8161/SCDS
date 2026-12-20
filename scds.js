/**
 * SCDS (Site Code Defense System) v1.0
 * Author: kirik8161 (2026)
 * Supported levels: scds64, scds256
 */

const SCDS = (() => {
    let activeLevel = 'scds64';

    const SUPPORTED_LEVELS = ['scds64', 'scds256'];

    // --- УРОВЕНЬ scds64: Base64 + XOR сдвиг ---
    function xorTransform(str, key = 42) {
        return str
            .split('')
            .map(char => String.fromCharCode(char.charCodeAt(0) ^ key))
            .join('');
    }

    function encode64(plainText, key = 42) {
        const utf8Safe = unescape(encodeURIComponent(plainText));
        const xored = xorTransform(utf8Safe, key);
        return btoa(xored);
    }

    function decode64(encodedText, key = 42) {
        const xored = atob(encodedText);
        const utf8Safe = xorTransform(xored, key);
        return decodeURIComponent(escape(utf8Safe));
    }

    function verify64(input, encodedTarget, key = 42) {
        return input === decode64(encodedTarget, key);
    }

    // --- УРОВЕНЬ scds256: SHA-256 с солью (Web Crypto API) ---
    async function hash256(text, salt = 'scds_kirik8161') {
        const encoder = new TextEncoder();
        const data = encoder.encode(`${salt}:${text}`);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async function verify256(input, targetHash, salt = 'scds_kirik8161') {
        const hashedInput = await hash256(input, salt);
        return hashedInput === targetHash;
    }

    // --- Инициализация ---
    function init(level = 'scds256') {
        if (!SUPPORTED_LEVELS.includes(level)) {
            console.warn(`[SCDS] Уровень "${level}" не поддерживается в этой версии. Включён scds256.`);
            activeLevel = 'scds256';
        } else {
            activeLevel = level;
        }
        console.log(`%c[SCDS] Active level: ${activeLevel}`, 'color: #00ff88; font-weight: bold;');
    }

    return {
        init,
        encode64,
        decode64,
        verify64,
        hash256,
        verify256
    };
})();
