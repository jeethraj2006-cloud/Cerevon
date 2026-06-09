import {
  Stethoscope,
  Baby,
  Brain,
  HeartPulse,
  Microscope,
  Activity,
  Bone,
  Eye,
  Pill,
  Syringe,
  type LucideIcon,
} from "lucide-react";

export const DOCTOR_ICONS: Record<string, LucideIcon> = {
  Stethoscope,
  Baby,
  Brain,
  HeartPulse,
  Microscope,
  Activity,
  Bone,
  Eye,
  Pill,
  Syringe,
};

export const DOCTOR_ICON_KEYS = Object.keys(DOCTOR_ICONS);

export function getDoctorIcon(key: string | null | undefined): LucideIcon {
  if (!key) return Stethoscope;
  return DOCTOR_ICONS[key] ?? Stethoscope;
}
