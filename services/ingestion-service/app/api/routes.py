from fastapi import APIRouter, HTTPException, Query
from typing import List
from shared.schemas import Document, SearchResult
from app.core.elasticsearch import es_manager
from shared.logging_config import setup_logging

logger = setup_logging(__name__)

router = APIRouter()

@router.post("/documents", status_code=201)
async def ingest_document(doc: Document):
    """
    Ingest a document into Elasticsearch.
    """
    logger.info(f"Ingesting document: {doc.id}")
    try:
        resp = es_manager.index_document(
            doc_id=doc.id,
            text=doc.text,
            metadata=doc.metadata
        )
        return {"status": "success", "id": resp['_id']}
    except Exception as e:
        logger.error(f"Failed to ingest document {doc.id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to index document")

@router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str):
    """
    Delete a document from Elasticsearch.
    """
    logger.info(f"Deleting document: {doc_id}")
    try:
        es_manager.delete_document(doc_id)
        return {"status": "success", "message": f"Document {doc_id} deleted"}
    except Exception as e:
        logger.error(f"Failed to delete document {doc_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete document")

@router.get("/search", response_model=List[SearchResult])
async def search_documents(
    query: str = Query(..., min_length=1), 
    top_k: int = Query(5, ge=1, le=20)
):
    """
    Search for documents in Elasticsearch based on text similarity.
    """
    logger.info(f"Searching for: {query} (top_k={top_k})")
    try:
        hits = es_manager.search(query=query, top_k=top_k)
        
        results = [
            SearchResult(
                id=hit['_id'],
                text=hit['_source']['text'],
                score=hit['_score'],
                metadata=hit['_source'].get('metadata', {})
            )
            for hit in hits
        ]
        return results
    except Exception as e:
        logger.error(f"Search failed: {e}")
        raise HTTPException(status_code=500, detail="Search operation failed")
