from decimal import Decimal, InvalidOperation
from datetime import datetime, timedelta, timezone
from flask import Blueprint, jsonify, request
from ..services.email_delivery import booking_email
from ..extensions import db
from ..models import (ArtisanProfile, AuditLog, Booking, BookingStatus, Dispute, FileAsset, Payment, PaymentStatus, RiskEvent, Role, SupportTicket, Verification, WorkProofEvidence)
from ..security import current_user, role_required
from ..services.storage import private_download_url
from ..services.specialist_credentials import SERVICES, valid_expiry
from ..services.notifications import dispatch_notifications, queue_notifications

bp = Blueprint("admin", __name__)


@bp.get("/admin/queue")
@role_required(Role.ADMIN)
def operations_queue():
    items=[]
    for row in Verification.query.filter_by(status="pending").order_by(Verification.created_at).limit(50): items.append({"id":row.id,"kind":"verification","title":row.kind,"status":row.status,"created_at":row.created_at.isoformat()})
    for row in WorkProofEvidence.query.filter_by(status="pending").order_by(WorkProofEvidence.created_at).limit(50):
        asset=db.session.get(FileAsset,row.file_asset_id) if row.file_asset_id else None
        items.append({"id":row.id,"kind":"workproof","title":row.title,"status":row.status,"evidence_url":private_download_url(asset.url,300) if asset and not asset.deleted_at else None,"created_at":row.created_at.isoformat()})
    for row in Dispute.query.filter_by(status="open").order_by(Dispute.created_at).limit(50): items.append({"id":row.id,"kind":"dispute","title":row.reason,"status":row.status,"created_at":row.created_at.isoformat()})
    for row in SupportTicket.query.filter_by(status="open").order_by(SupportTicket.created_at).limit(50): items.append({"id":row.id,"kind":"support","title":row.topic,"status":row.status,"created_at":row.created_at.isoformat()})
    for row in RiskEvent.query.filter_by(decision="review").order_by(RiskEvent.score.desc()).limit(50): items.append({"id":row.id,"kind":"risk","title":row.kind,"status":row.decision,"score":row.score,"created_at":row.created_at.isoformat()})
    items.sort(key=lambda x:x["created_at"]);return jsonify({"items":items[:100]})


@bp.get("/admin/professional-readiness/<artisan_id>")
@role_required(Role.ADMIN)
def professional_readiness(artisan_id):
    from ..services.eligibility import readiness
    profile = db.get_or_404(ArtisanProfile, artisan_id)
    return jsonify(id=profile.id, display_name=profile.display_name, trade=profile.trade,
                   secondary_services=profile.secondary_services or "", readiness=readiness(profile))


def _support_record(row):
    return {"id": row.id, "topic": row.topic, "message": row.message,
            "email": row.email, "priority": row.priority, "status": row.status,
            "created_at": row.created_at.isoformat(), "assigned_admin_id": row.assigned_admin_id}


@bp.get("/admin/support")
@role_required(Role.ADMIN)
def support_queue():
    status = request.args.get("status", "open")
    if status not in ("open", "resolved", "all"):
        return jsonify(message="Invalid support status"), 422
    query = SupportTicket.query
    if status != "all":
        query = query.filter_by(status=status)
    rows = query.order_by(SupportTicket.created_at.desc()).limit(100).all()
    return jsonify(items=[_support_record(row) for row in rows])


@bp.patch("/admin/support/<ticket_id>")
@role_required(Role.ADMIN)
def update_support(ticket_id):
    data = request.get_json(silent=True) or {}
    status = data.get("status")
    reason = str(data.get("reason") or "").strip()
    if status not in ("open", "resolved") or not reason or len(reason) > 500:
        return jsonify(message="Choose a status and provide a reason of up to 500 characters."), 422
    row = SupportTicket.query.filter_by(id=ticket_id).with_for_update().first_or_404()
    if row.status == status:
        return jsonify(_support_record(row))
    before = {"status": row.status, "assigned_admin_id": row.assigned_admin_id}
    row.status, row.assigned_admin_id = status, current_user().id
    db.session.add(AuditLog(actor_id=current_user().id, action="support.status", entity_type="support_ticket", entity_id=row.id, before=before, after={"status":status,"reason":reason,"assigned_admin_id":row.assigned_admin_id}))
    db.session.commit()
    return jsonify(_support_record(row))


@bp.get("/admin/verifications")
@role_required(Role.ADMIN)
def verification_queue():
    status=request.args.get("status","pending");rows=Verification.query.filter_by(status=status).order_by(Verification.created_at).limit(200).all();return jsonify({"items":[{"id":x.id,"artisan_id":x.artisan_id,"kind":x.kind,"service_name":SERVICES[x.kind]["name"] if x.kind in SERVICES else None,"expires_on":x.provider_reference if x.kind in SERVICES else None,"file_url":private_download_url(x.file_url),"payout_name":x.provider_reference if x.kind=="payout_name" else None,"status":x.status,"created_at":x.created_at.isoformat()} for x in rows]})


@bp.post("/admin/verifications/<verification_id>/decision")
@role_required(Role.ADMIN)
def verification_decision(verification_id):
    admin=current_user();row=Verification.query.filter_by(id=verification_id).with_for_update().first_or_404();data=request.get_json(silent=True) or {};decision=str(data.get("decision") or "")
    if decision not in ("approved","rejected","replacement_required"):return jsonify({"message":"Invalid decision"}),422
    reason = str(data.get("reason") or "")[:500]
    specialist = row.kind in SERVICES
    expiry = str(data.get("expires_on") or "") if specialist else None
    if specialist and not reason.strip():
        return jsonify(message="A review reason is required."),422
    if specialist and decision == "approved":
        asset = db.session.get(FileAsset, row.file_asset_id) if row.file_asset_id else None
        if not asset or asset.deleted_at is not None or not asset.is_private:
            return jsonify(message="A private qualification document is required."),422
        if not valid_expiry(expiry):
            return jsonify(message="Enter a valid credential expiry or next review date."),422
    if row.status == decision and row.decision_reason == reason and (not specialist or row.provider_reference == (expiry if decision == "approved" else None)):
        profile = db.session.get(ArtisanProfile, row.artisan_id)
        return jsonify(status=row.status, profile_status=profile.verification_status)
    before={"status":row.status,"expires_on":row.provider_reference if specialist else None};row.status,row.reviewer_id,row.decision_reason,row.decided_at=decision,admin.id,str(data.get("reason") or "")[:500],datetime.now(timezone.utc)
    if specialist:
        row.provider_reference = expiry if decision == "approved" else None
    profile = ArtisanProfile.query.filter_by(id=row.artisan_id).with_for_update().one()
    required = {"government_id", "live_selfie", "trade_proof", "payout_name"}
    statuses = {item.kind: item.status for item in Verification.query.filter_by(artisan_id=profile.id)}
    if not specialist:
        if all(statuses.get(kind) == "approved" for kind in required):
            profile.verification_status = "approved"
        elif any(statuses.get(kind) == "rejected" for kind in required):
            profile.verification_status = "rejected"
        else:
            profile.verification_status = "pending"
    db.session.add(AuditLog(actor_id=admin.id,action="verification.decision",entity_type="verification",entity_id=row.id,before=before,after={"status":decision,"reason":row.decision_reason,"expires_on":row.provider_reference if specialist else None}));notification_ids=queue_notifications(profile.user,"Verification updated",f"{SERVICES[row.kind]['name'] if specialist else row.kind.replace('_',' ')} is {decision.replace('_',' ')}.",{"verification_id":row.id},urgent=decision in ("rejected","replacement_required"));db.session.commit();dispatch_notifications(notification_ids);return jsonify({"status":row.status,"profile_status":profile.verification_status})


@bp.get("/admin/disputes")
@role_required(Role.ADMIN)
def dispute_queue():
    from ..models import FileAsset
    def responses(row):
        result=[]
        for log in AuditLog.query.filter_by(entity_type="dispute",entity_id=row.id,action="dispute.response").order_by(AuditLog.created_at):
            details=log.after or {}
            asset=db.session.get(FileAsset,details["asset_id"]) if details.get("asset_id") else None
            result.append({"actor":log.actor_id,"message":details.get("message"),"url":private_download_url(asset.url) if asset and not asset.deleted_at else None})
        return result
    rows=Dispute.query.order_by(Dispute.created_at).limit(200).all();return jsonify({"items":[{"id":x.id,"booking_id":x.booking_id,"responses":responses(x),"reason":x.reason,"description":x.description,"status":x.status,"created_at":x.created_at.isoformat()} for x in rows]})


@bp.post("/admin/disputes/<dispute_id>/decision")
@role_required(Role.ADMIN)
def dispute_decision(dispute_id):
    admin=current_user();row=Dispute.query.with_for_update().get_or_404(dispute_id);data=request.get_json(silent=True) or {};decision=str(data.get("decision") or "")
    if decision not in ("release_to_artisan","refund_customer","split","no_action"):return jsonify({"message":"Invalid dispute decision"}),422
    if row.status != "open": return jsonify(message="This dispute already has a decision"),409
    split = None
    if decision == "split":
        try:
            split = Decimal(str(data["refund_amount"]))
            if not split.is_finite() or split <= 0 or split != split.quantize(Decimal(".01")): raise ValueError
        except (KeyError,ValueError,InvalidOperation): return jsonify(message="Enter the authorized customer refund amount"),422
    row.status,row.resolution,row.resolved_at,row.assigned_admin_id="resolved",str(data.get("resolution") or "")[:4000],datetime.now(timezone.utc),admin.id
    db.session.add(AuditLog(actor_id=admin.id,action="dispute.decision",entity_type="dispute",entity_id=row.id,before={"status":"open"},after={"status":"resolved","decision":decision,"refund_amount":str(split) if split else None,"resolution":row.resolution}))
    booking = db.session.get(Booking, row.booking_id)
    booking_email(booking, "Dispute resolved", f"A dispute decision is available for {booking.reference}.")
    db.session.commit()
    return jsonify({"status":row.status,"financial_action":decision,"message":"Use the signed release or refund endpoint to move funds; the dispute record does not change the ledger by itself."})


@bp.get("/admin/payments")
@role_required(Role.ADMIN)
def payment_exceptions():
    statuses=[PaymentStatus.PENDING,PaymentStatus.FAILED,PaymentStatus.REFUND_PENDING];rows=Payment.query.filter(Payment.status.in_(statuses)).order_by(Payment.created_at).limit(200).all();return jsonify({"items":[{"id":x.id,"booking_id":x.booking_id,"reference":x.provider_reference,"amount":float(x.amount),"currency":x.currency,"status":x.status.value,"created_at":x.created_at.isoformat()} for x in rows]})


@bp.get("/admin/risk")
@role_required(Role.ADMIN)
def risk_queue():
    rows=RiskEvent.query.filter(RiskEvent.decision.in_(["review","block"])).order_by(RiskEvent.score.desc(),RiskEvent.created_at).limit(200).all();return jsonify({"items":[{"id":x.id,"user_id":x.user_id,"booking_id":x.booking_id,"payment_id":x.payment_id,"kind":x.kind,"score":x.score,"signals":x.signals,"decision":x.decision,"created_at":x.created_at.isoformat()} for x in rows]})


@bp.post("/admin/risk/<event_id>/decision")
@role_required(Role.ADMIN)
def risk_decision(event_id):
    admin=current_user();row=RiskEvent.query.get_or_404(event_id);decision=str((request.get_json(silent=True) or {}).get("decision") or "")
    if decision not in ("allow","block","monitor"):return jsonify({"message":"Invalid decision"}),422
    before=row.decision;row.decision=decision;db.session.add(AuditLog(actor_id=admin.id,action="risk.decision",entity_type="risk_event",entity_id=row.id,before={"decision":before},after={"decision":decision}));db.session.commit();return jsonify({"decision":row.decision})


@bp.get("/admin/analytics")
@role_required(Role.ADMIN)
def analytics():
    try:
        days = int(request.args.get("days", 30))
    except (TypeError, ValueError):
        return jsonify(message="Invalid reporting period"), 422
    if not 1 <= days <= 365:
        return jsonify(message="Reporting period must be 1 to 365 days"), 422
    now = datetime.now(timezone.utc)
    since = now - timedelta(days=days)
    paid = db.session.query(Payment.currency, db.func.sum(Payment.amount)).filter(
        Payment.paid_at >= since, Payment.paid_at < now).group_by(Payment.currency).all()
    metrics = {"period_days": days,
               "bookings": Booking.query.filter(Booking.created_at >= since, Booking.created_at < now).count(),
               "completed_bookings": Booking.query.filter(Booking.completed_at >= since, Booking.completed_at < now, Booking.status == BookingStatus.COMPLETED).count(),
               "open_disputes": Dispute.query.filter_by(status="open").count(),
               "pending_verifications": Verification.query.filter_by(status="pending").count(),
               "open_support": SupportTicket.query.filter_by(status="open").count(),
               "pending_workproof": WorkProofEvidence.query.filter_by(status="pending").count()}
    metrics["gross_payments_by_currency"] = {currency: format(amount, ".2f") for currency, amount in paid}
    metrics["items"] = [{"id": key, "title": key.replace("_", " ").title(), "status": str(value)} for key, value in metrics.items() if key != "gross_payments_by_currency"]
    metrics["items"].extend({"id": "gross_" + currency, "title": "Gross recorded payments", "status": amount + " " + currency} for currency, amount in metrics["gross_payments_by_currency"].items())
    return jsonify(metrics)
