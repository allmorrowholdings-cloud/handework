from datetime import datetime, timezone
from decimal import Decimal
from handework.extensions import db
from handework.models import AuditLog, Payment, PaymentStatus, Role, User, WorkProofEvidence
from test_complete_integration import hours, payload


def admin_headers(client, artisan):
    user = db.session.get(User, artisan['user']['id'])
    user.role = Role.ADMIN
    db.session.commit()
    login = client.post('/v1/auth/login', json={'email':'kojo@example.com','password':'StrongPass123'})
    assert login.status_code == 200
    return {'Authorization': 'Bearer ' + login.json['access_token']}


def test_analytics_currency_and_access(client, customer, artisan):
    hours(client, artisan)
    booking = client.post('/v1/bookings', headers=customer['headers'], json=payload(artisan))
    assert booking.status_code == 201, booking.json
    for currency, amount in [('GHS', '20.25'), ('USD', '10.50')]:
        db.session.add(Payment(booking_id=booking.json['id'], customer_id=customer['user']['id'], artisan_id=artisan['profile_id'], provider_reference='report-'+currency, channel='card', currency=currency, amount=Decimal(amount), status=PaymentStatus.HELD, paid_at=datetime.now(timezone.utc)))
    db.session.commit()
    url = '/v1/admin/analytics'
    assert client.get(url, headers=customer['headers']).status_code == 403
    headers = admin_headers(client, artisan)
    assert client.get(url+'?days=bad', headers=headers).status_code == 422
    assert client.get(url+'?days=366', headers=headers).status_code == 422
    result = client.get(url+'?days=30', headers=headers)
    assert result.status_code == 200, result.json
    assert result.json['gross_payments_by_currency'] == {'GHS':'20.25','USD':'10.50'}


def test_workproof_review_transitions(client, customer, artisan):
    row = WorkProofEvidence(artisan_id=artisan['profile_id'], evidence_type='external_job', title='Verified work example', verifier_name='Example client', verifier_contact='client@example.com')
    db.session.add(row)
    db.session.commit()
    evidence_id = row.id
    url = '/v1/admin/workproof'
    assert client.get(url, headers=customer['headers']).status_code == 403
    headers = admin_headers(client, artisan)
    assert client.get(url, headers=headers).json['items'][0]['id'] == evidence_id
    decision = url+'/'+evidence_id+'/decision'
    assert client.post(decision, headers=headers, json={'decision':'verified'}).status_code == 422
    assert client.post(decision, headers=headers, json={'decision':'revoked','reason':'Invalid transition'}).status_code == 409
    assert client.post(decision, headers=headers, json={'decision':'verified','reason':'Client confirmed work'}).status_code == 200
    assert client.get(url, headers=headers).json['items'] == []
    assert client.post(decision, headers=headers, json={'decision':'revoked','reason':'Evidence withdrawn'}).status_code == 200
    assert AuditLog.query.filter_by(action='workproof.decision', entity_id=evidence_id).count() == 2
