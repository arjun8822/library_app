from django.db import models
from django.conf import settings
from django.db.models import Q, UniqueConstraint

class Book(models.Model):
    title = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
    isbn = models.CharField(max_length=13, unique=True, db_index=True)
    published_date = models.DateField(null=True, blank=True)

    class Meta:
        indexes = [
            models.Index(fields=['title']),
            models.Index(fields=['author']),
        ]

    def __str__(self):
        return f"{self.title} by {self.author}"

class Member(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='member_profile'
    )
    membership_id = models.CharField(max_length=20, unique=True, db_index=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} ({self.membership_id})"

class Borrowing(models.Model):
    book = models.ForeignKey(
        Book, 
        on_delete=models.CASCADE, 
        related_name='borrowings'
    )
    member = models.ForeignKey(
        Member, 
        on_delete=models.CASCADE, 
        related_name='borrowings'
    )
    borrowed_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateTimeField()
    returned_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            # Enforce that a book can have only one active borrowing at a time
            UniqueConstraint(
                fields=['book'],
                condition=Q(returned_at__isnull=True),
                name='unique_active_borrowing_per_book'
            )
        ]
        indexes = [
            models.Index(fields=['borrowed_at']),
            models.Index(fields=['returned_at']),
        ]

    def __str__(self):
        status = "Returned" if self.returned_at else "Active"
        return f"{self.book.title} borrowed by {self.member.membership_id} ({status})"
