from datetime import date, timedelta
from io import BytesIO
from handework.extensions import db
from handework.models import ArtisanProfile, Verification, FileAsset, User, Role
from handework.services.specialist_credentials import kind_for, effective_status
from handework.services.eligibility import booking_blocker
from test_storage import s3, PNG  # noqa: F401


def test_specialist_submission_review_expiry_and_booking(client, customer, artisan, s3):
    profile = db.session.get(ArtisanProfile, artisan['profile_id'])
    headers = artisan['headers']
    assert client.patch('/v1/artisans/me', json={'trade':'Architect','secondary_services':'Software architecture'}, headers=headers).status_code == 200
    url = '/v1/artisans/me/verifications'
    kind = kind_for('architecture.architectural-design')
    search = '/v1/artisans/search?service=Architect'
    assert client.get(search).json['items'] == []
    assert booking_blocker(profile, 'Architect')
    assert client.get('/v1/artisans/search?service=Software+architecture').json['items']
    assert kind in {x['kind'] for x in client.get(url, headers=headers).json['specialist_requirements']}
    assert client.post(url, data={'kind':kind}, headers=customer['headers']).status_code == 403
    result = client.post(url, data={'kind':kind,'file':(BytesIO(PNG),'qualification.png','image/png')}, headers=headers)
    assert result.status_code == 201, result.json
    row = db.session.get(Verification, result.json['id'])
    asset = db.session.get(FileAsset, row.file_asset_id)
    assert asset.is_private and asset.storage_bucket == 'handework-private'
    assert client.get(f'/v1/files/{asset.id}/download', headers=customer['headers']).status_code == 404
    assert client.get(search).json['items'] == []
    endpoint = f'/v1/admin/verifications/{row.id}/decision'
    expiry = (date.today()+timedelta(days=30)).isoformat()
    data = {'decision':'approved','reason':'Evidence reviewed','expires_on':expiry}
    assert client.post(endpoint, json=data, headers=headers).status_code == 403
    user = db.session.get(User, customer['user']['id']); user.role = Role.ADMIN; db.session.commit()
    login = client.post('/v1/auth/login', json={'email':'ama@example.com','password':'StrongPass123'})
    admin = {'Authorization':'Bearer '+login.json['access_token']}
    assert client.post(endpoint, json={**data,'expires_on':'2000-01-01'}, headers=admin).status_code == 422
    assert client.post(endpoint, json=data, headers=admin).status_code == 200
    assert db.session.get(ArtisanProfile, profile.id).verification_status == 'approved'
    assert client.get(search).json['items'][0]['id'] == profile.id
    assert booking_blocker(profile, 'Architect') is None
    row = db.session.get(Verification,row.id); row.provider_reference = '2000-01-01'; db.session.commit()
    assert effective_status(row) == 'expired'
    assert client.get(search).json['items'] == []
    assert client.post(url, data={'kind':kind,'file':(BytesIO(PNG),'renewal.png','image/png')}, headers=headers).status_code == 201
    assert client.get(search).json['items'] == []
