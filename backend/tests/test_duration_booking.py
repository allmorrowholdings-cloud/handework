from test_complete_integration import hours, payload, future_day


def request_quote(client, customer, artisan, start, duration=None):
    body = {**payload(artisan), 'start_time': start, 'duration_minutes': duration}
    response = client.post('/v1/bookings', json=body, headers=customer['headers'])
    assert response.status_code == 201, response.json
    path = f"/v1/bookings/{response.json['id']}/quotes"
    quote = client.post(path, json={'amount': 100}, headers=artisan['headers'])
    assert quote.status_code == 201, quote.json
    return f"{path}/{quote.json['id']}/accept"


def test_overlapping_and_adjacent_quotes(client, customer, artisan):
    hours(client, artisan)
    first = request_quote(client, customer, artisan, '09:00', 90)
    overlap = request_quote(client, customer, artisan, '10:00', 60)
    adjacent = request_quote(client, customer, artisan, '10:30', 60)
    legacy_point = request_quote(client, customer, artisan, '09:30')
    for path, expected in [(first, 200), (overlap, 409), (legacy_point, 409), (adjacent, 200)]:
        assert client.post(path, headers=customer['headers']).status_code == expected


def test_duration_and_full_working_hours(client, customer, artisan):
    hours(client, artisan)
    data = payload(artisan)
    for value in (True, 0, -30, 45, 481, 30.5):
        assert client.post('/v1/bookings', json={**data, 'duration_minutes': value}, headers=customer['headers']).status_code == 422
    assert client.post('/v1/bookings', json={**data, 'start_time': '11:30', 'duration_minutes': 60}, headers=customer['headers']).status_code == 409
    search = {'service': 'Plumbing', 'date': future_day().isoformat(), 'start_time': '11:30', 'duration_minutes': '60'}
    assert client.get('/v1/artisans/search', query_string=search).json['items'] == []
    result = client.post('/v1/bookings', json={**data, 'duration_minutes': 60}, headers=customer['headers'])
    assert result.status_code == 201
    assert 'T10:00' in result.json['scheduled_end']
    change = client.post(f"/v1/bookings/{result.json['id']}/reschedule", json={'scheduled_date': future_day().isoformat(), 'start_time': '10:30'}, headers=customer['headers'])
    assert change.status_code == 200
    assert 'T11:30' in change.json['booking']['scheduled_end']
