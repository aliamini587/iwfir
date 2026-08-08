import type { DeviceType, DeviceConnectionStatus } from "@/lib/types";
import { currentWeight } from "@/lib/mock/weightHistory";
import { BODY_COMPOSITION } from "@/lib/mock/bodyComposition";

// ============================================================================
// Simulated device connections: scale, BIA, heart-rate strap, dynamometer,
// IMU. Connect takes 1-2s and occasionally fails, because a demo with no
// error state ever showing reads as fake (build spec §6.3).
// ============================================================================

const ERROR_RATE = 0.12;
const DEVICE_LABELS: Record<DeviceType, string> = {
  scale: "ترازوی هوشمند",
  bia: "دستگاه BIA",
  heart_rate: "ضربان‌سنج",
  dynamometer: "دینامومتر پنجه",
  imu: "حسگر IMU",
};

export interface DeviceReading {
  type: DeviceType;
  label: string;
  value: number;
  unit: string;
  timestamp: string;
  extra?: Record<string, number>;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function simulateReading(type: DeviceType, athleteId?: string): DeviceReading {
  const timestamp = new Date().toISOString();
  const label = DEVICE_LABELS[type];

  switch (type) {
    case "scale": {
      const base = athleteId ? currentWeight(athleteId) : 75;
      const value = Math.round((base + (Math.random() * 0.4 - 0.2)) * 10) / 10;
      return { type, label, value, unit: "کیلوگرم", timestamp };
    }
    case "bia": {
      const comp = athleteId ? BODY_COMPOSITION[athleteId] : undefined;
      const value = comp?.bodyFatPercentage ?? Math.round((14 + Math.random() * 6) * 10) / 10;
      return {
        type,
        label,
        value,
        unit: "٪ چربی بدن",
        timestamp,
        extra: {
          skeletalMuscleMass: comp?.skeletalMuscleMass ?? 34,
          totalBodyWater: comp?.totalBodyWater ?? 58,
        },
      };
    }
    case "heart_rate": {
      const value = Math.round(58 + Math.random() * 14);
      return { type, label, value, unit: "ضربه در دقیقه", timestamp };
    }
    case "dynamometer": {
      const value = Math.round((38 + Math.random() * 22) * 10) / 10;
      return { type, label, value, unit: "کیلوگرم", timestamp };
    }
    case "imu": {
      const value = Math.round((3.2 + Math.random() * 2.6) * 10) / 10;
      return { type, label, value, unit: "g (شتاب پرتاب)", timestamp, extra: { rotationDegPerSec: Math.round(220 + Math.random() * 180) } };
    }
  }
}

/**
 * Simulates connecting to a device. Calls onStatus as the state changes
 * (connecting -> connected|error) and resolves with a reading on success.
 */
export async function connectDevice(
  type: DeviceType,
  onStatus: (status: DeviceConnectionStatus) => void,
  athleteId?: string
): Promise<DeviceReading | null> {
  onStatus("connecting");
  await delay(900 + Math.random() * 1100);

  if (Math.random() < ERROR_RATE) {
    onStatus("error");
    return null;
  }

  onStatus("connected");
  return simulateReading(type, athleteId);
}

export function deviceLabel(type: DeviceType): string {
  return DEVICE_LABELS[type];
}
