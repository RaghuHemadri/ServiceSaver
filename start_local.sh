#!/bin/bash

# Start Firebase Emulators
echo "Starting Firebase Emulators..."
firebase emulators:start --only firestore,auth &

# Wait a moment for emulators to start
sleep 5

# Start backend with emulator environment variable
echo "Starting backend with Firebase emulators..."
export FIREBASE_EMULATOR=true
cd backend
python app.py

# Kill background processes when script exits
trap "kill $(jobs -p)" EXIT
