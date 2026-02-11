from django.db import transaction
from django.utils import timezone
from django.core.exceptions import ValidationError
from .models import Book, Member, Borrowing

class LibraryServiceException(Exception):
    """Base exception for library service operations."""
    error_code = "LIBRARY_ERROR"

class BookNotAvailableException(LibraryServiceException):
    """Raised when a book is already borrowed."""
    error_code = "BOOK_ALREADY_BORROWED"

class BorrowingNotFoundException(LibraryServiceException):
    """Raised when a borrowing record is not found."""
    error_code = "BORROWING_NOT_FOUND"

class AlreadyReturnedException(LibraryServiceException):
    """Raised when trying to return a book that is already back."""
    error_code = "BOOK_ALREADY_RETURNED"

class LibraryService:
    @staticmethod
    def borrow_book(book_id, member_id, due_date):
        """
        Creates a new borrowing record for a book.
        Uses a transaction and row-level locking to prevent race conditions.
        """
        with transaction.atomic():
            # Lock the book record to ensure availability check is accurate
            try:
                book = Book.objects.select_for_update().get(id=book_id)
            except Book.DoesNotExist:
                raise LibraryServiceException(f"Book with ID {book_id} not found.")

            try:
                member = Member.objects.get(id=member_id)
            except Member.DoesNotExist:
                raise LibraryServiceException(f"Member with ID {member_id} not found.")

            # Check availability
            is_borrowed = Borrowing.objects.filter(
                book=book, 
                returned_at__isnull=True
            ).exists()
            
            if is_borrowed:
                raise BookNotAvailableException(f"Book '{book.title}' is currently unavailable.")

            if due_date <= timezone.now():
                raise ValidationError("Due date must be in the future.")

            # Create the borrowing record
            borrowing = Borrowing.objects.create(
                book=book,
                member=member,
                due_date=due_date
            )
            
            return borrowing

    @staticmethod
    def return_book(borrowing_id):
        """
        Marks a borrowing record as returned.
        Uses a transaction to ensure atomic update.
        """
        with transaction.atomic():
            try:
                # Lock the borrowing record
                borrowing = Borrowing.objects.select_for_update().get(id=borrowing_id)
            except Borrowing.DoesNotExist:
                raise BorrowingNotFoundException(f"Borrowing record {borrowing_id} not found.")

            if borrowing.returned_at:
                raise AlreadyReturnedException(f"Book '{borrowing.book.title}' was already returned.")

            borrowing.returned_at = timezone.now()
            borrowing.save()
            
            return borrowing
