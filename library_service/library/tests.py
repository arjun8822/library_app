from django.test import TestCase
from django.contrib.auth.models import User
from django.utils import timezone
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework.authtoken.models import Token
from datetime import timedelta

from .models import Book, Member, Borrowing
from .services import LibraryService, BookNotAvailableException, AlreadyReturnedException

class LibraryServiceTests(TestCase):
    def setUp(self):
        self.book = Book.objects.create(title="Test Book", author="Author", isbn="1234567890")
        self.user = User.objects.create_user(username="testuser", password="password")
        self.member = Member.objects.create(user=self.user, membership_id="MEM001")
        self.due_date = timezone.now() + timedelta(days=14)

    def test_borrow_book_success(self):
        borrowing = LibraryService.borrow_book(self.book.id, self.member.id, self.due_date)
        self.assertEqual(borrowing.book, self.book)
        self.assertEqual(borrowing.member, self.member)
        self.assertIsNone(borrowing.returned_at)

    def test_borrow_book_already_borrowed(self):
        LibraryService.borrow_book(self.book.id, self.member.id, self.due_date)
        with self.assertRaises(BookNotAvailableException):
            LibraryService.borrow_book(self.book.id, self.member.id, self.due_date)

    def test_return_book_success(self):
        borrowing = LibraryService.borrow_book(self.book.id, self.member.id, self.due_date)
        returned_borrowing = LibraryService.return_book(borrowing.id)
        self.assertIsNotNone(returned_borrowing.returned_at)

    def test_return_book_already_returned(self):
        borrowing = LibraryService.borrow_book(self.book.id, self.member.id, self.due_date)
        LibraryService.return_book(borrowing.id)
        with self.assertRaises(AlreadyReturnedException):
            LibraryService.return_book(borrowing.id)

class LibraryAPITests(APITestCase):
    def setUp(self):
        self.book = Book.objects.create(title="API Book", author="API Author", isbn="0987654321")
        self.user = User.objects.create_user(username="apiuser", password="password")
        self.member = Member.objects.create(user=self.user, membership_id="MEM002")
        self.token = Token.objects.create(user=self.user)
        self.due_date = (timezone.now() + timedelta(days=7)).isoformat()

    def test_auth_enforcement(self):
        response = self.client.get(reverse('book-list'))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_borrow_api_success(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)
        url = reverse('borrowing-borrow-book')
        data = {
            "book_id": self.book.id,
            "member_id": self.member.id,
            "due_date": self.due_date
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['book'], self.book.id)

    def test_return_api_success(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)
        # First borrow
        borrowing = Borrowing.objects.create(
            book=self.book, 
            member=self.member, 
            due_date=timezone.now() + timedelta(days=7)
        )
        url = reverse('borrowing-return-book')
        data = {"borrowing_id": borrowing.id}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsNotNone(response.data['returned_at'])

    def test_borrow_api_book_not_available_error_format(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token.key)
        # Borrow it once
        Borrowing.objects.create(
            book=self.book, 
            member=self.member, 
            due_date=timezone.now() + timedelta(days=7)
        )
        url = reverse('borrowing-borrow-book')
        data = {
            "book_id": self.book.id,
            "member_id": self.member.id,
            "due_date": self.due_date
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['error']['code'], "BOOK_ALREADY_BORROWED")
