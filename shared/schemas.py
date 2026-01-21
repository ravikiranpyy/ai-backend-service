from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class Document(BaseModel):
    id: str
    text: str
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict)

class SearchQuery(BaseModel):
    query: str
    top_k: int = 5

class SearchResult(BaseModel):
    id: str
    text: str
    score: float
    metadata: Dict[str, Any]

class QAQuery(BaseModel):
    question: str
    context_filters: Optional[Dict[str, Any]] = None

class QAResponse(BaseModel):
    answer: str
    sources: List[SearchResult]
    reasoning: Optional[str] = None
