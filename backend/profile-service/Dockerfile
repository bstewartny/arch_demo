FROM python:3.11-slim

WORKDIR /app

# Copy and install the common library first
COPY common-python /tmp/common-python
RUN pip install --no-cache-dir /tmp/common-python

# Install service-specific requirements
COPY profile-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the service code
COPY profile-service/ .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
