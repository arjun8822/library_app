from datetime import timedelta
from django.utils import timezone
from django.conf import settings
from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import AuthenticationFailed

class ExpiringTokenAuthentication(TokenAuthentication):
    """
    Custom TokenAuthentication that checks for token expiration.
    """
    def authenticate_credentials(self, key):
        model = self.get_model()
        try:
            token = model.objects.select_related('user').get(key=key)
        except model.DoesNotExist:
            raise AuthenticationFailed('Invalid token.')

        if not token.user.is_active:
            raise AuthenticationFailed('User inactive or deleted.')

        # Expiration logic
        utc_now = timezone.now()
        
        # Get expiration time from settings or default to 24 hours
        expired_after_seconds = getattr(settings, 'TOKEN_EXPIRED_AFTER_SECONDS', 86400)
        
        if token.created < utc_now - timedelta(seconds=expired_after_seconds):
            # Optionally delete the expired token
            # token.delete()
            raise AuthenticationFailed('Token has expired.')

        return (token.user, token)
