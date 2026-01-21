FROM python:3.10-slim

WORKDIR /app

COPY services/ingestion-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY shared /shared
COPY services/ingestion-service/app /app/app

ENV PYTHONPATH=/
EXPOSE 8001

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
