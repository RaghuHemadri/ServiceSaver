"""
AnythingLLM Client wrapper for local LLM integration with OpenAI fallback
Based on the simple-npu-chatbot example: https://github.com/thatrandomfrenchdude/simple-npu-chatbot
"""

import requests
import json
from typing import List, Dict, Optional, Any, Union
from dataclasses import dataclass
from openai import OpenAI
from langchain_core.messages import BaseMessage, AIMessage, HumanMessage
from langchain_openai import ChatOpenAI
import logging
import time

# Configure logger for LLM tracking
logger = logging.getLogger(__name__)
llm_tracker = logging.getLogger("llm_tracker")
llm_tracker.setLevel(logging.INFO)

@dataclass
class AnythingLLMConfig:
    api_key: str
    workspace_slug: str
    base_url: str = "http://localhost:3001/api/v1"
    stream: bool = True
    stream_timeout: int = 60

class AnythingLLMClient:
    """
    A wrapper client that interfaces with AnythingLLM API with OpenAI fallback
    """
    
    def __init__(self, config: AnythingLLMConfig, openai_fallback: bool = True):
        self.config = config
        self.openai_fallback = openai_fallback
        self.openai_client = OpenAI() if openai_fallback else None
        
        # Set up session for AnythingLLM requests
        self.session = requests.Session()
        self.session.headers.update({
            'Authorization': f'Bearer {config.api_key}',
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        })
    
    def _test_anythingllm_connection(self) -> bool:
        """Test if AnythingLLM is available and accessible"""
        try:
            response = self.session.get(f"{self.config.base_url}/auth", timeout=5)
            return response.status_code == 200
        except Exception as e:
            logger.warning(f"AnythingLLM connection test failed: {e}")
            return False
    
    def _format_messages_for_anythingllm(self, messages: List[BaseMessage]) -> str:
        """Convert LangChain messages to a simple string format for AnythingLLM"""
        formatted_messages = []
        for message in messages:
            role = "User" if isinstance(message, HumanMessage) else "Assistant"
            formatted_messages.append(f"{role}: {message.content}")
        return "\n".join(formatted_messages)
    
    def _send_anythingllm_request(self, message: str, mode: str = "chat") -> Optional[str]:
        """Send request to AnythingLLM API"""
        start_time = time.time()
        try:
            url = f"{self.config.base_url}/workspace/{self.config.workspace_slug}/{mode}"
            
            payload = {
                "message": message,
                "mode": mode
            }
            
            if self.config.stream:
                payload["stream"] = True
            
            llm_tracker.info(f"ANYTHINGLLM REQUEST | Workspace: {self.config.workspace_slug} | Message: {message[:100]}...")
            
            response = self.session.post(
                url, 
                json=payload, 
                timeout=self.config.stream_timeout
            )
            
            duration = time.time() - start_time
            
            if response.status_code == 200:
                result = response.json()
                # Extract the text response from AnythingLLM format
                response_text = None
                if isinstance(result, dict):
                    response_text = result.get('textResponse', result.get('response', str(result)))
                else:
                    response_text = str(result)
                
                llm_tracker.info(f"ANYTHINGLLM SUCCESS | Duration: {duration:.2f}s | Response: {response_text[:100]}...")
                return response_text
            else:
                llm_tracker.error(f"[CROSS] ANYTHINGLLM FAILED | Status: {response.status_code} | Duration: {duration:.2f}s")
                logger.error(f"AnythingLLM API error: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            duration = time.time() - start_time
            llm_tracker.error(f"ANYTHINGLLM ERROR | Duration: {duration:.2f}s | Error: {str(e)}")
            logger.error(f"Error sending request to AnythingLLM: {e}")
            return None
    
    def chat_completion(self, messages: List[BaseMessage], model: str = None, **kwargs) -> AIMessage:
        """
        Main chat completion method that tries AnythingLLM first, falls back to OpenAI
        """
        start_time = time.time()
        
        # Try AnythingLLM first
        if self._test_anythingllm_connection():
            try:
                formatted_message = self._format_messages_for_anythingllm(messages)
                response_text = self._send_anythingllm_request(formatted_message)
                
                if response_text:
                    duration = time.time() - start_time
                    llm_tracker.info(f"[GREEN] LLM PROVIDER: ANYTHINGLLM | Total Duration: {duration:.2f}s | Success")
                    logger.info("Successfully used AnythingLLM for chat completion")
                    return AIMessage(content=response_text)
            except Exception as e:
                duration = time.time() - start_time
                llm_tracker.warning(f"🟡 LLM FALLBACK: AnythingLLM → OpenAI | Duration: {duration:.2f}s | Reason: {str(e)}")
                logger.warning(f"AnythingLLM failed, falling back to OpenAI: {e}")
        else:
            llm_tracker.info(f"🟡 LLM FALLBACK: AnythingLLM unavailable → OpenAI")
        
        # Fallback to OpenAI
        if self.openai_fallback and self.openai_client:
            openai_start = time.time()
            llm_tracker.info(f"[BLUE] OPENAI REQUEST | Model: {model or 'gpt-4o-mini'} | Messages: {len(messages)}")
            
            # Convert LangChain messages to OpenAI format
            openai_messages = []
            for msg in messages:
                if isinstance(msg, HumanMessage):
                    openai_messages.append({"role": "user", "content": msg.content})
                elif isinstance(msg, AIMessage):
                    openai_messages.append({"role": "assistant", "content": msg.content})
            
            try:
                response = self.openai_client.chat.completions.create(
                    model=model or "gpt-4o-mini",
                    messages=openai_messages,
                    **kwargs
                )
                
                openai_duration = time.time() - openai_start
                total_duration = time.time() - start_time
                response_content = response.choices[0].message.content
                
                llm_tracker.info(f"[BLUE] LLM PROVIDER: OPENAI | Model: {model or 'gpt-4o-mini'} | Duration: {openai_duration:.2f}s | Total: {total_duration:.2f}s | Response: {response_content[:100]}...")
                logger.info("Using OpenAI fallback for chat completion")
                return AIMessage(content=response_content)
                
            except Exception as e:
                openai_duration = time.time() - openai_start
                total_duration = time.time() - start_time
                llm_tracker.error(f"[CROSS] OPENAI FAILED | Duration: {openai_duration:.2f}s | Total: {total_duration:.2f}s | Error: {str(e)}")
                raise e
        
        total_duration = time.time() - start_time
        llm_tracker.error(f"[CROSS] ALL LLM PROVIDERS FAILED | Total Duration: {total_duration:.2f}s")
        raise Exception("Both AnythingLLM and OpenAI fallback failed or unavailable")

class AnythingLLMChatOpenAI(ChatOpenAI):
    """
    LangChain-compatible ChatOpenAI wrapper that uses AnythingLLM
    """
    
    def __init__(self, anythingllm_config: AnythingLLMConfig, **kwargs):
        # Initialize parent with dummy OpenAI settings
        super().__init__(model="gpt-4o-mini", **kwargs)
        # Use object.__setattr__ to bypass pydantic field validation
        object.__setattr__(self, 'anythingllm_client', AnythingLLMClient(anythingllm_config))
    
    def _generate(self, messages: List[BaseMessage], **kwargs) -> Any:
        """Override the _generate method to use AnythingLLM"""
        try:
            llm_tracker.info(f"LANGCHAIN WRAPPER | Generating response for {len(messages)} messages")
            response = self.anythingllm_client.chat_completion(messages, **kwargs)
            # Return in the format expected by LangChain
            from langchain_core.outputs import ChatGeneration, ChatResult
            generation = ChatGeneration(message=response)
            return ChatResult(generations=[generation])
        except Exception as e:
            llm_tracker.warning(f"LANGCHAIN FALLBACK: AnythingLLM wrapper -> OpenAI | Reason: {str(e)}")
            logger.error(f"AnythingLLM generation failed: {e}")
            # Fall back to parent OpenAI implementation
            return super()._generate(messages, **kwargs)
    
    def bind_tools(self, tools: List[Any], **kwargs):
        """Override bind_tools to maintain compatibility"""
        # For now, we'll use the OpenAI fallback for tool calls
        # since AnythingLLM might not support structured outputs the same way
        llm_tracker.info(f"🔧 TOOL BINDING: Using OpenAI for tool binding | Tools: {len(tools)}")
        logger.info("Using OpenAI for tool binding (structured outputs)")
        return super().bind_tools(tools, **kwargs)
    
    def with_structured_output(self, schema: Any, **kwargs):
        """Override structured output to use OpenAI fallback"""
        llm_tracker.info(f"📊 STRUCTURED OUTPUT: Using OpenAI for structured output | Schema: {schema.__name__ if hasattr(schema, '__name__') else str(schema)}")
        logger.info("Using OpenAI for structured output")
        return super().with_structured_output(schema, **kwargs)

def create_anythingllm_client(api_key: str, workspace_slug: str, base_url: str = "http://localhost:3001/api/v1") -> AnythingLLMChatOpenAI:
    """
    Factory function to create an AnythingLLM client
    """
    config = AnythingLLMConfig(
        api_key=api_key,
        workspace_slug=workspace_slug,
        base_url=base_url
    )
    return AnythingLLMChatOpenAI(anythingllm_config=config)