"""
Shared JWT validation library for Python services
"""
import os
from typing import Optional, Dict, Any
from jose import JWTError, jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

# Configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"

# Security scheme
security = HTTPBearer()

class JWTValidator:
    """JWT token validator for services"""

    def __init__(self, secret_key: str = JWT_SECRET_KEY, algorithm: str = JWT_ALGORITHM):
        self.secret_key = secret_key
        self.algorithm = algorithm

    def decode_token(self, token: str) -> Optional[Dict[str, Any]]:
        """
        Decode and validate a JWT token

        Args:
            token: The JWT token string

        Returns:
            Decoded token payload or None if invalid
        """
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except JWTError:
            return None

    def get_user_id(self, token: str) -> Optional[str]:
        """
        Extract user ID from token

        Args:
            token: The JWT token string

        Returns:
            User ID or None if invalid/missing
        """
        payload = self.decode_token(token)
        if payload:
            return payload.get("sub")
        return None

    def get_username(self, token: str) -> Optional[str]:
        """
        Extract username from token

        Args:
            token: The JWT token string

        Returns:
            Username or None if invalid/missing
        """
        payload = self.decode_token(token)
        if payload:
            return payload.get("username")
        return None

    def is_admin(self, token: str) -> bool:
        """
        Check if user is admin

        Args:
            token: The JWT token string

        Returns:
            True if user is admin, False otherwise
        """
        payload = self.decode_token(token)
        if payload:
            return payload.get("is_admin", False)
        return False

# FastAPI dependency for token validation
def get_current_user_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, Any]:
    """
    FastAPI dependency to validate JWT token and return payload

    Args:
        credentials: HTTP Bearer credentials

    Returns:
        Decoded token payload

    Raises:
        HTTPException: If token is invalid
    """
    validator = JWTValidator()
    token = credentials.credentials
    payload = validator.decode_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return payload

def get_current_user_id(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    """
    FastAPI dependency to get current user ID from token

    Args:
        credentials: HTTP Bearer credentials

    Returns:
        User ID

    Raises:
        HTTPException: If token is invalid or user ID is missing
    """
    payload = get_current_user_token(credentials)
    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User ID not found in token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user_id

def require_admin(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, Any]:
    """
    FastAPI dependency to require admin privileges

    Args:
        credentials: HTTP Bearer credentials

    Returns:
        Decoded token payload

    Raises:
        HTTPException: If token is invalid or user is not admin
    """
    payload = get_current_user_token(credentials)

    if not payload.get("is_admin", False):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required",
        )

    return payload