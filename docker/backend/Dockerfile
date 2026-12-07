# Laravel 13 supports PHP 8.3-8.5; 8.5 is the newest supported (see docs/decisions/ADR-0001).
# Only extensions needed now are compiled, to keep builds fast. Add more when a phase needs them.
# (OPcache is built into PHP 8.5, so it is not installed separately.)
FROM php:8.5-cli-alpine

RUN apk add --no-cache libpq \
    && apk add --no-cache --virtual .build-deps libpq-dev $PHPIZE_DEPS \
    && docker-php-ext-install -j"$(nproc)" pdo_pgsql bcmath pcntl \
    && apk del .build-deps

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
EXPOSE 8000
