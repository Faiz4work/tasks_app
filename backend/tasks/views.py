from django.contrib.auth import authenticate
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Task
from .serializers import RegisterSerializer, TaskSerializer


class TaskViewSet(viewsets.ModelViewSet):
    """CRUD for tasks scoped to the authenticated user.

    Supports query params:
      - status: "active" | "completed" (default: all)
      - priority: "low" | "medium" | "high"
      - search: case-insensitive match on title/description
    """

    serializer_class = TaskSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Task.objects.filter(user=self.request.user)

        status_param = self.request.query_params.get("status")
        if status_param == "active":
            qs = qs.filter(completed=False)
        elif status_param == "completed":
            qs = qs.filter(completed=True)

        priority = self.request.query_params.get("priority")
        if priority in {choice[0] for choice in Task.Priority.choices}:
            qs = qs.filter(priority=priority)

        search = self.request.query_params.get("search")
        if search:
            from django.db.models import Q

            qs = qs.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )

        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {"token": token.key, "username": user.username},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        user = authenticate(username=username, password=password)
        if user is None:
            return Response(
                {"detail": "Invalid username or password."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "username": user.username})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"username": request.user.username})
