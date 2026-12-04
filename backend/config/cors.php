<?php

return [
    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    // A comma-separated list from the environment variable, so we can change it without code
    'allowed_origins' => array_filter(array_map(
        'trim',
        explode(',', env('CORS_ALLOWED_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173'))
    )),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // We use a token in the Authorization header, not cookies
    'supports_credentials' => false,
];