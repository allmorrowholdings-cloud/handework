from test_complete_integration import hours, payload


def test_two_quotes_cannot_reserve_same_start(client, customer, artisan):
    hours(client, artisan)
    paths = []
    for _ in range(2):
        result = client.post('/v1/bookings', json=payload(artisan), headers=customer['headers'])
        assert result.status_code == 201
        path = f"/v1/bookings/{result.json['id']}/quotes"
        quote = client.post(path, json={'amount': 100}, headers=artisan['headers'])
        assert quote.status_code == 201
        paths.append(f"{path}/{quote.json['id']}/accept")
    assert client.post(paths[0], headers=customer['headers']).status_code == 200
    assert client.post(paths[1], headers=customer['headers']).status_code == 409


def test_different_starts_can_be_reserved(client, customer, artisan):
    hours(client, artisan)
    for start in ('09:00', '10:00'):
        result = client.post('/v1/bookings', json={**payload(artisan), 'start_time': start}, headers=customer['headers'])
        assert result.status_code == 201
        path = f"/v1/bookings/{result.json['id']}/quotes"
        quote = client.post(path, json={'amount': 100}, headers=artisan['headers'])
        assert quote.status_code == 201
        assert client.post(f"{path}/{quote.json['id']}/accept", headers=customer['headers']).status_code == 200


def test_instant_reservation_blocks_second_instant_booking(client, customer, artisan):
    hours(client, artisan)
    result = client.patch('/v1/artisans/me', json={'instant_booking': True, 'starting_price': 100}, headers=artisan['headers'])
    assert result.status_code == 200
    data = {**payload(artisan), 'instant_booking': True}
    assert client.post('/v1/bookings', json=data, headers=customer['headers']).status_code == 201
    assert client.post('/v1/bookings', json=data, headers=customer['headers']).status_code == 409
