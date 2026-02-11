from django.contrib import admin
from django.utils import timezone
from .models import Book, Member, Borrowing

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'isbn', 'is_available')
    search_fields = ('title', 'author', 'isbn')
    list_filter = ('author',)
    ordering = ('title',)

    def is_available(self, obj):
        return not obj.borrowings.filter(returned_at__isnull=True).exists()
    is_available.boolean = True
    is_available.short_description = 'Available'

@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ('membership_id', 'get_username', 'get_full_name', 'joined_at')
    search_fields = ('membership_id', 'user__username', 'user__first_name', 'user__last_name')
    readonly_fields = ('joined_at',)

    def get_username(self, obj):
        return obj.user.username
    get_username.short_description = 'Username'

    def get_full_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name}"
    get_full_name.short_description = 'Full Name'

@admin.register(Borrowing)
class BorrowingAdmin(admin.ModelAdmin):
    list_display = ('book', 'member', 'borrowed_at', 'due_date', 'status', 'is_overdue')
    list_filter = ('borrowed_at', 'due_date', 'returned_at')
    search_fields = ('book__title', 'member__membership_id', 'member__user__username')
    autocomplete_fields = ('book', 'member')
    
    fieldsets = (
        ('Relationship', {
            'fields': ('book', 'member')
        }),
        ('Dates', {
            'fields': ('borrowed_at', 'due_date', 'returned_at')
        }),
    )
    readonly_fields = ('borrowed_at',)

    def status(self, obj):
        if obj.returned_at:
            return 'Returned'
        return 'Active'
    
    def is_overdue(self, obj):
        if not obj.returned_at and obj.due_date < timezone.now():
            return True
        return False
    is_overdue.boolean = True
    is_overdue.short_description = 'Overdue'
