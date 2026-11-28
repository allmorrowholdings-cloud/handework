def test_support_history_is_scoped_to_authenticated_owner(client, customer, artisan):
    url = "/v1/support"
    customer_ticket = client.post(url, headers=customer["headers"], json={"message":"Customer request"})
    assert customer_ticket.status_code == 201
    artisan_ticket = client.post(url, headers=artisan["headers"], json={"message":"Artisan request"})
    assert artisan_ticket.status_code == 201
    guest = client.post(url, json={"message":"Guest request", "email":"guest@example.com"})
    assert guest.status_code == 201
    assert client.get(url+"/mine").status_code == 401
    for owner, ticket in [(customer, customer_ticket), (artisan, artisan_ticket)]:
        response = client.get(url+"/mine", headers=owner["headers"])
        assert response.status_code == 200
        items = response.get_json()["items"]
        assert [item["id"] for item in items] == [ticket.get_json()["id"]]
        assert items[0]["status"] == "open"
