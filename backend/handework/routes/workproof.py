from datetime import datetime, timezone
from flask import Blueprint, current_app, jsonify, request
from ..services.email_delivery import queue_email
from ..extensions import db
from ..models import ArtisanProfile, AuditLog, FileAsset, Role, User, WorkProofEvidence
from ..security import current_user, role_required
from ..services.storage import upload_file, metadata_for, private_download_url, delete_object
from ..services.workproof import public_workproof

bp = Blueprint("workproof", __name__)


@bp.get("/workproof/<artisan_id>")
def public_record(artisan_id):
    profile = ArtisanProfile.query.filter_by(id=artisan_id, verification_status="approved").filter(ArtisanProfile.user.has(User.status == "active")).first_or_404()
    return jsonify({"artisan_id": profile.id, "display_name": profile.display_name, "trade": profile.trade, "workproof": public_workproof(profile)})


@bp.route("/workproof/me", methods=["GET", "POST"])
@role_required(Role.ARTISAN)
def my_record():
    profile = ArtisanProfile.query.filter_by(user_id=current_user().id).first_or_404()
    if request.method == "POST":
        data = request.form if request.form else (request.get_json(silent=True) or {})
        required = ("title", "verifier_name", "verifier_contact")
        if any(not str(data.get(key) or "").strip() for key in required):
            return jsonify({"message": "Title, verifier name and verifier contact are required"}), 422
        occurred_at = None
        if data.get("occurred_at"):
            try: occurred_at = datetime.fromisoformat(str(data["occurred_at"]).replace("Z", "+00:00"))
            except ValueError: return jsonify({"message": "occurred_at must be an ISO date"}), 422
        file = request.files.get("file")
        asset = None
        if file and file.filename:
            try:
                stored=upload_file(file,current_user().id,"workproof_evidence",private=True)
            except ValueError as error:
                db.session.rollback();return jsonify({"message":str(error)}),422
            except RuntimeError as error:
                db.session.rollback();return jsonify({"message":str(error)}),503
        try:
            if file and file.filename:
                asset=FileAsset(owner_id=current_user().id,purpose="workproof_evidence",**metadata_for(stored));db.session.add(asset);db.session.flush()
            row = WorkProofEvidence(artisan_id=profile.id, evidence_type="external_job", title=str(data["title"]).strip()[:180],
                description=str(data.get("description") or "").strip()[:4000], occurred_at=occurred_at,
                verifier_name=str(data["verifier_name"]).strip()[:160], verifier_contact=str(data["verifier_contact"]).strip()[:254],
                public_metadata={"skill": str(data.get("skill") or "").strip()[:120]},file_asset_id=asset.id if asset else None)
            db.session.add(row)
            db.session.commit()
        except Exception:
            db.session.rollback()
            if file and file.filename:
                try: delete_object(stored.url)
                except Exception: current_app.logger.exception("WorkProof upload transaction cleanup failed")
            raise
        return jsonify({"id": row.id, "status": row.status, "message": "Submitted for independent verification"}), 201
    result = public_workproof(profile)
    result.update(artisan_id=profile.id, portable_enabled=profile.portable_workproof_enabled)
    rows = WorkProofEvidence.query.filter_by(artisan_id=profile.id).order_by(WorkProofEvidence.created_at.desc()).all()
    result["submissions"] = [{"id": x.id, "type": x.evidence_type, "title": x.title, "status": x.status, "decision_reason": x.decision_reason, "evidence_url":private_download_url(db.session.get(FileAsset,x.file_asset_id).url,300) if x.file_asset_id and db.session.get(FileAsset,x.file_asset_id) else None, "created_at": x.created_at.isoformat()} for x in rows]
    return jsonify({"workproof": result})


@bp.post("/admin/workproof/<evidence_id>/decision")
@role_required(Role.ADMIN)
def decide_evidence(evidence_id):
    row = WorkProofEvidence.query.filter_by(id=evidence_id).with_for_update().first_or_404(); data = request.get_json(silent=True) or {}; decision = str(data.get("decision") or "")
    if decision not in ("verified", "rejected", "revoked"): return jsonify({"message": "Invalid decision"}), 422
    reason = str(data.get("reason") or "").strip()
    if not reason or len(reason) > 500:
        return jsonify(message="A review reason of up to 500 characters is required"), 422
    if row.status == decision:
        return jsonify(id=row.id, status=row.status)
    if (row.status, decision) not in (("pending", "verified"), ("pending", "rejected"), ("verified", "revoked")):
        return jsonify(message="Invalid review transition"), 409
    before = row.status; row.status, row.reviewer_id = decision, current_user().id
    row.decision_reason, row.decided_at = reason, datetime.now(timezone.utc)
    db.session.add(AuditLog(actor_id=current_user().id, action="workproof.decision", entity_type="workproof_evidence", entity_id=row.id, before={"status": before}, after={"status": decision, "reason": reason}))
    if before != decision:
        profile = db.session.get(ArtisanProfile, row.artisan_id)
        queue_email(profile.user, "WorkProof verification updated", f"Your WorkProof submission is {decision}.")
    db.session.commit(); return jsonify({"id": row.id, "status": row.status})


@bp.get("/admin/workproof")
@role_required(Role.ADMIN)
def review_queue():
    status = request.args.get("status", "pending")
    if status not in ("pending", "verified", "rejected", "revoked", "all"):
        return jsonify(message="Invalid evidence status"), 422
    query = WorkProofEvidence.query
    if status != "all":
        query = query.filter_by(status=status)
    rows = query.order_by(WorkProofEvidence.created_at.desc()).limit(201).all()
    items = []
    for row in rows[:200]:
        asset = db.session.get(FileAsset, row.file_asset_id) if row.file_asset_id else None
        items.append({"id": row.id, "artisan_id": row.artisan_id, "title": row.title,
                      "description": row.description, "verifier_name": row.verifier_name,
                      "verifier_contact": row.verifier_contact, "status": row.status,
                      "decision_reason": row.decision_reason,
                      "evidence_url": private_download_url(asset.url, 300) if asset and not asset.deleted_at else None,
                      "created_at": row.created_at.isoformat()})
    return jsonify(items=items, truncated=len(rows) > 200)


@bp.patch("/workproof/me/portability")
@role_required(Role.ARTISAN)
def portability_preference():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("enabled"), bool):
        return jsonify(message="Choose whether to publish the portable report"), 422
    profile = ArtisanProfile.query.filter_by(user_id=current_user().id).with_for_update().first_or_404()
    profile.portable_workproof_enabled = data["enabled"]
    db.session.commit()
    return jsonify(enabled=profile.portable_workproof_enabled)


@bp.get("/workproof/<artisan_id>/report")
def portable_report(artisan_id):
    import base64
    import io
    import qrcode
    from qrcode.image.svg import SvgPathImage
    profile = ArtisanProfile.query.filter_by(id=artisan_id, verification_status="approved", portable_workproof_enabled=True).filter(ArtisanProfile.user.has(User.status == "active")).first_or_404()
    report_url = "https://www.allmorrow.com/aWork/workproof/" + profile.id
    buffer = io.BytesIO()
    qrcode.make(report_url, image_factory=SvgPathImage, border=4).save(buffer)
    result = jsonify(artisan_id=profile.id, display_name=profile.display_name, trade=profile.trade,
        report_url=report_url, qr_data_uri="data:image/svg+xml;base64," + base64.b64encode(buffer.getvalue()).decode("ascii"),
        generated_at=datetime.now(timezone.utc).isoformat(), workproof=public_workproof(profile))
    result.headers["Cache-Control"] = "no-store"
    return result
