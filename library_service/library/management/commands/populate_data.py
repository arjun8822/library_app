import random
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.utils import timezone
from library.models import Book, Member, Borrowing

class Command(BaseCommand):
    help = 'Populate the database with a high volume of clean, realistic library data'

    def handle(self, *args, **options):
        self.stdout.write('Starting large-scale data population...')

        # --- 1. Realistic Book Data Templates ---
        authors = [
            "Stephen King", "J.K. Rowling", "Ernest Hemingway", "Agatha Christie", 
            "Mark Twain", "Haruki Murakami", "Virginia Woolf", "Leo Tolstoy",
            "Toni Morrison", "Gabriel García Márquez", "Margaret Atwood", "Neil Gaiman"
        ]
        
        book_titles = [
            "The Midnight Library", "Cloud Atlas", "The Shadow of the Wind", 
            "Norwegian Wood", "The Handmaid's Tale", "American Gods", 
            "Beloved", "One Hundred Years of Solitude", "The Old Man and the Sea",
            "Murder on the Orient Express", "The Shining", "Harry Potter",
            "A Tale of Two Cities", "Moby Dick", "Pride and Prejudice",
            "The Book Thief", "The Kite Runner", "Life of Pi",
            "The Road", "Little Women"
        ]

        # Generate ~50 Books
        created_books = []
        for i in range(50):
            title = random.choice(book_titles) + f" (Vol. {i+1})" if i > 20 else random.choice(book_titles)
            author = random.choice(authors)
            isbn = f"978{random.randint(1000000000, 9999999999)}"
            
            book, created = Book.objects.get_or_create(
                isbn=isbn,
                defaults={'title': title, 'author': author}
            )
            created_books.append(book)
        
        self.stdout.write(f'Ensured 50 books exist.')

        # --- 2. Realistic Member Data ---
        first_names = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda"]
        last_names = ["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Johnson", "Davis"]
        
        created_members = []
        for i in range(20):
            fname = random.choice(first_names)
            lname = random.choice(last_names)
            username = f"{fname.lower()}.{lname.lower()}.{i}"
            mid = f"LIB-{1000 + i}"
            
            user, u_created = User.objects.get_or_create(
                username=username,
                defaults={
                    'first_name': fname,
                    'last_name': lname,
                    'email': f"{username}@example.com"
                }
            )
            if u_created:
                user.set_password('password123')
                user.save()

            member, m_created = Member.objects.get_or_create(
                user=user,
                defaults={'membership_id': mid}
            )
            created_members.append(member)

        self.stdout.write(f'Ensured 20 members exist.')

        # --- 3. Generate ~100 Borrowings ---
        # Note: A book can only have ONE active borrowing.
        # We will create ~90 historical (returned) and ~10 active ones.
        
        borrow_count = 0
        
        # Historical Borrowings (Returned)
        for i in range(90):
            book = random.choice(created_books)
            member = random.choice(created_members)
            
            # Random date in the last 6 months
            days_ago = random.randint(20, 180)
            borrowed_date = timezone.now() - timedelta(days=days_ago)
            due_date = borrowed_date + timedelta(days=14)
            # Returned between 1 and 15 days after borrowing
            returned_date = borrowed_date + timedelta(days=random.randint(1, 15))
            
            Borrowing.objects.create(
                book=book,
                member=member,
                borrowed_at=borrowed_date,
                due_date=due_date,
                returned_at=returned_date
            )
            borrow_count += 1

        # Active Borrowings (Ensuring no overlap)
        # We'll pick books that aren't currently "busy"
        busy_books = Borrowing.objects.filter(returned_at__isnull=True).values_list('book_id', flat=True)
        available_books = [b for b in created_books if b.id not in busy_books]
        
        for i in range(min(10, len(available_books))):
            book = available_books[i]
            member = random.choice(created_members)
            
            # Some fresh, some near due
            offset = random.randint(-5, 5)
            borrowed_date = timezone.now() - timedelta(days=abs(offset))
            due_date = borrowed_date + timedelta(days=14)
            
            Borrowing.objects.create(
                book=book,
                member=member,
                borrowed_at=borrowed_date,
                due_date=due_date,
                returned_at=None
            )
            borrow_count += 1

        self.stdout.write(self.style.SUCCESS(f'Successfully populated database with {borrow_count} realistic records.'))
