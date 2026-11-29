from datetime import date, timedelta
from handework.extensions import db
from handework.models import Booking, BookingStatus
from test_complete_integration import hours, payload


def test_business_insights_scoped_and_counts_completed_customers(client, customer, artisan):
    hours(client, artisan)
    for _ in range(2):
        response = client.post('/v1/bookings', headers=customer['headers'], json=payload(artisan))
        assert response.status_code == 201, response.json
        row = db.session.get(Booking, response.json['id'])
        row.status = BookingStatus.COMPLETED
        db.session.commit()
    today = date.today()
    params = {'start': (today-timedelta(days=1)).isoformat(), 'end': (today+timedelta(days=2)).isoformat()}
    url = '/v1/bookings/business-insights'
    assert client.get(url, query_string=params).status_code == 401
    assert client.get(url, query_string=params, headers=customer['headers']).status_code == 403
    result = client.get(url, query_string=params, headers=artisan['headers'])
    assert result.status_code == 200, result.json
    assert result.json['total'] == 2
    assert result.json['statuses'] == {'completed': 2}
    assert result.json['completed_customers'] == 1
    assert result.json['repeat_customers'] == 1
    assert client.get(url, query_string={'start':params['end'],'end':params['end']}, headers=artisan['headers']).status_code == 422
    empty = client.get(url, query_string={'start':'2000-01-01','end':'2000-01-02'}, headers=artisan['headers'])
    assert empty.status_code == 200
    assert empty.json['total'] == empty.json['repeat_customers'] == 0
