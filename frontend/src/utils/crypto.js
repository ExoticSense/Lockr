// crypto.js - Client-Side AES-256-GCM Encryption
// Powered by the native Web Crypto API for Zero-Knowledge Architecture

const ALGORITHM = 'AES-GCM';
const PBKDF2_ITERATIONS = 600000;

/**
 * Derives a 256-bit AES-GCM key from a master password and salt (username).
 */
export async function deriveKey(password, username) {
    const encoder = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
        'raw', 
        encoder.encode(password), 
        { name: 'PBKDF2' }, 
        false, 
        ['deriveBits', 'deriveKey']
    );

    // Using username combined with a static string as a deterministic salt
    const salt = encoder.encode(`Lockr_Salt_${username}`);

    const key = await window.crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt,
            iterations: PBKDF2_ITERATIONS,
            hash: 'SHA-256'
        },
        keyMaterial,
        { name: ALGORITHM, length: 256 },
        false, // Non-exportable key ensures JavaScript can use it but never extract/send it
        ['encrypt', 'decrypt']
    );

    return key;
}

/**
 * Encrypts a plaintext string to AES-GCM.
 * Returns { encrypted_data (base64 string), iv (base64 string), tag (string) }
 */
export async function encryptData(text, key) {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    
    // 96-bit IV recommended for AES-GCM
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encryptedContent = await window.crypto.subtle.encrypt(
        { name: ALGORITHM, iv: iv },
        key,
        data
    );

    // Convert Buffer to Base64
    const encryptedArray = new Uint8Array(encryptedContent);
    return {
        encrypted_data: bufferToBase64(encryptedArray),
        iv: bufferToBase64(iv),
        tag: 'gcm-auth-tag-included-in-ciphertext' 
        // Web Crypto API appends the 128-bit authentication tag directly into the ciphertext
    };
}

/**
 * Decrypts AES-GCM data using the derived key.
 */
export async function decryptData(encryptedBase64, ivBase64, key) {
    try {
        const encryptedData = base64ToBuffer(encryptedBase64);
        const iv = base64ToBuffer(ivBase64);

        const decryptedContent = await window.crypto.subtle.decrypt(
            { name: ALGORITHM, iv: iv },
            key,
            encryptedData
        );

        const decoder = new TextDecoder();
        return decoder.decode(decryptedContent);
    } catch (e) {
        console.error('Decryption failed. Incorrect master password or corrupted payload.', e);
        return null;
    }
}

// Format utilities
function bufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

function base64ToBuffer(base64) {
    const binary_string = window.atob(base64);
    const bytes = new Uint8Array(binary_string.length);
    for (let i = 0; i < binary_string.length; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
}
