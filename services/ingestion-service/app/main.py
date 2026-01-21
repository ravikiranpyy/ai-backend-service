import sys
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.api.routes import router as api_router
from app.core.elasticsearch import es_manager
from shared.logging_config import setup_logging

# Add the root directory to sys.path to allow imports from 'shared'
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../')))

logger = setup_logging(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan event handler for startup and shutdown tasks.
    """
    logger.info("Initializing Elasticsearch index...")
    try:
        es_manager.init_index()
    except Exception as e:
        logger.error(f"Error initializing Elasticsearch: {e}")
    yield

app = FastAPI(
    title="Ingestion Service",
    description="Service for indexing and searching documents in Elasticsearch",
    lifespan=lifespan
)

# Include the modular routes
app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
