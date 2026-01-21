import sys
import os
from fastapi import FastAPI
from app.api.routes import router as api_router
from shared.logging_config import setup_logging

# Add the root directory to sys.path to allow imports from 'shared'
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../')))

logger = setup_logging(__name__)

app = FastAPI(title="Inference Service")

# Include the modular routes
app.include_router(api_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
