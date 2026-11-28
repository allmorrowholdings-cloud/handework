from datetime import datetime, timezone
from decimal import Decimal
from handework.extensions import db
from handework.models import WalletAccount, LedgerEntry


def test_statement_scope_dates_and_exact_amount(client, customer, artisan):
    for owner in (customer, artisan):
        wallet = WalletAccount.query.filter_by(user_id=owner['user']['id'], currency='GHS').first()
        if wallet is None:
            wallet = WalletAccount(user_id=owner['user']['id'], currency='GHS')
            db.session.add(wallet)
            db.session.flush()
        for day in (1, 2):
            db.session.add(LedgerEntry(account_id=wallet.id, direction='credit', bucket='held', amount=Decimal('12.30'), currency='GHS', event_type='payment_funded', created_at=datetime(2026, 11, day, tzinfo=timezone.utc)))
    db.session.commit()
    url = '/v1/wallet/statement?start=2026-11-01&end=2026-11-02'
    assert client.get(url).status_code == 401
    a = client.get(url, headers=customer['headers'])
    b = client.get(url, headers=artisan['headers'])
    assert a.status_code == b.status_code == 200
    assert len(a.json['items']) == len(b.json['items']) == 1
    assert a.json['items'][0]['id'] != b.json['items'][0]['id']
    assert a.json['items'][0]['amount'] == '12.30'
    assert a.json['next_offset'] is None
    assert client.get('/v1/wallet/statement?start=bad&end=2026-11-02', headers=customer['headers']).status_code == 422
    assert client.get(url+'&offset=-1', headers=customer['headers']).status_code == 422
