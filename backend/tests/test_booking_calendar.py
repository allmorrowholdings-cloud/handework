from datetime import timedelta
from test_complete_integration import hours, payload, future_day


def test_calendar_scoped_and_date_filtered(client, customer, artisan):
    hours(client, artisan)
    booking = client.post("/v1/bookings", headers=customer["headers"], json=payload(artisan))
    assert booking.status_code == 201, booking.json
    start = future_day()
    params = {"start": start.isoformat(), "end": (start + timedelta(days=1)).isoformat()}
    url = "/v1/bookings/calendar"
    assert client.get(url, query_string=params).status_code == 401
    for owner in (customer, artisan):
        result = client.get(url, query_string=params, headers=owner["headers"])
        assert result.status_code == 200
        assert [row["id"] for row in result.json["items"]] == [booking.json["id"]]
        assert not result.json["truncated"]
    other = client.post("/v1/auth/register", json={"first_name":"Other","last_name":"Customer","email":"other@example.com","phone":"0244000003","password":"StrongPass123"})
    assert other.status_code == 201
    assert client.get(url, query_string=params, headers={"Authorization":f"Bearer {other.json['access_token']}"}).json["items"] == []
    assert client.get(url, query_string={"start":params["end"],"end":params["end"]}, headers=customer["headers"]).status_code == 422
    assert client.get(url, query_string={"start":params["end"],"end":(start+timedelta(days=2)).isoformat()}, headers=customer["headers"]).json["items"] == []
