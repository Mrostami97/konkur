import { IsIn, IsNumber, IsString, Max, MaxLength, Min } from "class-validator";

export const WEB_VITAL_METRICS = ["LCP", "INP", "CLS", "FCP", "TTFB"] as const;
export type WebVitalMetric = (typeof WEB_VITAL_METRICS)[number];

export const WEB_VITAL_DEVICES = ["mobile", "desktop"] as const;
export type WebVitalDevice = (typeof WEB_VITAL_DEVICES)[number];

export class RecordWebVitalDto {
  @IsIn(WEB_VITAL_METRICS)
  metric!: WebVitalMetric;

  @IsNumber()
  @Min(0)
  @Max(60_000)
  value!: number;

  @IsString()
  @MaxLength(200)
  route!: string;

  @IsIn(WEB_VITAL_DEVICES)
  device!: WebVitalDevice;
}
