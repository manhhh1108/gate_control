from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Enum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from app.database import Base
from app.enums import (
    AlertLevel,
    AuthMethod,
    AuthResult,
    CommandStatus,
    DeviceSource,
    DeviceStatus,
    DeviceType,
    GateAction,
    GateCommandType,
    GateStatus,
    IRStatus,
)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class TimestampMixin:
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)


class Gate(Base, TimestampMixin):
    __tablename__ = "gates"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(64), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    location = Column(String(255), nullable=True)
    status = Column(Enum(GateStatus), default=GateStatus.CLOSED, nullable=False)
    last_action = Column(String(255), nullable=True)

    devices = relationship("Device", back_populates="gate", cascade="all, delete-orphan")
    access_logs = relationship("AccessLog", back_populates="gate", cascade="all, delete-orphan")
    commands = relationship("GateCommand", back_populates="gate", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="gate", cascade="all, delete-orphan")
    settings = relationship("SystemSetting", back_populates="gate", cascade="all, delete-orphan")


class Device(Base, TimestampMixin):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    gate_id = Column(Integer, ForeignKey("gates.id"), nullable=False, index=True)
    device_name = Column(String(255), nullable=False)
    device_type = Column(Enum(DeviceType), nullable=False, index=True)
    status = Column(Enum(DeviceStatus), default=DeviceStatus.OFFLINE, nullable=False)
    last_seen_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    message = Column(Text, nullable=True)

    gate = relationship("Gate", back_populates="devices")


class AccessLog(Base):
    __tablename__ = "access_logs"

    id = Column(Integer, primary_key=True, index=True)
    gate_id = Column(Integer, ForeignKey("gates.id"), nullable=False, index=True)
    method = Column(Enum(AuthMethod), nullable=False, index=True)
    identifier = Column(String(255), nullable=False, index=True)
    result = Column(Enum(AuthResult), nullable=False, index=True)
    action = Column(Enum(GateAction), nullable=False)
    device_source = Column(Enum(DeviceSource), nullable=False)
    ir_status = Column(Enum(IRStatus), nullable=False)
    snapshot_url = Column(String(500), nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)

    gate = relationship("Gate", back_populates="access_logs")


class GateCommand(Base, TimestampMixin):
    __tablename__ = "gate_commands"

    id = Column(Integer, primary_key=True, index=True)
    gate_id = Column(Integer, ForeignKey("gates.id"), nullable=False, index=True)
    command = Column(Enum(GateCommandType), nullable=False, index=True)
    status = Column(Enum(CommandStatus), default=CommandStatus.PENDING, nullable=False, index=True)
    source = Column(Enum(DeviceSource), default=DeviceSource.WEB_MANUAL, nullable=False)
    payload = Column(JSON, nullable=True)
    response_message = Column(Text, nullable=True)
    executed_at = Column(DateTime(timezone=True), nullable=True)

    gate = relationship("Gate", back_populates="commands")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    gate_id = Column(Integer, ForeignKey("gates.id"), nullable=False, index=True)
    type = Column(String(64), nullable=False)
    level = Column(Enum(AlertLevel), nullable=False, index=True)
    message = Column(Text, nullable=False)
    source = Column(Enum(DeviceSource), nullable=False)
    is_resolved = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False, index=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    gate = relationship("Gate", back_populates="alerts")


class SystemSetting(Base, TimestampMixin):
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, index=True)
    gate_id = Column(Integer, ForeignKey("gates.id"), nullable=True, index=True)
    key = Column(String(128), nullable=False, index=True)
    value = Column(Text, nullable=False)
    description = Column(Text, nullable=True)

    gate = relationship("Gate", back_populates="settings")
