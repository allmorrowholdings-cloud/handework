from handework.extensions import db
from handework.models import Booking, BookingStatus
from test_complete_integration import hours, payload


def test_remote_opt_in_and_booking(client, customer, artisan):
    endpoint = '/v1/artisans/me'
    headers = artisan['headers']
    assert client.patch(endpoint, json={'trade':'Software architecture'}, headers=headers).status_code == 200
    query = {'service':'Software architecture','delivery_mode':'remote','coordinates':'0,0','location':'Outside Ghana'}
    search = '/v1/artisans/search'
    assert client.get(search, query_string=query).json['items'] == []
    assert client.patch(endpoint, json={'remote_enabled':'false'}, headers=headers).status_code == 422
    assert client.patch(endpoint, json={'remote_enabled':True}, headers=headers).status_code == 200
    assert client.get(search, query_string=query).json['items'][0]['id'] == artisan['profile_id']
    assert client.get(search, query_string={**query,'delivery_mode':'onsite'}).json['items'] == []
    assert client.get(search, query_string={**query,'service':'Plumbing'}).status_code == 422
    hours(client, artisan)
    data = {**payload(artisan), 'service':'Software architecture','delivery_mode':'remote','address':'','city':'','area':'','coordinates':'0,0'}
    assert client.post('/v1/bookings', json={**data,'service':'Plumbing'}, headers=customer['headers']).status_code == 422
    assert client.post('/v1/bookings', json={**data,'instant_booking':True}, headers=customer['headers']).status_code == 422
    response = client.post('/v1/bookings', json=data, headers=customer['headers'])
    assert response.status_code == 201, response.json
    assert response.json['delivery_mode'] == 'remote'
    row = db.session.get(Booking,response.json['id'])
    assert row.latitude is None and row.longitude is None
    root = f'/v1/bookings/{row.id}'
    assert client.get(root+'/route', headers=customer['headers']).status_code == 409
    quote = client.post(root+'/quotes', json={'amount':100}, headers=headers)
    assert quote.status_code == 201, quote.json
    accept = root+f"/quotes/{quote.json['id']}/accept"
    assert client.patch(endpoint, json={'remote_enabled':False}, headers=headers).status_code == 200
    assert client.post(accept, headers=customer['headers']).status_code == 409
    assert client.patch(endpoint, json={'remote_enabled':True}, headers=headers).status_code == 200
    assert client.post(accept, headers=customer['headers']).status_code == 200
    # Isolate lifecycle transition testing from the external payment provider.
    row = db.session.get(Booking,row.id); row.status = BookingStatus.FUNDED; db.session.commit()
    assert client.post(root+'/status', json={'status':'en_route'}, headers=headers).status_code == 409
    assert client.post(root+'/status', json={'status':'in_progress'}, headers=headers).status_code == 200
