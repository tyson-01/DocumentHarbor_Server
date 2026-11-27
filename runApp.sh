#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if [ ! -f venv/bin/activate ]; then
	echo "Creating virtual environment..."
	python3 -m venv venv
fi
source venv/bin/activate

echo "Installing/updating requirements..."
pip install -r requirements.txt

echo "Running the app..."
python flaskapp/app.py
