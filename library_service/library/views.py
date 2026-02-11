from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, extend_schema_view

from .models import Book, Member, Borrowing
from .serializers import (
    BookSerializer, MemberSerializer, BorrowingSerializer, 
    BorrowRequestSerializer, ReturnRequestSerializer
)
from .services import LibraryService, LibraryServiceException

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['author', 'isbn']

class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['membership_id']

from .filters import BorrowingFilter

@extend_schema_view(
    list=extend_schema(description="List all borrowings. Use ?member=<id> to filter per member."),
)
class BorrowingViewSet(viewsets.ModelViewSet):
    queryset = Borrowing.objects.all()
    serializer_class = BorrowingSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_class = BorrowingFilter

    @extend_schema(
        request=BorrowRequestSerializer,
        responses={201: BorrowingSerializer},
        description="Borrow a book for a member."
    )
    @action(detail=False, methods=['post'], url_path='borrow')
    def borrow_book(self, request):
        serializer = BorrowRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        borrowing = LibraryService.borrow_book(
            book_id=serializer.validated_data['book_id'],
            member_id=serializer.validated_data['member_id'],
            due_date=serializer.validated_data['due_date']
        )
        output_serializer = BorrowingSerializer(borrowing)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    @extend_schema(
        request=ReturnRequestSerializer,
        responses={200: BorrowingSerializer},
        description="Return a borrowed book."
    )
    @action(detail=False, methods=['post'], url_path='return')
    def return_book(self, request):
        serializer = ReturnRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        borrowing = LibraryService.return_book(
            borrowing_id=serializer.validated_data['borrowing_id']
        )
        output_serializer = BorrowingSerializer(borrowing)
        return Response(output_serializer.data, status=status.HTTP_200_OK)
