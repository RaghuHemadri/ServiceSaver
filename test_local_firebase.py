#!/usr/bin/env python3
"""
Test script to verify Firebase local emulator setup
"""
import os
import sys

# Change to backend directory to find the service account file
os.chdir('backend')
sys.path.append('.')

# Set environment variable for emulator
os.environ['FIREBASE_EMULATOR'] = 'true'

try:
    from agents.firebase import db, update_data, AppStatus
    
    print("✅ Firebase emulator connection successful!")
    
    # Test data
    test_data = {
        "status": AppStatus.INFO_COLLECTION,
        "strategy": "test_strategy",
        "transcripts": ["test_transcript"]
    }
    
    # Test write operation
    update_data("test_user_123", test_data)
    print("✅ Write operation successful!")
    
    # Test read operation
    doc_ref = db.collection('users').document('test_user_123')
    doc = doc_ref.get()
    
    if doc.exists:
        print("✅ Read operation successful!")
        print(f"Data: {doc.to_dict()}")
    else:
        print("❌ Read operation failed - document not found")
        
except Exception as e:
    print(f"❌ Error: {e}")
    print("Make sure Firebase emulators are running!")
    print("Run: firebase emulators:start --only firestore,auth")
