from fastapi import APIRouter, HTTPException
from shared.schemas import QAQuery, QAResponse
from app.services.rag_service import rag_service
from shared.logging_config import setup_logging

logger = setup_logging(__name__)

router = APIRouter()

@router.post("/qa", response_model=QAResponse)
async def ask_question(query: QAQuery):
    try:
        # The rag_service handles the multi-step agent flow internally
        response = await rag_service.process_qa(query.question)
        return response
    except Exception as e:
        logger.error(f"QA process failed: {e}")
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
