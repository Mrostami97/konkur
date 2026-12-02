import { Transform, Type } from "class-transformer";
import { IsBoolean, IsDateString, IsInt, IsOptional, Max, Min, ValidateIf } from "class-validator";

export class UpdateBankTrialSettingsDto {
  /** Number of free trial days after sign-up (0 disables the trial). */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(365)
  days?: number;

  /** Percentage of non-sample questions unlocked per subject during the trial (0..100). */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  questionPercent?: number;

  /** Optional numeric cap on free trial questions per subject; null removes the cap. */
  @Transform(({ value }) => {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    return Number(value);
  })
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsInt()
  @Min(1)
  @Max(10000)
  maxQuestionsPerSubject?: number | null;

  /** Whether worked solutions (and hint/shortcut) are visible during the free trial. */
  @IsOptional()
  @IsBoolean()
  showSolutions?: boolean;

  /** ISO timestamp from which older accounts count their trial window. */
  @IsOptional()
  @IsDateString()
  launchAt?: string;
}
