#!/bin/sh
# Runs once, when the postgres volume is first created.
# Creates a separate database for automated tests so they never touch dev data.
set -e
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "CREATE DATABASE ${POSTGRES_DB}_testing OWNER ${POSTGRES_USER};"
