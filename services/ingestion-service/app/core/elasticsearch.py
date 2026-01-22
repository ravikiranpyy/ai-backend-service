from elasticsearch import Elasticsearch
from app.core.config import settings

class ElasticsearchClient:
    def __init__(self):
        self.client = Elasticsearch(settings.ES_HOST)
        self.index_name = settings.ES_INDEX

    def init_index(self):
        if not self.client.indices.exists(index=self.index_name):
            self.client.indices.create(
                index=self.index_name,
                body={
                    "mappings": {
                        "properties": {
                            "text": {"type": "text"},
                            "metadata": {"type": "object"},
                        }
                    }
                }
            )

    def index_document(self, doc_id: str, text: str, metadata: dict):
        return self.client.index(
            index=self.index_name,
            id=doc_id,
            body={
                "text": text,
                "metadata": metadata
            },
            refresh=True
        )

    def delete_document(self, doc_id: str):
        return self.client.delete(
            index=self.index_name,
            id=doc_id,
            refresh=True
        )

    def search(self, query: str, top_k: int = 5):
        resp = self.client.search(
            index=self.index_name,
            body={
                "query": {
                    "match": {
                        "text": query
                    }
                },
                "size": top_k
            }
        )
        return resp['hits']['hits']

es_manager = ElasticsearchClient()