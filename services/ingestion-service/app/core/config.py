import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    APP_NAME: str = "Ingestion Service"
    ES_HOST: str = os.getenv("ES_HOST", "http://localhost:9200")
    ES_INDEX: str = os.getenv("ES_INDEX", "documents")
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

settings = Settings()
