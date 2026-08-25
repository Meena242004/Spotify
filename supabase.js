// Shared Supabase client configuration
// Note: We use the unpkg CDN link for Supabase in our HTML files:
// <script src="https://unpkg.com/@supabase/supabase-js@2"></script>

const SUPABASE_URL = 'https://bdadmetrlpibvhqlthmg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_z87wIoyTVsr0RzufKv5ivw_JAwHcNxE';

try {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        throw new Error("Supabase SDK is not loaded. The CDN (unpkg.com) might be blocked or unreachable in your browser.");
    }
    // Overwrite the global window.supabase object with the client instance
    window.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (err) {
    console.error("Supabase Init Error:", err);
    // Create a visual banner on the page to display the error
    document.addEventListener("DOMContentLoaded", () => {
        const errorBanner = document.createElement('div');
        errorBanner.style.cssText = 'background: #e74c3c; color: white; padding: 15px; text-align: center; font-weight: bold; position: fixed; top: 0; left: 0; right: 0; z-index: 9999; font-family: sans-serif;';
        errorBanner.innerHTML = `
            ⚠️ Connection Error: Failed to initialize Supabase. <br>
            <span style="font-weight: normal; font-size: 13px;">Reason: ${err.message}</span>
        `;
        document.body.prepend(errorBanner);
    });
    // Create a dummy client so app.js and admin.js catch errors gracefully
    window.supabase = {
        from: () => ({
            select: () => Promise.resolve({ data: null, error: err }),
            insert: () => Promise.resolve({ data: null, error: err }),
            update: () => Promise.resolve({ data: null, error: err }),
            delete: () => Promise.resolve({ data: null, error: err })
        })
    };
}
