from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
import logging
import os
import sys

# Add parent directory to path to import jwt_auth
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'common-python'))

# Import JWT authentication
from jwt_auth import get_current_user_token
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

# Import the data service client library
from data_service_client import (
    DataServiceClient,
    UserProfile,
    UserProfileUpdate,
    DataServiceError,
    DataServiceConnectionError,
    DataServiceNotFoundError,
    DataServiceUnauthorizedError,
)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Profile Service")

# Request logging middleware
@app.middleware("http")
async def log_requests(request, call_next):
    logger.info(f"Incoming request: {request.method} {request.url.path}")
    logger.info(f"Headers: {dict(request.headers)}")
    response = await call_next(request)
    logger.info(f"Response status: {response.status_code}")
    return response

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
DATA_SERVICE_URL = "http://data-service:5000"

# Initialize Data Service Client
data_service_client = DataServiceClient(base_url=DATA_SERVICE_URL)


async def verify_token_and_get_auth(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    token_payload: dict = Depends(get_current_user_token)
) -> dict:
    """
    Verify JWT token and return auth info for data service
    """
    # The token is already validated by get_current_user_token
    # Pass the original token to the data service
    return {"token": credentials.credentials, "claims": token_payload}


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "profile-service"}


@app.get("/profile", response_model=UserProfile)
async def get_profile(auth: dict = Depends(verify_token_and_get_auth)):
    """
    Get user profile by calling the data service
    """
    try:
        logger.info(f"=== GET /profile endpoint called ===")
        logger.info(f"Fetching profile for user: {auth['claims'].get('sub')}")
        logger.info(f"Auth claims: {auth['claims']}")

        # Use the data service client with the JWT token
        profile = await data_service_client.get_profile(token=auth['token'])
        return profile

    except DataServiceNotFoundError as e:
        logger.warning(f"Profile not found: {e.message}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=e.message
        )

    except DataServiceUnauthorizedError as e:
        logger.error(f"Unauthorized access: {e.message}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=e.message
        )

    except DataServiceConnectionError as e:
        logger.error(f"Connection error: {e.message}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=e.message
        )

    except DataServiceError as e:
        logger.error(f"Data service error: {e.message}")
        raise HTTPException(
            status_code=e.status_code or status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=e.message
        )


@app.post("/profile", response_model=UserProfile)
async def update_profile(
    profile_update: UserProfileUpdate,
    auth: dict = Depends(verify_token_and_get_auth)
):
    """
    Update user profile by calling the data service
    """
    try:
        logger.info(f"Updating profile for user: {auth['claims'].get('sub')}")

        # Use the data service client with the JWT token
        updated_profile = await data_service_client.update_profile(
            token=auth['token'],
            profile_update=profile_update
        )
        return updated_profile

    except DataServiceNotFoundError as e:
        logger.warning(f"Profile not found: {e.message}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=e.message
        )

    except DataServiceUnauthorizedError as e:
        logger.error(f"Unauthorized access: {e.message}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=e.message
        )

    except DataServiceConnectionError as e:
        logger.error(f"Connection error: {e.message}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=e.message
        )

    except DataServiceError as e:
        logger.error(f"Data service error: {e.message}")
        raise HTTPException(
            status_code=e.status_code or status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=e.message
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
