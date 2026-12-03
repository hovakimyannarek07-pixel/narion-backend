from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from .models import Region, City, District, Property, Favorite


class CatalogAccessTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = get_user_model().objects.create_user(username="client")
        self.staff = get_user_model().objects.create_user(username="staff", is_staff=True)
        region = Region.objects.create(name="Test region")
        city = City.objects.create(region=region, name="Test city")
        district = District.objects.create(city=city, name="Test district")
        fields = dict(district=district, listing_type="sale", market_type="secondary",
                      property_type="land", price=100, latitude=40, longitude=44)
        self.public = Property.objects.create(**fields, is_published=True)
        self.private = Property.objects.create(**fields, is_published=False)

    def test_anonymous_catalog_excludes_drafts(self):
        response = self.client.get("/api/properties/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual([p["id"] for p in response.data["results"]], [self.public.id])
        self.assertEqual(self.client.get(f"/api/properties/{self.private.id}/").status_code, 404)

    def test_regular_account_cannot_change_catalog(self):
        self.client.force_authenticate(self.user)
        for resource in ("properties", "agents", "developers", "projects"):
            self.assertEqual(self.client.post(f"/api/{resource}/", {}, format="json").status_code, 403)
        url = f"/api/properties/{self.public.id}/"
        self.assertEqual(self.client.patch(url, {"price": 1}, format="json").status_code, 403)
        self.assertEqual(self.client.delete(url).status_code, 403)

    def test_staff_can_edit_catalog(self):
        self.client.force_authenticate(self.staff)
        self.assertEqual(self.client.patch(f"/api/properties/{self.public.id}/", {"price": 120}, format="json").status_code, 200)

    def test_favorites_are_private_and_published_only(self):
        self.client.force_authenticate(self.user)
        Favorite.objects.create(user=self.staff, property=self.public)
        self.assertEqual(self.client.post("/api/favorites/", {"property": self.private.id}, format="json").status_code, 400)
        self.assertEqual(self.client.post("/api/favorites/", {"property": self.public.id}, format="json").status_code, 201)
        self.assertEqual(self.client.get("/api/favorites/").data["count"], 1)

    def test_catalog_paginates(self):
        for _ in range(25):
            self.public.pk = None
            self.public.save()
        first = self.client.get("/api/properties/")
        self.assertEqual(len(first.data["results"]), 24)
        self.assertEqual(first.data["count"], 26)
        self.assertEqual(len(self.client.get("/api/properties/?page=2").data["results"]), 2)
