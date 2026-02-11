#!/bin/bash

# Wait for database
echo "Waiting for postgres..."
while ! nc -z $DB_HOST $DB_PORT; do
  sleep 0.1
done
echo "PostgreSQL started"

# Apply database migrations
echo "Applying database migrations..."
python manage.py migrate

# Create superuser if it doesn't exist
echo "Creating superuser..."
python manage.py shell <<EOF
from django.contrib.auth import get_user_model
User = get_user_model()
username = 'admin'
password = 'Password#1'
if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username=username, password=password, email='admin@example.com')
    print(f'Superuser "{username}" created.')
else:
    print(f'Superuser "{username}" already exists.')
EOF

# Seed initial data using official management command
echo "Seeding initial data..."
python manage.py populate_data

exec "$@"
