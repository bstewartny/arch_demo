"""
Data Service Client

A reusable async HTTP client for the .NET Data Service API.
"""

import httpx
import logging
from typing import Optional
from .models import UserProfile, UserProfileUpdate
from .exceptions import (
    DataServiceConnectionError,
    DataServiceNotFoundError,
    DataServiceUnauthorizedError,
    DataServiceError,
)

logger = logging.getLogger(__name__)


class DataServiceClient:
    """
    Async HTTP client for the Data Service API.

    Example usage:
        client = DataServiceClient(base_url="http://data-service:5000")
        profile = await client.get_profile(token="Bearer xxx")
    """

    def __init__(
        self,
        base_url: str,
        timeout: float = 10.0,
        max_retries: int = 3,
    ):
        """
        Initialize the Data Service Client.

        Args:
            base_url: Base URL of the data service (e.g., http://data-service:5000)
            timeout: Request timeout in seconds
            max_retries: Maximum number of retry attempts
        """
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.max_retries = max_retries

    async def get_profile(self, token: str) -> UserProfile:
        """
        Get user profile from the data service.

        Args:
            token: JWT bearer token

        Returns:
            UserProfile: The user's profile data

        Raises:
            DataServiceConnectionError: If unable to connect to the service
            DataServiceNotFoundError: If the profile is not found
            DataServiceUnauthorizedError: If the token is invalid
            DataServiceError: For other API errors
        """
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.get(
                    f"{self.base_url}/profile",
                    headers={"Authorization": f"Bearer {token}"},
                )

                if response.status_code == 404:
                    logger.warning("Profile not found")
                    raise DataServiceNotFoundError("Profile not found")

                if response.status_code == 401:
                    logger.warning("Unauthorized access to data service")
                    raise DataServiceUnauthorizedError("Invalid or expired token")

                if response.status_code != 200:
                    error_msg = f"Data service error: {response.status_code}"
                    logger.error(f"{error_msg} - {response.text}")
                    raise DataServiceError(error_msg, status_code=response.status_code)

                data = response.json()
                logger.info(f"Successfully retrieved profile for client_id: {data.get('client_id')}")
                return UserProfile(**data)

        except httpx.RequestError as e:
            logger.error(f"Connection error to data service: {e}")
            raise DataServiceConnectionError(
                f"Unable to connect to data service: {str(e)}"
            )

    async def update_profile(
        self, token: str, profile_update: UserProfileUpdate
    ) -> UserProfile:
        """
        Update user profile in the data service.

        Args:
            token: JWT bearer token
            profile_update: Updated profile data

        Returns:
            UserProfile: The updated profile data

        Raises:
            DataServiceConnectionError: If unable to connect to the service
            DataServiceNotFoundError: If the profile is not found
            DataServiceUnauthorizedError: If the token is invalid
            DataServiceError: For other API errors
        """
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.post(
                    f"{self.base_url}/profile",
                    json=profile_update.model_dump(),
                    headers={
                        "Authorization": f"Bearer {token}",
                        "Content-Type": "application/json",
                    },
                )

                if response.status_code == 404:
                    logger.warning("Profile not found for update")
                    raise DataServiceNotFoundError("Profile not found")

                if response.status_code == 401:
                    logger.warning("Unauthorized access to data service")
                    raise DataServiceUnauthorizedError("Invalid or expired token")

                if response.status_code != 200:
                    error_msg = f"Data service error: {response.status_code}"
                    logger.error(f"{error_msg} - {response.text}")
                    raise DataServiceError(error_msg, status_code=response.status_code)

                data = response.json()
                logger.info(f"Successfully updated profile for client_id: {data.get('client_id')}")
                return UserProfile(**data)

        except httpx.RequestError as e:
            logger.error(f"Connection error to data service: {e}")
            raise DataServiceConnectionError(
                f"Unable to connect to data service: {str(e)}"
            )

    async def health_check(self) -> dict:
        """
        Check the health status of the data service.

        Returns:
            dict: Health status response

        Raises:
            DataServiceConnectionError: If unable to connect to the service
        """
        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                response = await client.get(f"{self.base_url}/health")
                response.raise_for_status()
                return response.json()
        except httpx.RequestError as e:
            logger.error(f"Health check failed: {e}")
            raise DataServiceConnectionError(
                f"Data service health check failed: {str(e)}"
            )
