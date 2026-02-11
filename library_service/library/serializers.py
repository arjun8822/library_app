from rest_framework import serializers
from django.utils import timezone
from .models import Book, Member, Borrowing

class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = '__all__'

class MemberSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Member
        fields = ['id', 'username', 'email', 'membership_id', 'joined_at']

class BorrowingSerializer(serializers.ModelSerializer):
    book_details = BookSerializer(source='book', read_only=True)
    member_details = MemberSerializer(source='member', read_only=True)
    status = serializers.SerializerMethodField()

    class Meta:
        model = Borrowing
        fields = ['id', 'book', 'book_details', 'member', 'member_details', 'borrowed_at', 'due_date', 'returned_at', 'status']

    def get_status(self, obj):
        if obj.returned_at:
            return "Returned"
        if obj.due_date < timezone.now():
            return "Overdue"
        return "Active"

class BorrowRequestSerializer(serializers.Serializer):
    book_id = serializers.IntegerField()
    member_id = serializers.IntegerField()
    due_date = serializers.DateTimeField()

    def validate_book_id(self, value):
        if not Book.objects.filter(id=value).exists():
            raise serializers.ValidationError("Book does not exist.")
        return value

    def validate_member_id(self, value):
        if not Member.objects.filter(id=value).exists():
            raise serializers.ValidationError("Member does not exist.")
        return value

    def validate_due_date(self, value):
        if value <= timezone.now():
            raise serializers.ValidationError("Due date must be in the future.")
        return value

    def create(self, validated_data):
        return Borrowing.objects.create(
            book_id=validated_data['book_id'],
            member_id=validated_data['member_id'],
            due_date=validated_data['due_date']
        )

class ReturnRequestSerializer(serializers.Serializer):
    borrowing_id = serializers.IntegerField()

    def validate_borrowing_id(self, value):
        if not Borrowing.objects.filter(id=value).exists():
            raise serializers.ValidationError("Borrowing record does not exist.")
        return value

    def update(self, instance, validated_data):
        instance.returned_at = timezone.now()
        instance.save()
        return instance
