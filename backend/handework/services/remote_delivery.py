"""Initial remote service policy. Unknown and physical services remain on-site."""
from .service_catalogue import specific_service, capability_matches

REMOTE_SERVICES = frozenset({"digital.graphic-design", "digital.website-development", "it.software-architecture"})


def remote_service(service):
    row = specific_service(service)
    return row if row and row["id"] in REMOTE_SERVICES else None


def remote_capable(profile, service):
    row = remote_service(service)
    return bool(profile.remote_enabled and row and capability_matches(row, profile.trade, profile.secondary_services))
