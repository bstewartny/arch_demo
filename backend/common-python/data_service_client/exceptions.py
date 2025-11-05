"""
Custom exceptions for Data Service Client
"""


class DataServiceError(Exception):
    """Base exception for all data service errors"""

    def __init__(self, message: str, status_code: int = None):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class DataServiceConnectionError(DataServiceError):
    """Raised when unable to connect to the data service"""

    def __init__(self, message: str = "Unable to connect to data service"):
        super().__init__(message, status_code=503)


class DataServiceNotFoundError(DataServiceError):
    """Raised when the requested resource is not found"""

    def __init__(self, message: str = "Resource not found"):
        super().__init__(message, status_code=404)


class DataServiceUnauthorizedError(DataServiceError):
    """Raised when the request is unauthorized"""

    def __init__(self, message: str = "Unauthorized"):
        super().__init__(message, status_code=401)
