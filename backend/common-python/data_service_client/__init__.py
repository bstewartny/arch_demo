"""
Data Service Client Library

A reusable Python client for interacting with the .NET Data Service.
"""

from .client import DataServiceClient
from .models import UserProfile, UserProfileUpdate
from .exceptions import (
    DataServiceError,
    DataServiceConnectionError,
    DataServiceNotFoundError,
    DataServiceUnauthorizedError,
)

__all__ = [
    "DataServiceClient",
    "UserProfile",
    "UserProfileUpdate",
    "DataServiceError",
    "DataServiceConnectionError",
    "DataServiceNotFoundError",
    "DataServiceUnauthorizedError",
]

__version__ = "1.0.0"
