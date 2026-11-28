"""Shared booking eligibility checks; no payment or verification state mutations."""
from datetime import time, timedelta
from ..models import Availability, Booking, BookingStatus
from .distance import haversine_km
from .service_catalogue import specific_service, capability_matches
from .specialist_credentials import credential_blocker
from .remote_delivery import remote_capable


def readiness(profile):
    checks = {
        "active_account": profile.user.status == "active",
        "approved": profile.verification_status == "approved",
        "declared_service": bool((profile.trade or "").strip() or (profile.secondary_services or "").strip()),
        "located": profile.latitude is not None and profile.longitude is not None and 1 <= profile.radius_km <= 100,
        "accepting_work": bool(profile.available),
    }
    return {**checks, "ready": all(checks.values()), "missing": [key for key, value in checks.items() if not value]}


def parse_start(value):
    if not isinstance(value, str) or len(value) != 5 or value[2] != ":":
        raise ValueError("Use HH:MM for a working time")
    if not (value[:2].isdigit() and value[3:].isdigit()):
        raise ValueError("Use HH:MM for a working time")
    return time(int(value[:2]), int(value[3:]))


def within_slot(slot, start):
    return bool(slot and slot.active and slot.start_time <= start < slot.end_time)


def duration_minutes(value):
    """Optional estimated duration, restricted to same-day supported slots."""
    if value is None or value == "":
        return None
    if isinstance(value, bool) or not isinstance(value, (int, str)) or not str(value).isdigit():
        raise ValueError("Choose a duration from 30 to 480 minutes in half-hour intervals.")
    minutes = int(value)
    if minutes < 30 or minutes > 480 or minutes % 30:
        raise ValueError("Choose a duration from 30 to 480 minutes in half-hour intervals.")
    return minutes


def estimated_end(start, minutes):
    if minutes is None:
        return None
    if start is None:
        raise ValueError("Choose a scheduled start for an estimated duration.")
    end = start + timedelta(minutes=minutes)
    if end.date() != start.date():
        raise ValueError("Choose a duration that ends on the same day.")
    return end


def booking_blocker(profile, service, coordinates=None, scheduled=None, require_hours=False, scheduled_end=None, delivery_mode="onsite"):
    if profile.user.status != "active" or profile.verification_status != "approved":
        return "This professional is not eligible to accept work."
    if delivery_mode == "remote" and not remote_capable(profile, service):
        return "This professional has not enabled remote delivery for the requested service."
    if not profile.available or (delivery_mode != "remote" and not 1 <= profile.radius_km <= 100):
        return "This professional is not accepting work."
    specific = specific_service(service)
    if specific and not capability_matches(specific, profile.trade, profile.secondary_services):
        return "This professional has not listed the requested service."
    credential_issue = credential_blocker(profile, service)
    if credential_issue:
        return credential_issue
    if delivery_mode != "remote" and coordinates is not None:
        if profile.latitude is None or profile.longitude is None:
            return "This professional has not configured a service location."
        if haversine_km(*coordinates, profile.latitude, profile.longitude) > profile.radius_km:
            return "The job is outside this professional's service radius."
    if scheduled is not None:
        slots = Availability.query.filter_by(artisan_id=profile.id).all()
        # Legacy professionals without saved hours remain eligible for quote requests only.
        if require_hours or slots or scheduled_end is not None:
            slot = next((row for row in slots if row.weekday == scheduled.weekday()), None)
            if not within_slot(slot, scheduled.time()) or (scheduled_end is not None and (scheduled_end.date() != scheduled.date() or scheduled_end.time() > slot.end_time)):
                return "This professional is not working at the selected time."
    return None


def booking_coordinates(booking):
    if booking.latitude is None or booking.longitude is None:
        return None
    return booking.latitude, booking.longitude


def reserved_start_conflict(artisan_id, scheduled, exclude_booking_id=None, scheduled_end=None):
    """Half-open intervals; legacy unknown durations count as start-time points.

    Caller must hold the artisan row lock. Locking read avoids stale snapshots.
    """
    if scheduled is None:
        return False
    query = Booking.query.with_entities(Booking.id).filter(
        Booking.artisan_id == artisan_id,
        ((Booking.scheduled_start < scheduled_end) if scheduled_end is not None
         else (Booking.scheduled_start <= scheduled)),
        ((Booking.scheduled_end > scheduled) | (Booking.scheduled_start >= scheduled)),
        Booking.status.in_((BookingStatus.ACCEPTED, BookingStatus.FUNDED,
                            BookingStatus.EN_ROUTE, BookingStatus.IN_PROGRESS,
                            BookingStatus.COMPLETION_SUBMITTED, BookingStatus.DISPUTED)),
    )
    if exclude_booking_id is not None:
        query = query.filter(Booking.id != exclude_booking_id)
    return query.with_for_update().first() is not None
