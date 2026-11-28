from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("store.urls")),
]

# This lets the finished frontend and API run from one local address during
# development. Use a real web server/CDN for static files in production.
if settings.DEBUG:
    urlpatterns += [
        path("", serve, {"path": "index.html", "document_root": settings.FRONTEND_DIR}),
        re_path(r"^(?P<path>.+)$", serve, {"document_root": settings.FRONTEND_DIR}),
    ]
