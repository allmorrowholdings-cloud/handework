from datetime import datetime, timezone
from decimal import Decimal
from handework.extensions import db
from handework.models import ArtisanProfile, Payment, PaymentStatus, SavedCustomerItem, User
from test_complete_integration import hours, payload


def test_saved_items_account_scope(client, customer, artisan):
    url = '/v1/account/saved'
    assert client.get(url).status_code == 401
    assert client.get(url, headers=artisan['headers']).status_code == 403
    data = dict(kind='address', label='Home', address='Near the library', area='Osu', city='Accra')
    assert client.post(url, headers=customer['headers'], json={**data, 'city':''}).status_code == 422
    created = client.post(url, headers=customer['headers'], json=data)
    assert created.status_code == 201, created.json
    favourite = dict(kind='favourite', artisan_id=artisan['profile_id'])
    first = client.post(url, headers=customer['headers'], json=favourite)
    second = client.post(url, headers=customer['headers'], json=favourite)
    assert first.status_code == 201 and second.status_code == 200
    assert first.json['id'] == second.json['id']
    other = client.post('/v1/auth/register', json={'first_name':'Other','last_name':'Test','email':'other-saved@example.com','phone':'0244000003','password':'StrongPass123'})
    assert other.status_code == 201
    headers = {'Authorization':'Bearer '+other.json['access_token']}
    assert client.get(url, headers=headers).json['items'] == []
    assert client.delete(url+'/'+created.json['id'], headers=headers).status_code == 404
    assert client.delete(url+'/'+created.json['id'], headers=customer['headers']).status_code == 200
    assert SavedCustomerItem.query.filter_by(id=created.json['id']).first() is None


def test_portability_opt_in_and_revocation(client, customer, artisan):
    url = '/v1/workproof/'+artisan['profile_id']+'/report'
    pref = '/v1/workproof/me/portability'
    assert client.get(url).status_code == 404
    assert client.patch(pref, headers=customer['headers'], json={'enabled':True}).status_code == 403
    assert client.patch(pref, headers=artisan['headers'], json={'enabled':'true'}).status_code == 422
    assert client.patch(pref, headers=artisan['headers'], json={'enabled':True}).status_code == 200
    report = client.get(url)
    assert report.status_code == 200, report.json
    assert report.json['qr_data_uri'].startswith('data:image/svg+xml;base64,')
    assert 'no-store' in report.headers['Cache-Control']
    assert client.patch(pref, headers=artisan['headers'], json={'enabled':False}).status_code == 200
    assert client.get(url).status_code == 404
    assert client.patch(pref, headers=artisan['headers'], json={'enabled':True}).status_code == 200
    user = db.session.get(User, artisan['user']['id']); user.status = 'suspended'; db.session.commit()
    assert client.get(url).status_code == 404


def test_payment_acknowledgement_only_paid_owner_records(client, customer, artisan):
    hours(client, artisan)
    booking = client.post('/v1/bookings', headers=customer['headers'], json=payload(artisan))
    assert booking.status_code == 201, booking.json
    for status, paid, ref in [(PaymentStatus.HELD, datetime.now(timezone.utc), 'confirmed-test'), (PaymentStatus.PENDING, None, 'pending-test')]:
        db.session.add(Payment(booking_id=booking.json['id'], customer_id=customer['user']['id'], artisan_id=artisan['profile_id'], provider_reference=ref, channel='card', currency='GHS', amount=Decimal('19.50'), status=status, paid_at=paid))
    db.session.commit()
    url = '/v1/account/payment-records'
    assert client.get(url, headers=artisan['headers']).status_code == 403
    result = client.get(url, headers=customer['headers'])
    assert result.status_code == 200, result.json
    assert len(result.json['items']) == 1
    assert result.json['items'][0]['reference'] == 'confirmed-test'
    assert result.json['items'][0]['amount'] == '19.50'
    assert client.get(url+'?offset=-1', headers=customer['headers']).status_code == 422
