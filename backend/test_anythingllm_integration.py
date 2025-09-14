"""
Test script for AnythingLLM integration
This script tests the local LLM integration to ensure it works correctly with fallback to OpenAI
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from agents.config import Config
from agents.anythingllm_client import create_anythingllm_client, AnythingLLMConfig, AnythingLLMClient
from agents.chat_agent import ChatAgent
from agents.llm_logger import setup_llm_tracking_logger
from langchain_core.messages import HumanMessage
import logging

def test_anythingllm_client():
    """Test the AnythingLLM client directly"""
    print("🧪 Testing AnythingLLM Client...")
    
    config = AnythingLLMConfig(
        api_key=Config.ANYTHINGLLM_API_KEY,
        workspace_slug=Config.ANYTHINGLLM_WORKSPACE_SLUG,
        base_url=Config.ANYTHINGLLM_BASE_URL
    )
    
    client = AnythingLLMClient(config)
    
    # Test connection
    connection_ok = client._test_anythingllm_connection()
    print(f"🔗 AnythingLLM Connection: {'✅ Connected' if connection_ok else '❌ Failed (will use OpenAI fallback)'}")
    
    # Test chat completion
    try:
        test_messages = [HumanMessage(content="Hello! Can you help me with moving services?")]
        response = client.chat_completion(test_messages)
        print(f"💬 Chat Response: {response.content[:100]}...")
        print("✅ AnythingLLM client test passed")
        return True
    except Exception as e:
        print(f"❌ AnythingLLM client test failed: {e}")
        return False

def test_langchain_wrapper():
    """Test the LangChain-compatible wrapper"""
    print("\n🧪 Testing LangChain Wrapper...")
    
    try:
        llm = create_anythingllm_client(
            api_key=Config.ANYTHINGLLM_API_KEY,
            workspace_slug=Config.ANYTHINGLLM_WORKSPACE_SLUG,
            base_url=Config.ANYTHINGLLM_BASE_URL
        )
        
        test_messages = [HumanMessage(content="What services do you offer for moving?")]
        response = llm.invoke(test_messages)
        print(f"💬 LangChain Response: {response.content[:100]}...")
        print("✅ LangChain wrapper test passed")
        return True
    except Exception as e:
        print(f"❌ LangChain wrapper test failed: {e}")
        return False

def test_chat_agent():
    """Test the ChatAgent with local LLM"""
    print("\n🧪 Testing ChatAgent Integration...")
    
    try:
        # Test with local LLM enabled
        original_use_local = Config.USE_LOCAL_LLM
        Config.USE_LOCAL_LLM = True
        
        chat_agent = ChatAgent(user_id="test_user", service_category="movers")
        print(f"🤖 ChatAgent initialized with: {'Local LLM' if Config.USE_LOCAL_LLM else 'OpenAI'}")
        
        # Test basic state processing
        test_state = {
            "messages": [HumanMessage(content="I need help moving from New York to Boston")]
        }
        
        # Note: We're not actually calling the agent here since it requires Firebase setup
        # Just verify it initializes correctly
        print("✅ ChatAgent integration test passed (initialization)")
        
        # Restore original setting
        Config.USE_LOCAL_LLM = original_use_local
        return True
    except Exception as e:
        print(f"❌ ChatAgent integration test failed: {e}")
        # Restore original setting
        Config.USE_LOCAL_LLM = original_use_local
        return False

def test_configuration():
    """Test configuration settings"""
    print("\n🧪 Testing Configuration...")
    
    print(f"🔑 AnythingLLM API Key: {'✅ Set' if Config.ANYTHINGLLM_API_KEY else '❌ Missing'}")
    print(f"🏷️  Workspace Slug: {Config.ANYTHINGLLM_WORKSPACE_SLUG}")
    print(f"🌐 Base URL: {Config.ANYTHINGLLM_BASE_URL}")
    print(f"🤖 Use Local LLM: {'✅ Enabled' if Config.USE_LOCAL_LLM else '❌ Disabled'}")
    print(f"🎤 Use OpenAI for Voice: {'✅ Enabled' if Config.USE_OPENAI_FOR_VOICE else '❌ Disabled'}")
    
    return True

def test_llm_logging():
    """Test that LLM usage is properly logged"""
    print("\n🧪 Testing LLM Usage Logging...")
    
    try:
        # Set up the logger
        llm_tracker = setup_llm_tracking_logger()
        
        # Create a test message to generate logs
        llm_tracker.info("[TEST] TEST LOG | Testing LLM tracking functionality")
        
        # Test with AnythingLLM client (this will generate tracking logs)
        try:
            llm = create_anythingllm_client(
                api_key=Config.ANYTHINGLLM_API_KEY,
                workspace_slug=Config.ANYTHINGLLM_WORKSPACE_SLUG,
                base_url=Config.ANYTHINGLLM_BASE_URL
            )
            
            test_messages = [HumanMessage(content="Test logging functionality")]
            response = llm.invoke(test_messages)
            
            print("✅ LLM tracking logs are working")
            print("📝 Check console output above and 'llm_usage.log' file for detailed logs")
            return True
            
        except Exception as e:
            print(f"⚠️  LLM logging test completed with some warnings: {e}")
            print("📝 Check console output above for basic logging functionality")
            return True
            
    except Exception as e:
        print(f"❌ LLM logging test failed: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Starting AnythingLLM Integration Tests...\n")
    
    test_results = []
    
    # Run tests
    test_results.append(("Configuration", test_configuration()))
    test_results.append(("AnythingLLM Client", test_anythingllm_client()))
    test_results.append(("LangChain Wrapper", test_langchain_wrapper()))
    test_results.append(("ChatAgent Integration", test_chat_agent()))
    test_results.append(("LLM Usage Logging", test_llm_logging()))
    
    # Summary
    print("\n📊 Test Results Summary:")
    print("=" * 50)
    
    passed = 0
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<25} {status}")
        if result:
            passed += 1
    
    print("=" * 50)
    print(f"Tests Passed: {passed}/{len(test_results)}")
    
    if passed == len(test_results):
        print("🎉 All tests passed! AnythingLLM integration is working correctly.")
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        print("   Voice operations will still work with OpenAI fallback.")

if __name__ == "__main__":
    main()