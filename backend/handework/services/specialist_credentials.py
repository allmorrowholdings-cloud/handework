"""Platform credential policy for selected exact service catalogue entries.
Not a determination of statutory licensing requirements.
"""
from datetime import date, datetime, timezone
from hashlib import sha256
from ..models import Verification, FileAsset
from ..extensions import db
from .service_catalogue import CATALOGUE, specific_service, capability_matches

REQUIRED_IDS = frozenset({"architecture.architectural-design", "engineering.structural-engineering", "engineering.civil-engineering", "engineering.mechanical-engineering", "engineering.electrical-engineering"})


def kind_for(service_id):
    return "specialist_" + sha256(service_id.encode()).hexdigest()[:20]


SERVICES = {kind_for(row["id"]): row for row in CATALOGUE if row["id"] in REQUIRED_IDS}
assert len(SERVICES) == len(REQUIRED_IDS)


def requirements(profile):
    return [{"kind": kind, "title": row["name"], "text": "Submit professional qualification evidence for this service."}
            for kind, row in SERVICES.items() if capability_matches(row, profile.trade, profile.secondary_services)]


def valid_expiry(value):
    try:
        return date.fromisoformat(value) >= datetime.now(timezone.utc).date()
    except (TypeError, ValueError):
        return False


def effective_status(row):
    if row.kind in SERVICES and row.status == "approved":
        asset = db.session.get(FileAsset, row.file_asset_id) if row.file_asset_id else None
        if not asset or asset.deleted_at is not None or not asset.is_private:
            return "replacement_required"
        if not valid_expiry(row.provider_reference):
            return "expired"
    return row.status


def credential_blocker(profile, service):
    specific = specific_service(service)
    if not specific or specific["id"] not in REQUIRED_IDS:
        return None
    row = Verification.query.filter_by(artisan_id=profile.id, kind=kind_for(specific["id"])).first()
    if not row or effective_status(row) != "approved":
        return "This service requires a current approved specialist qualification."
    return None
