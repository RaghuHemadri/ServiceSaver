import pandas as pd
from typing import Dict, List
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain.agents.agent_types import AgentType
from langchain_openai import ChatOpenAI
import logging

from .config import Config
from .state_models import CustomerInfo, MoverInfo, FilteredMovers
from . import firebase
from prompts.prompt_manager import prompt_manager
from .anythingllm_client import create_anythingllm_client

# Set up LLM tracking logger
llm_tracker = logging.getLogger("llm_tracker")

class StrategistAgent:
    def __init__(self, user_id: str, service_category: str = 'movers', model: str = Config.PLANNER_MODEL):
        # Initialize LLM based on configuration
        if Config.USE_LOCAL_LLM:
            llm_tracker.info(f"STRATEGIST INIT | User: {user_id} | Provider: AnythingLLM | Category: {service_category}")
            self.llm = create_anythingllm_client(
                api_key=Config.ANYTHINGLLM_API_KEY,
                workspace_slug=Config.ANYTHINGLLM_WORKSPACE_SLUG,
                base_url=Config.ANYTHINGLLM_BASE_URL
            )
        else:
            llm_tracker.info(f"STRATEGIST INIT | User: {user_id} | Provider: OpenAI | Model: {model} | Category: {service_category}")
            self.llm = ChatOpenAI(model=model)
            
        self.user_id = user_id
        self.service_category = service_category
        
        # Determine database path based on service category
        database_paths = {
            'movers': './agents/movers_database.csv',
            'telecom': './agents/telecom_database.csv',
            'insurance': './agents/insurance_database.csv',
            'home_services': './agents/home_services_database.csv',
            'auto_services': './agents/auto_services_database.csv',
            'healthcare': './agents/healthcare_database.csv',
            'education': './agents/education_database.csv',
            'finance': './agents/finance_database.csv',
            'pet_services': './agents/pet_services_database.csv'
        }
        
        database_path = database_paths.get(service_category, './agents/movers_database.csv')
        
        try:
            self.providers_db = pd.read_csv(database_path)
            # Check if database is empty
            if self.providers_db.empty:
                print(f"Warning: Database {database_path} is empty, falling back to movers database")
                self.providers_db = pd.read_csv('./agents/movers_database.csv')
        except (pd.errors.EmptyDataError, FileNotFoundError) as e:
            print(f"Error reading database {database_path}: {e}")
            print("Falling back to movers database")
            self.providers_db = pd.read_csv('./agents/movers_database.csv')

    def __call__(self, state: Dict) -> Dict:
        customer_info = state["customer_info"]
        selected_providers = self._get_providers_data(customer_info)

        # Load service-specific strategist prompt
        strategist_prompt = prompt_manager.get_prompt(self.service_category, 'strategist_system')

        # add prompt and construct the chain
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", strategist_prompt),
            ("human", "Generate a concise instruction for guiding the voice agent to negotiate with the service provider through a phone call. Make sure to include the customer information {customer_info}."),
        ])
        llm_tracker.info(f"STRATEGIST CALL | User: {self.user_id} | Generating negotiation strategy")
        chain = self.prompt | self.llm
        response = chain.invoke({"customer_info": customer_info})

        firebase.update_data(self.user_id, { "strategy": response.content })

        print(f"Negotiation strategy: {response.content}")

        state["selected_movers"] = selected_providers  # Keep the key name for backward compatibility
        state["negotiation_strategy"] = response
        state["customer_info"] = customer_info

        return state


    #TODO: Implementation to read and format providers data from CSV, could use create_pandas_dataframe_agent
    def _get_providers_data(self, customer_info: CustomerInfo) -> List[Dict]:

        providers = self.providers_db.to_dict('records')
        
        # Load service-specific filter prompt
        filter_prompt_text = prompt_manager.get_prompt(self.service_category, 'provider_filter')
        
        filter_prompt = ChatPromptTemplate.from_messages([
            ("system", filter_prompt_text),
            ("human", "Filter the list of providers: {movers} based on the customer information {customer_info}."),
        ])
        
        # For structured output, always use OpenAI as it handles this better
        llm_tracker.info(f"STRATEGIST FILTER | User: {self.user_id} | Provider: OpenAI (structured) | Schema: FilteredMovers | Total providers: {len(providers)}")
        structured_llm = ChatOpenAI(model=Config.PLANNER_MODEL)
        chain = filter_prompt | structured_llm.with_structured_output(FilteredMovers)
        response: FilteredMovers = chain.invoke({ "customer_info": customer_info, "movers": providers })
        print("Filtered Providers: ", response)


        # prompt = ChatPromptTemplate.from_messages([("human", "Summarzie the list of movers information. {request}")])
        # chain = prompt | self.llm.with_structured_output(FilteredMovers)
        # response = chain.invoke({ "request": response.content })
        # print("Filtered Movers: ", response)

        filtered_providers = [provider for provider in providers if provider["name"] in response.movers]

        firebase.update_data(self.user_id, { "movers": filtered_providers, "moverRationale": response.rationale })
        return filtered_providers
