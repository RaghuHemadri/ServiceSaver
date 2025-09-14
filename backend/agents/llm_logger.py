"""
Logging configuration for LLM tracking
This sets up dedicated logging for tracking LLM provider usage
"""

import logging
import sys
from datetime import datetime
import re

def remove_emoji(text):
    """Replace emoji characters with text equivalents for Windows console compatibility"""
    # Dictionary of emoji replacements
    emoji_replacements = {
        '🚀': '[ROCKET]',
        '🤖': '[ROBOT]',
        '✅': '[CHECK]',
        '❌': '[CROSS]',
        '🟢': '[GREEN]',
        '🔵': '[BLUE]',
        '🟡': '[YELLOW]',
        '⚠️': '[WARNING]',
        '📊': '[CHART]',
        '🎯': '[TARGET]',
        '🎤': '[MIC]',
        '💬': '[CHAT]',
        '📧': '[EMAIL]',
        '🔧': '[TOOL]',
        '🧪': '[TEST]',
        '⭐': '[STAR]',
        '🔗': '[LINK]',
        '🏷️': '[TAG]',
        '🌐': '[GLOBE]',
        '🔑': '[KEY]',
        '📝': '[MEMO]',
        '🎉': '[PARTY]'
    }
    
    # Replace known emoji with text
    for emoji, replacement in emoji_replacements.items():
        text = text.replace(emoji, replacement)
    
    # Remove any remaining emoji using regex
    emoji_pattern = re.compile("["
                           u"\U0001F600-\U0001F64F"  # emoticons
                           u"\U0001F300-\U0001F5FF"  # symbols & pictographs
                           u"\U0001F680-\U0001F6FF"  # transport & map symbols
                           u"\U0001F1E0-\U0001F1FF"  # flags (iOS)
                           u"\U00002500-\U00002BEF"  # chinese char
                           u"\U00002702-\U000027B0"
                           u"\U000024C2-\U0001F251"
                           u"\U0001f926-\U0001f937"
                           u"\U00010000-\U0010ffff"
                           u"\u2640-\u2642" 
                           u"\u2600-\u2B55"
                           u"\u200d"
                           u"\u23cf"
                           u"\u23e9"
                           u"\u231a"
                           u"\ufe0f"  # dingbats
                           u"\u3030"
                           "]+", flags=re.UNICODE)
    return emoji_pattern.sub('[EMOJI]', text)

class WindowsCompatibleFormatter(logging.Formatter):
    """Formatter that removes emoji for Windows console"""
    def format(self, record):
        formatted = super().format(record)
        return remove_emoji(formatted)

def setup_llm_tracking_logger():
    """
    Set up a dedicated logger for tracking LLM usage
    """
    # Create logger
    llm_tracker = logging.getLogger("llm_tracker")
    llm_tracker.setLevel(logging.INFO)
    
    # Prevent duplicate logs
    if llm_tracker.handlers:
        return llm_tracker
    
    # Create console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(logging.INFO)
    
    # Create file handler for persistent logging
    file_handler = logging.FileHandler('llm_usage.log')
    file_handler.setLevel(logging.INFO)
    
    # Create formatters
    console_formatter = WindowsCompatibleFormatter(
        '%(asctime)s | LLM | %(message)s', 
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    file_formatter = logging.Formatter(
        '%(asctime)s | %(levelname)s | LLM | %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S'
    )
    
    # Set formatters
    console_handler.setFormatter(console_formatter)
    file_handler.setFormatter(file_formatter)
    
    # Add handlers to logger
    llm_tracker.addHandler(console_handler)
    llm_tracker.addHandler(file_handler)
    
    # Log setup completion
    llm_tracker.info("LLM TRACKER INITIALIZED | Monitoring all LLM provider usage")
    
    return llm_tracker

def log_llm_summary():
    """
    Log a summary of LLM usage statistics
    """
    llm_tracker = logging.getLogger("llm_tracker")
    llm_tracker.info("LLM USAGE SUMMARY | Check llm_usage.log for detailed statistics")

# Initialize logger when module is imported
setup_llm_tracking_logger()