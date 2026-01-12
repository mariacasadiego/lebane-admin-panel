(function loadEnv() {
    try {
        const dotenv = require('dotenv');
        if (dotenv && dotenv.config) {
            dotenv.config();
        }
    } catch (_error) {
        //  falla
    }
})();
