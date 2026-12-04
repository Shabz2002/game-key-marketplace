FROM php:8.4-cli

# PostgreSQL driver and tools that Composer needs
RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev unzip git \
    && docker-php-ext-install pdo_pgsql \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY . .

RUN composer install --no-dev --optimize-autoloader --no-interaction

ENV PHP_CLI_SERVER_WORKERS=4

# Update the database tables, then start the server on the port Render gives us
CMD php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=${PORT:-10000}