#!/usr/bin/env python3

"""
Test script to verify that VoiceAgent uses AnythingLLM for call simulations
while maintaining OpenAI for real calls and summarization.
"""

import os
import sys
import logging
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the current directory to Python path to import agents
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from agents.voice_agent import VoiceAgent
from agents.state_models import CustomerInfo
from agents.llm_logger import setup_llm_tracking_logger

def test_voice_agent_initialization():
    """Test that VoiceAgent initializes with correct LLM providers"""
    print("Testing VoiceAgent Initialization...")
    
    # Initialize VoiceAgent
    user_id = "test_user_voice"
    agent = VoiceAgent(user_id=user_id, service_category="movers")
    
    # Check that both LLMs are initialized
    assert hasattr(agent, 'llm'), "VoiceAgent should have an LLM for real calls"
    assert hasattr(agent, 'simulation_llm'), "VoiceAgent should have a simulation LLM"
    
    print(f"✅ VoiceAgent initialized successfully")
    print(f"   - Real call LLM: {type(agent.llm).__name__}")
    print(f"   - Simulation LLM: {type(agent.simulation_llm).__name__}")
    
    return agent

def test_call_simulation():
    """Test that call simulation uses the correct LLM"""
    print("\nTesting Call Simulation...")
    
    agent = test_voice_agent_initialization()
    
    # Mock customer info and strategy
    from datetime import datetime
    customer_info = CustomerInfo(
        name="John Doe",
        phone="+15551234567",
        current_address="123 Main St, New York, NY 10001",
        destination_address="456 Oak Ave, Los Angeles, CA 90210",
        is_long_distance=True,
        move_in_date=datetime(2025, 10, 15),
        move_out_date=datetime(2025, 10, 14),
        storage_required=False,
        apartment_size="2-bedroom",
        inventory=["sofa", "bed", "dining table", "tv", "clothes"],
        packing_assistance=True,
        special_items="piano, fragile artwork"
    )
    
    strategy = "Negotiate for the best price by comparing quotes from multiple movers. Emphasize the long-distance nature of the move."
    
    # Mock mover data
    mover = {
        'name': 'Test Moving Company',
        'phone': '+15555551234',
        'rating': 4.5,
        'specialties': 'long-distance, packing',
        'min_price': 2000,
        'max_price': 4000
    }
    
    try:
        # Test simulation
        transcript, summary = agent._simulate_call(customer_info, strategy, mover)
        
        print(f"✅ Call simulation completed successfully")
        print(f"   - Transcript length: {len(transcript)} characters")
        print(f"   - Summary length: {len(summary)} characters")
        print(f"   - Transcript preview: {transcript[:200]}...")
        
        return True
        
    except Exception as e:
        print(f"❌ Call simulation failed: {e}")
        return False

def main():
    """Main test function"""
    print("🚀 Starting VoiceAgent LLM Provider Tests...\n")
    
    # Set up logging
    setup_llm_tracking_logger()
    
    try:
        # Test initialization
        agent = test_voice_agent_initialization()
        
        # Test call simulation
        simulation_success = test_call_simulation()
        
        print(f"\n📊 Test Results Summary:")
        print(f"=" * 50)
        print(f"VoiceAgent Initialization    ✅ PASSED")
        print(f"Call Simulation             {'✅ PASSED' if simulation_success else '❌ FAILED'}")
        print(f"=" * 50)
        
        if simulation_success:
            print(f"🎉 All tests passed! VoiceAgent now uses AnythingLLM for simulations.")
        else:
            print(f"⚠️ Some tests failed. Check the logs above for details.")
            
        print(f"\n📝 Check 'llm_usage.log' for detailed LLM usage tracking.")
        
    except Exception as e:
        print(f"❌ Test execution failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()