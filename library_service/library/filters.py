from django_filters import rest_framework as filters
from .models import Borrowing

class BorrowingFilter(filters.FilterSet):
    # This explicitly allows filtering by book ID and checking if returned_at is null
    book = filters.NumberFilter(field_name="book__id")
    is_active = filters.BooleanFilter(field_name="returned_at", lookup_expr="isnull")

    class Meta:
        model = Borrowing
        fields = ['member', 'book', 'is_active']
