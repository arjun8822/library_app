from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.exceptions import ValidationError as DRFValidationError
from library.services import LibraryServiceException

def custom_exception_handler(exc, context):
    """
    Standardizes error responses across the API.
    Format:
    {
        "error": {
            "code": "ERROR_CODE",
            "message": "Human readable message",
            "details": { ... } // Optional for validation errors
        }
    }
    """
    # Call DRF's default exception handler first to get the standard error response.
    response = exception_handler(exc, context)

    # Handle custom LibraryServiceExceptions
    if isinstance(exc, LibraryServiceException):
        return Response({
            "error": {
                "code": exc.error_code,
                "message": str(exc)
            }
        }, status=status.HTTP_400_BAD_REQUEST)

    # Handle Django's built-in ValidationErrors (sometimes raised in services)
    if isinstance(exc, DjangoValidationError):
        exc = DRFValidationError(detail=exc.message_dict if hasattr(exc, 'message_dict') else exc.messages)
        response = exception_handler(exc, context)

    # Standardize the format for DRF errors (like 404, 403, 401, 400 Validation)
    if response is not None:
        custom_response_data = {
            "error": {
                "code": "VALIDATION_ERROR" if response.status_code == 400 else "API_ERROR",
                "message": "An error occurred while processing your request.",
                "details": response.data
            }
        }
        
        # Refine message/code based on status
        if response.status_code == 404:
            custom_response_data["error"]["code"] = "NOT_FOUND"
            custom_response_data["error"]["message"] = "The requested resource was not found."
        elif response.status_code == 401:
            custom_response_data["error"]["code"] = "UNAUTHORIZED"
            custom_response_data["error"]["message"] = "Authentication credentials were not provided or are invalid."
        elif response.status_code == 403:
            custom_response_data["error"]["code"] = "FORBIDDEN"
            custom_response_data["error"]["message"] = "You do not have permission to perform this action."
            
        response.data = custom_response_data

    return response
