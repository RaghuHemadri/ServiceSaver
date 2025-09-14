import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')
    MAX_RETRIES = 3
    AUDIO_SAMPLE_RATE = 44100
    MAX_CALL_TURNS = 5
    RECORDING_DURATION = 10

    # LLM Models - OpenAI
    CHAT_MODEL = "gpt-4o-mini"
    VOICE_MODEL = "gpt-4o-mini"
    PLANNER_MODEL = "gpt-4o-mini"
    ANALYST_MODEL = "gpt-4o-mini"
    
    # AnythingLLM Configuration
    ANYTHINGLLM_API_KEY = os.getenv('ANYTHINGLLM_API_KEY', 'FCC27GE-45M45KE-KN1HAH2-GFNWG2B')
    ANYTHINGLLM_WORKSPACE_SLUG = os.getenv('ANYTHINGLLM_WORKSPACE_SLUG', 'nyu-hack')
    ANYTHINGLLM_BASE_URL = os.getenv('ANYTHINGLLM_BASE_URL', 'http://localhost:3001/api/v1')
    
    # LLM Provider Selection
    USE_LOCAL_LLM = os.getenv('USE_LOCAL_LLM', 'true').lower() == 'true'
    USE_OPENAI_FOR_VOICE = os.getenv('USE_OPENAI_FOR_VOICE', 'true').lower() == 'true'